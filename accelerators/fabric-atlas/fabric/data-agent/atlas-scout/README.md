# Atlas Scout: Fabric Data Agent

Atlas Scout is a read-only Fabric Data Agent that answers governance questions in
plain language over the Fabric Atlas SQL database. The **Atlas Scout** tab of the
app (Govern group), the floating Scout bubble and the **Ask Scout** button of the
Catalog item drawer are chat clients for this agent.
They render the answer (findings, priority pills, gauges, tables and lineage
graphs) and link to the same response in the Fabric portal.

This folder versions everything that defines the agent:

| File | Purpose |
|---|---|
| `ai_instructions.md` | Agent instructions: role, Health / Protect / Trust skills, answer format |
| `datasource_instructions.md` | Schema guidance for the Atlas SQL database |
| `fewshots.json` | Example questions and their reference SQL (`{question: query}`), including lineage walks and object-level queries |
| `provision.py` | Creates or updates the agent, attaches every table and publishes it |

## What Scout can query

Every table of the Atlas SQL database is attached to the agent:

- **Items and health:** workspaces, items, job runs, item-level lineage,
  findings, endorsements, sensitivity labels and access assignments.
- **Governance context:** domains, OneLake data access roles and tenant
  settings.
- **Connections:** the tenant connection inventory (`ConnectionInventories`,
  `ConnectionEntries`, `ConnectionRoleAssignments`), joined to the items that
  use a connection through the `Source provenance` rows of `ConfigEntries`.
  Fabric returns owners as Entra object IDs without names, so the agent finds
  the connections of a person by joining `principalId` to `Principals`.
- **Departures:** a question about a person leaving is asked as one query that
  returns their workspace roles, the items they own, modify or configure, the
  failed runs of those items and the connections they own. Job runs have no
  person column, so a person's runs are the runs of their items.
- **Object inventory:** the JSON documents synchronized in `ConfigEntries`
  (tables, columns, semantic model measures and their DAX dependencies,
  relationships, ontology bindings and object-level lineage edges).
  `datasource_instructions.md` explains how to read them with `OPENJSON` and
  `JSON_VALUE`.

Answers that return `Source` and `Target` columns are drawn as a lineage graph
in the app, for items and for objects. Example questions:

- *Show the downstream lineage of LH_Healthcare_Clinical.*
- *List the measures of a semantic model with their DAX dependencies.*
- *Draw the relationships between the tables of a semantic model.*
- *Which tables feed the AcuteCareOperationsOntology?*
- *Show the object-level lineage of fact_sales*
- *Which tables do notebooks read and write?*
- *Which OneLake roles exist and who is in them?*
- *Which Fabric connections have a single user owner or no active owner?*
- *Tom Berg is leaving the company. What is the impact of his departure?*

The Data Agent runtime did not retrieve the few-shot examples in our tests, so
the business rules and the SQL recipes the agent relies on live in
`ai_instructions.md` and `datasource_instructions.md`. `fewshots.json` stays
as the reference SQL for each pattern.

## Names and case

The agent queries the SQL analytics endpoint of the Atlas SQL database. The
endpoint collation, `Latin1_General_100_BIN2_UTF8`, is case sensitive, while
the database itself uses `SQL_Latin1_General_CP1_CI_AS`: `LIKE '%asmdb%'`
finds 18 rows in the database and none on the endpoint, where the items are
named `asmDB...`. The instructions and example queries therefore compare names
as `LOWER(column) LIKE '%<lower-case name>%'`. When nothing matches, the agent
retries each distinctive word, reads a type word such as "data lake" or
"report" as an item type filter, and resolves a name shared by a lakehouse and
its SQL endpoint to the lakehouse.

`datasource_instructions.md` is close to the 15,000-character limit. It lists
only the columns whose meaning is not obvious from the schema.

## Provision or update the agent

```powershell
pip install requests azure-identity
az login --tenant <tenant-id>
python fabric/data-agent/atlas-scout/provision.py `
  --workspace-id <workspace-id> `
  --database-id <atlas-sql-database-item-id> `
  [--agent-id <existing-agent-id>] [--dry-run]
```

The script only writes the Data Agent item. The Atlas SQL database is read,
never modified. Every table is exposed to the agent; the schema is explicit and
the instructions carry the remaining business rules. Agent and data source
instructions are each limited to 15,000 characters.

The agent keeps its own copy of the table list. After a release adds, renames
or drops a table, it can still show the old list for an hour or more: remove
the data source in the agent's staging version, then run the script again.

## Connect the app

Add the agent id to the git-ignored `rayfin/.env`, then rebuild and deploy:

```dotenv
RAYFIN_PUBLIC_ATLAS_SCOUT_AGENT_ID=<agent-id>
# Optional, defaults to the Atlas workspace
RAYFIN_PUBLIC_ATLAS_SCOUT_WORKSPACE_ID=<agent-workspace-id>
```

The browser calls the agent's published MCP endpoint
(`/v1/mcp/workspaces/{ws}/dataagents/{id}/agent`) with a delegated token for
`DataAgent.Execute.All`, and runs each question as an MCP task so that Stop can
cancel it. On first use the user sees a consent pop-up unless an Entra
administrator granted tenant-wide consent to the Atlas SPA. Fabric retired the
OpenAI Assistants-compatible endpoint (`/aiassistant/openai`) that Atlas used
before 3.0.13.

## Security scope (v1)

Scout v1 answers over the whole Atlas store: every user who can run the agent
sees every synchronized workspace, regardless of their own workspace roles.
Row-level filtering and per-workspace scope are tracked as a follow-up issue.
Share the agent and the Atlas SQL database only with the governance audience.
