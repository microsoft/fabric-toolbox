# Architecture

Fabric Atlas is a React and Rayfin Data App that indexes governance metadata
from selected Microsoft Fabric workspaces. It stores validated metadata
snapshots in a Fabric SQL database. It never stores workspace business rows.

## System overview

```mermaid
flowchart LR
  U["Fabric user"] --> P["Fabric portal"]
  P --> A["Fabric Atlas\nReact application"]
  A <--> AUTH["Fabric brokered\nauthentication"]
  A --> C["Browser sync coordinator"]
  C --> RF["Rayfin Functions"]
  C --> PY["Python compatibility UDF"]
  RF <--> FABRIC["Fabric REST and\ndefinition APIs"]
  RF <--> DATA["SQL metadata endpoints"]
  PY <--> PBI["Power BI scanner,\nPBIR-Legacy and Kusto"]
  RF --> V["Validate and merge"]
  PY --> V
  V --> API["Rayfin Data API"]
  API --> DB[("Fabric SQL database")]
  V --> M["Workspace manifest\npublished last"]
  M --> DB
```

## Runtime components

| Component | Responsibility |
|---|---|
| React application | Navigation, workspace switching, synchronization, catalog, lineage, governance, access review and connections |
| Fabric brokered authentication | Signs the user into the app inside the Fabric portal |
| Rayfin Functions | Collect core Fabric metadata with application identity and bounded contracts |
| Python compatibility UDF | Collect only the remaining Power BI, PBIR-Legacy and Kusto gaps |
| Rayfin Data API | Exposes the persisted Atlas schema with row policies |
| Fabric SQL database | Stores workspace-scoped snapshots, history, notes and personal state |
| Local Atlas MCP | Optional read-only stdio access to validated snapshots |

## Workspace scope

`WorkspaceScope` stores the synchronizer-selected workspaces shared with the
complete authenticated app audience.

Each workspace has:

- its own validated manifest;
- its own items, lineage, access, jobs and configuration rows;
- its own synchronization history;
- one active snapshot at a time.

Only one workspace is active in the UI. Switching workspaces reloads that
workspace's latest trusted snapshot without mixing rows from another
workspace.

The configured synchronizer is the only identity allowed to:

- change the shared workspace scope;
- publish or prune snapshots;
- update shared governance targets and exceptions.

## Synchronization flow

Synchronization is serialized in the synchronizer's browser tab.

1. Discover the selected workspace scope.
2. Collect the tenant connection inventory once for the whole batch (2.8).
3. Create a correlated `SyncRun` for each workspace.
4. Invoke bounded Rayfin collectors.
5. Build the exact Python compatibility plan.
6. Validate every collector envelope and item identity.
7. Merge required and optional evidence.
8. Write snapshot child rows.
9. Read the rows back through production pagination.
10. Publish the workspace manifest last.
11. Apply retention after publication.

A failed or cancelled run preserves the previous validated snapshot.
A failed workspace does not stop another selected workspace from
synchronizing. The tenant stage never fails the batch: when the admin
connections API refuses the synchronizer or the call fails, Atlas records the
attempt and its error code without connections, the last complete inventory
stays visible and the workspaces still synchronize. The synchronizer can also
run the tenant stage alone with **Collect connections** on the Connections
page.

### Collector ownership

| Evidence | Primary collector | Compatibility path |
|---|---|---|
| Workspaces, items, roles and jobs | `workspaceCollectCore` | Explicit rollback only |
| Ontology, Graph Model, Data Agent, Notebook and Eventstream definitions; Policy set definitions (3.0, behind the Fabric policies flag) | `workspaceCollectDefinitions` | None |
| Power BI model and PBIR structure | `workspaceCollectPowerBi` | Scanner fallback where definition evidence is unsupported |
| Item Relations Preview | `workspaceCollectItemRelations` | None; remains Beta and non-authoritative |
| KQL structural metadata | `workspaceCollectKqlMetadata` | Kusto live schema where required |
| SQL Database, Warehouse, Lakehouse and Mirrored Database catalogs | `workspaceCollectSqlMetadata` | None |
| Shortcuts, mirroring and materialized lake view provenance | `workspaceCollectSourceProvenance` | None |
| Fabric Policies context | `workspaceCollectAccessPolicyEvidence` | Portal-only evidence stays unavailable |
| Domains, tags, tenant settings, network policy, external shares, OneLake data access roles (2.6), Fabric app default identities (3.0) | `workspaceCollectGovernance` | None; each section is optional and degrades to Unknown |
| Tenant connection inventory and role assignments (2.8) | `tenantCollectConnections`, once per batch | None; the admin connections API is Preview and needs a Fabric administrator |
| Power BI admin scanner, scanner lineage and the Dataflow Gen1 list (3.0) | Python `sync_compatibility` | Retained until Rayfin 2.0 custom audiences are validated for Power BI |
| PBIR-Legacy pages | Python `sync_compatibility` | Retained until the supported definition path covers legacy reports |
| Kusto live metadata | Python `sync_compatibility` | Retained until Rayfin 2.0 custom audiences are validated for Kusto |

Ontology collection accepts both the legacy JSON definition layout and the
Ontology 2.0 TMDL layout. The TMDL projection keeps bounded entity, property,
key, time-series and relationship metadata. Supporting model, table, metric,
namespace, rule and expression parts are recognized but their executable or
business content is not returned.

Notebook collection uses the documented
[Get Notebook Definition](https://learn.microsoft.com/en-us/rest/api/fabric/notebook/items/get-notebook-definition)
API in `fabricGitSource` format and extracts bounded direct literal table or
`Tables/...` references. Fabric requires read and write permission for this
endpoint. Atlas records read and write direction plus the documented default
Lakehouse ID when available. Source code, cells, SQL text, arbitrary paths,
credentials and dynamically constructed references are discarded before the
Function returns.

Rayfin collector output is not published directly. The browser accepts a
snapshot only after the complete required contract passes validation.

## Rayfin Function contracts

Functions are synchronizer-gated and accept strict workspace, item and
correlation identifiers. They do not accept arbitrary URLs or arbitrary
queries. Two Functions call Fabric admin APIs, which require a Fabric
administrator: `workspaceCollectGovernance` (2.6) and
`tenantCollectConnections` (2.8). They accept the synchronizer's delegated
Fabric token as an optional argument, checked as a bounded JWT, try it first
and fall back to the application identity. The token is used for that call
only and is never stored.

Shared protections include:

- fixed Fabric API routes;
- redirect rejection;
- continuation origin and path validation;
- page, record and response-size limits;
- bounded retries and `Retry-After` handling;
- execution deadlines and cancellation;
- fixed error codes without upstream response bodies;
- metadata-only allowlists.

Two optional server-side Functions read secrets that never reach the browser:
`teamsNotify` posts new critical findings to `ATLAS_TEAMS_WEBHOOK_URL`, and
`suggestDescriptions` sends names, schema and DAX (never data values) to the
endpoint configured by the `ATLAS_AI_*` secrets. Both stay disabled
until an administrator sets the secrets.

The generated Function schema and runtime metadata live in
`rayfin/functions/src/types.ts` and
`rayfin/functions/runtimemetadata.json`. Regenerate them through the Rayfin
CLI. Do not edit them by hand.

## Python compatibility boundary

The Python UDF exposes:

- `sync_compatibility` for the exact retained collector plan;
- `sync_all` and `sync_items` for explicit rollback;
- `ping` for basic validation.

The normal path uses `sync_compatibility`. It cannot rediscover the
workspace or run an unrequested collector.

The UDF keeps its existing execution deadline, retry bounds, payload limits and
metadata allowlists. It never returns table rows, credentials, connection
strings, prompts, few-shot examples or query text.

See [Rayfin platform gaps](rayfin-platform-gaps.md) for the contracts required
to remove this compatibility layer.

## Snapshot publication

The workspace manifest is the visibility marker.

```mermaid
flowchart LR
  S["Create SyncRun"] --> C["Collect metadata"]
  C --> V{"Required evidence valid?"}
  V -->|No| F["Fail run and keep current snapshot"]
  V -->|Yes| W["Write child rows"]
  W --> R["Read rows back"]
  R --> M{"Counts and identities match?"}
  M -->|No| F
  M -->|Yes| P["Publish Workspace manifest"]
  P --> A["Activate snapshot and apply retention"]
```

Rows without a complete manifest remain invisible to normal hydration.

Each child row has a stable identifier. A write that fails with a retryable
error (HTTP 408, 429 or 5xx, a timeout, or a fetch-level network error with no
status) is retried after 1, 3, 8 and 15 seconds, and skipped when a read shows
the row already exists. Other errors fail the run.

Snapshot retention defaults to 12 and can be configured from 2 to 50. Child
rows are removed before a stale manifest. Cleanup failure does not invalidate
the newly published snapshot.

## Persisted model

| Entity | Purpose |
|---|---|
| `Workspace` | Workspace-scoped snapshot manifest and compact governance summary |
| `FabricItem` | Top-level Fabric item |
| `LineageEdge` | Trusted source-to-consumer relationship |
| `Principal` | User, group, service principal or guest |
| `AccessGrant` | Workspace or item grant evidence |
| `JobRun` | Recent Fabric job evidence |
| `ConfigEntry` | Bounded configuration, schema chunks and provenance |
| `Comment` | Shared append-only workspace or item note |
| `SyncRun` | Running, completed or failed synchronization attempt |
| `WorkspaceScope` | Shared selected workspace IDs |
| `ItemRelationsEvidenceSnapshot` | Chunked Beta relationship evidence |
| `OperationalIncident` | Sanitized observed job-failure incident |
| `SavedView` | User-scoped navigation preset |
| `AccessReview` and `AccessReviewEvent` | User-scoped review state and history |
| `FindingAck` | User-scoped acknowledgement or mute |
| `GovernancePolicy` | Shared posture targets |
| `GovernanceException` | Shared time-bounded exception |
| `AccessPolicyEvidence` | Optional immutable workspace-policy context, separate from grant truth |
| `SynchronizerAuthority` | Global sentinel proving the caller satisfies the synchronizer policy |
| `OpenLineageImport` | One imported OpenLineage file: name, counts and result, never the raw file |
| `ExternalDataset` | External dataset keyed by namespace and name, optionally linked to a Fabric item |
| `ExternalLineageEdge` | External input-to-output edge through a job, merged with snapshot lineage at read time |
| `ConnectionInventory` | Manifest of one tenant connection inventory, written last, outside workspace snapshots |
| `ConnectionEntry` | One Fabric connection of an inventory: connector, endpoint without query string, authentication, recency, owner counts |
| `ConnectionRoleAssignment` | One role (Owner, PendingOwner, User, UserWithReshare) of a principal on a connection |
| `SyncRootRun`, `SyncJob`, `SyncTask` and `SyncCommand` | Fail-closed durable-execution probe; never publishes a snapshot |
| `SyncPayloadManifest` and `SyncPayloadChunk` | Hashed, chunked payloads for the durable-execution probe |

The complete entity definitions and policies are in `rayfin/data/`, and every
field is documented in [Data model](data-model.md).

## Read scopes

The selected catalog and shared notes are readable by every authenticated user
admitted to the Fabric App.

The following state is user-scoped:

- saved views;
- access-review decisions;
- Governance Radar acknowledgements and mutes;
- browser-local display preferences.

The Fabric App audience is therefore the catalog disclosure boundary.

## Catalog and object inventory

Atlas indexes every top-level Fabric item returned by the Items API. Deeper
inventory depends on the item family and verified collection contract.

Supported object projections include:

- Lakehouse tables and SQL analytics endpoint columns;
- Warehouse, SQL Database and Mirrored Database tables, views and columns;
- Semantic Model tables, columns, measures and selected DAX;
- KQL tables, columns, functions, parameters and materialized views;
- Ontology entities, properties, bindings and relationships;
- Graph Model node types, edge types and mappings;
- Data Agent source references and selected elements;
- shortcuts, mirroring and materialized lake view provenance.

The item-family registry in `src/atlas/item-families.ts` records catalog,
object, lineage, access and operations coverage independently.

## Lineage

### Trusted Atlas lineage

`LineageEdge` contains validated snapshot relationships normalized from source
to consumer. The initial graph layout is stable and staged from orchestration
through storage, endpoints, models and consumers.

Item-type filters retain matching items plus their connected upstream and
downstream context. Impact mode hides unrelated nodes without recalculating the
base layout, so the selected node and viewport stay fixed. Reset restores the
computed layout and clears selection, focus, drag state and Preview expansion.

### Item Relations Preview

Item Relations evidence is stored separately from `LineageEdge`.

The Preview switch replaces the trusted graph while active. It preserves raw
`relationType`, composite `workspaceId:itemId` identities, collection status
and cross-workspace evidence.

Preview evidence never becomes trusted lineage automatically.

### External lineage (OpenLineage)

Imported OpenLineage files are stored outside the immutable snapshot as
`OpenLineageImport`, `ExternalDataset` and `ExternalLineageEdge` rows. Datasets
whose namespace and name match a Fabric item are linked automatically; others
can be linked manually. The Map adds an optional *External* lane, and impact
analysis crosses the link points at read time. Atlas can also export a
workspace's lineage as static OpenLineage `JobEvent` and `DatasetEvent` records
with the `fabricAtlas_item` facet. See [External lineage](external-lineage.md).

### Object lineage and X-Ray

Object lineage combines synchronized objects with trusted item relationships.
DAX edges are emitted only when a reference resolves to one real synchronized
column or measure.

Semantic X-Ray provides:

- model selection;
- measure and column search;
- Depends on and Used by direction;
- direct and transitive traversal;
- ambiguity and cycle evidence.

Atlas does not claim report visual field usage because the current collection
path does not expose it reliably.

## Governance and access

Governance Center reads the same validated snapshot through:

- Posture;
- Findings;
- Changes;
- History;
- Coverage;
- Policies & AI.

Access Review combines recorded workspace and item grant paths. It keeps
restriction layers separate from grant evidence.

What-if removes recorded grant paths in memory only. It does not call a Fabric
write API and does not claim to model unavailable OneLake security, Purview DLP
or group membership.

## Operations

Jobs & health stores recent job metadata and sanitized operational incidents.
Observed failures remain separate from downstream impact inferred through
lineage.

Atlas currently collects Fabric job history. Workspace monitoring, Monitor Hub
alerts and Fabric App Metrics remain portal-only.

## Scheduling boundary

Synchronization still requires an open browser because:

- Fabric Apps backend Functions expose no documented unattended timer or
  trigger;
- the remaining compatibility collectors require a delegated identity;
- Atlas never stores or replays browser access or refresh tokens;
- Rayfin exposes no unattended timer or trigger, and no distributed claim and
  transactional fencing contract for a multi-host workflow (2.0.1 raw SQL could
  give a single-statement compare-and-set, but it bypasses entity policies).

Scheduled refresh remains disabled.

## Read-only Atlas MCP

The optional local stdio MCP server reads the same validated snapshots as the
app. It runs on the MCP client machine, not inside a Rayfin Function.

The MCP is read-only and limited to the selected workspace scope. It exposes
catalog, impact, lineage, access, connection, incident and snapshot evidence
without personal review state.

Activation remains gated by a dedicated public client, delegated
`Item.Execute.All`, reviewed external Entra exchange and live Conditional
Access validation.

## Atlas Scout

Atlas Scout is an optional chat over a published Fabric Data Agent whose only
data source is the Atlas SQL database. The browser calls the agent's MCP
endpoint (`/v1/mcp/workspaces/{ws}/dataagents/{id}/agent`, JSON-RPC over
streamable HTTP) with a delegated `DataAgent.Execute.All` token. It opens one
MCP session, finds the agent's question tool, and runs each question as an MCP
task: it polls the task status for progress and reads the answer, which links
to the same response in the Fabric portal. Stop cancels the task. The endpoint
keeps no conversation, so a follow-up question carries a bounded copy of the
previous question and answer. Fabric retired the OpenAI Assistants-compatible
endpoint that Scout used before 3.0.13.

The agent queries the SQL analytics endpoint of the Atlas SQL database. Its
collation, `Latin1_General_100_BIN2_UTF8`, is case sensitive, while the
database uses `SQL_Latin1_General_CP1_CI_AS`, so the agent instructions
compare names with `LOWER()`.

The client (`src/atlas/scout.ts`) never writes to Atlas. Answer Markdown is
parsed by `src/atlas/scout-markdown.ts`, which also detects lineage tables
(item or object level) and lays them out as a graph. The agent can query every
Atlas table, including the object inventory stored as JSON in `ConfigEntries`. The agent definition lives in
`fabric/data-agent/atlas-scout/`. v1 has no row-level scope: every agent user
sees every synchronized workspace. The Scout page, the floating bubble and the
Catalog drawer's **Ask Scout** button share one conversation
(`src/atlas/scout-chat.tsx`).

## Security boundary

Atlas stores governance metadata, not business content.

Excluded content includes:

- table and event rows;
- credentials and connection payloads;
- Power Query and source expressions;
- notebook source and cells;
- pipeline activities and expressions;
- Data Agent prompts, instructions and few-shots;
- graph instances and filter values;
- KQL rows, query text and policy bodies;
- mirrored source rows and source database names.

Unexpected collector fields are not persisted by default.

### Fabric app hardening

Atlas is itself a Fabric app (Rayfin GA). Fabric enforces a fixed strict
Content Security Policy through the tenant setting
`EnforceStrictCspForStaticHostedFabricApps`; it allows Fabric, Power BI and
AppBackend endpoints and cannot be customized. It blocks the MSAL token
requests to `login.microsoftonline.com` that synchronization needs, so it must
stay off for Atlas users (verified on 2026-11-18). The browser cannot read what is
enforced. The equivalent Atlas policy, used for audits or a reverse proxy,
lives in `src/atlas/csp.ts` and is shown, with a copy button, in
**About > Production hardening**:

| Directive | Value | Why |
| --- | --- | --- |
| `connect-src` | `'self'`, `https://login.microsoftonline.com`, `https://api.fabric.microsoft.com`, `https://*.pbidedicated.windows.net`, `https://*.userdatafunctions.fabric.microsoft.com` | Sign-in, Atlas Scout, Rayfin data and functions API, Python compatibility UDF |
| `frame-src` | `https://login.microsoftonline.com` | MSAL silent sign-in iframe |
| `frame-ancestors` | `'self'`, `https://app.fabric.microsoft.com`, `https://teams.microsoft.com`, `https://*.teams.microsoft.com` | Secure Embed in the Fabric portal and Teams |
| `script-src` / `style-src` | `'self'` (styles also `'unsafe-inline'` for React style attributes) | Every asset is bundled; no CDN |

Teams cards and catalog search run in Rayfin Functions, so their hosts are not
browser origins. `src/atlas/csp.spec.ts` fails when the source or the built
bundle references a Microsoft origin that is neither allowed by `connect-src`
nor classified as a link, token audience or sample value.

## Deployment

The canonical Fabric deployment command is:

```powershell
npx rayfin up `
  --tenant <tenant-id> `
  --workspace-id <workspace-id> `
  --item-name fabric-atlas `
  --yes
```

Rayfin deploys the AppBackend, SQL schema, typed Functions and static app.
Publish the Python compatibility UDF separately by round-tripping its complete
Fabric definition and replacing only `function_app.py`.

See [Installation and deployment](installation.md) for the complete workflow.

## Source map

| Path | Responsibility |
|---|---|
| `src/App.tsx` | Application shell and active-workspace navigation |
| `src/atlas/store.tsx` | Hydration, switching, synchronization and comments |
| `src/atlas/browser-collector-sync.ts` | Rayfin collector composition and compatibility planning |
| `src/atlas/live-sync.ts` | Snapshot contracts and Python compatibility invocation |
| `src/atlas/backend.ts` | Persistence and trusted snapshot loading |
| `src/atlas/lineage.ts` | Lineage normalization, traversal and layout |
| `src/atlas/item-relations-evidence.ts` | Beta relation contract and semantics |
| `src/atlas/openlineage.ts`, `src/atlas/external-lineage*.ts` | OpenLineage import, export and external-lineage linking |
| `src/atlas/sync-brief.ts` | Latest-sync summary and Markdown export |
| `src/atlas/item-passport.ts` | Item identity sheet export and the Ask Scout item question |
| `src/atlas/source-provenance-snapshot.ts` | Shortcut, mirroring and materialized lake view projection |
| `src/atlas/views/` | Product screens |
| `src/mcp/` and `src/atlas/mcp/` | Local read-only MCP |
| `src/atlas/scout.ts`, `src/atlas/views/Scout.tsx` | Atlas Scout Data Agent client and chat UI |
| `fabric/data-agent/atlas-scout/` | Atlas Scout agent instructions, examples and provisioning |
| `rayfin/data/` | Entities and row policies |
| `rayfin/functions/` | Typed Rayfin Functions |
| `fabric/udf/atlas_sync_functions/` | Python compatibility collector |

## Related documentation

- [Data model](data-model.md)
- [Item-family coverage](item-families.md)
- [Lineage depth](lineage-depth.md)
- [Item Relations evidence](item-relations-evidence.md)
- [External lineage (OpenLineage)](external-lineage.md)
- [Source provenance](source-provenance.md)
- [Access policy evidence](access-policy-evidence.md)
- [Observability](observability.md)
- [Rayfin platform gaps](rayfin-platform-gaps.md)
- [Atlas MCP](atlas-mcp.md)
