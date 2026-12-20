# Changelog

All notable changes to Fabric Atlas are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
Release dates use the ISO 8601 format (`YYYY-MM-DD`) and record the day the
release tag was published.

## [Unreleased]

## [3.0.14] - 2026-12-08

No schema or synchronization change, no resync needed. Publish the updated agent with `fabric/data-agent/atlas-scout/provision.py`.

### Fixed

- Atlas Scout found no item when a name was typed in another case. The Data Agent queries the SQL analytics endpoint of the Atlas SQL database, whose collation (`Latin1_General_100_BIN2_UTF8`) is case sensitive, unlike the database itself (`SQL_Latin1_General_CP1_CI_AS`). "Give me the lineage of asmdb datalake" returned nothing because the lakehouse is named `asmDBLake`. The agent instructions and example queries now compare names with `LOWER()`, retry each distinctive word, and turn a type word (data lake, warehouse, report) into an item type filter.
- A name shared by a lakehouse and its SQL endpoint resolves to the lakehouse, so its lineage is no longer empty.
- Example queries that searched text in the wrong case now return their matches on FGI-MAIN: measures containing "sales" (0 rows before, 20 now), tenant settings for service principals and external users (8, now 16), columns named customer_key (61, now 71).

### Changed

- To stay under the 15,000-character limit of the Data Agent, the data source instructions no longer list column names that the agent already reads from the schema. Every rule and value meaning is kept.

### Documentation

- README: the "What's new in 3.0" section is removed. A Changelog badge at the top of the README links to this file, and the Atlas Scout section explains how names are matched.
- The whitepaper and its PDF move to 3.0.14. The Data Agent README and the architecture notes describe the case-sensitive endpoint.

## [3.0.13] - 2026-12-08

No schema or synchronization change, no resync needed.

### Fixed

- Atlas Scout answers again. Fabric retired the OpenAI Assistants-compatible endpoint of Data Agents (`/aiassistant/openai`), so every question failed with `410 FeatureNotAvailable`. Scout now calls the agent's MCP endpoint (`/v1/mcp/workspaces/{ws}/dataagents/{id}/agent`) with the same delegated `DataAgent.Execute.All` token, and runs each question as an MCP task: progress comes from the task status, and Stop cancels the task.

### Changed

- The MCP endpoint keeps no conversation: a follow-up question is sent with a bounded copy of the previous question and answer.
- The endpoint returns the answer without the SQL steps and result rows, so the Evidence panel is replaced by a link to the same response in the Fabric portal.

### Documentation

- README: Atlas Insights section with a capture over the four FGI workspaces, Atlas Insights and Retirement radar in *What it does*, the 3.0 patch releases in *What's new in 3.0*, and the roadmap row for posture reporting outside Atlas.
- Whitepaper updated to 3.0.12 and its PDF regenerated: a new Atlas Insights chapter with its figure, the Retirement radar, the 3.0.1 to 3.0.12 patch releases, the three most recent runs kept per item, and updated limits, figure index and glossary.
- Markdown audit: no em or en dashes or curly quotes left in the project documentation; AGENTS.md lists the Insights and Retirement radar modules and the UI rules the tests enforce.
- Atlas Scout in the README, the architecture notes, the Data Agent README and the whitepaper: MCP endpoint, follow-up context and the link to Fabric. The whitepaper and its PDF move to 3.0.13.

## [3.0.12] - 2026-11-19

No schema or synchronization change, no resync needed.

### Changed

- Atlas Insights: every chart follows the Domain and Workspace filters. Detail charts (items by type, access by level, lineage health, retirement signals, job runs, items per owner) and the snapshot trend now aggregate all scoped workspaces instead of the active one only. Atlas reads each workspace's latest validated snapshot on demand, caches it per snapshot id, and sums trends by carrying each workspace's latest point forward. Card subtitles show loading progress and how many scoped workspaces have a snapshot.

## [3.0.11] - 2026-11-19

### Fixed

- Atlas Insights: the KPI tile value no longer draws over its title. It used `leading-none`, which the Atlas theme resolves to a 0px line height; tiles and card headers now use the theme line-height tokens, and a UI contract test rejects `leading-none` in the views.

## [3.0.10] - 2026-11-19

No schema or synchronization change, no resync needed.

### Added

- Atlas Insights: **Domain** and **Workspace** filters, both *All* by default. Tiles, posture by pillar (OneLake Health, Protect, Trust), findings and labels by workspace and the domain heatmap follow the filters through each workspace's governance summary; detail charts use the active workspace (switched in the header selector) and explain when the filter excludes it.

### Fixed

- Atlas Insights: KPI tiles no longer overlap their title and value; charts are drawn at the real card width with uniform 10 to 11 px text instead of being scaled up; the projection band only appears from three snapshots; the *New* badge is removed from the menu.

## [3.0.9] - 2026-11-19

No schema or synchronization change, no resync needed.

### Added

- **Atlas Insights** (#84), a new *Explore* entry in the left menu: a charts-only dashboard built from the loaded snapshots. KPI tiles (posture, findings, items, job success, label coverage), snapshot trend over 3, 6 or 12 months with a dashed linear projection, posture by pillar, findings and label coverage by workspace, domain × pillar heatmap, items by type, access by level, lineage health, retirement signal radar, job-run calendar, items per owner and connections by connector. Cards without data show a ghost chart and a reason; Unknown evidence is hatched. Each card opens the matching view, exports its chart as PNG and offers a data table.

### Fixed

- Map & lineage minimap: the viewport rectangle now follows zoom and scrolling (it was a fixed frame), and clicking or dragging in the minimap moves the view. The minimap and zoom controls also stay in view when the map scrolls horizontally.

## [3.0.8] - 2026-11-19

### Fixed

- Retirement radar: the inspected row (shown in the detail panel) has a green bar and checked rows a blue background, with a hint explaining both; checking a row no longer looks like nothing happened.
- Retirement radar: compact review buttons on one line (Follow-up, Reviewed, Muted, Open) and smaller catalog and lineage buttons.

## [3.0.7] - 2026-11-19

### Added

- Retirement radar: check several candidates, or all listed ones, and apply follow-up, reviewed, muted or open to them at once.

### Fixed

- Retirement radar: clicking anywhere in a row selects that candidate. Only the item name was clickable, so after marking the first row the detail panel stayed on it.

## [3.0.6] - 2026-11-19

### Fixed

- Retirement radar: the detail panel no longer overflows. The review buttons sat in a `fieldset`, whose default minimum width is its content, so the panel grew past its column; long item names without spaces now wrap, and the search field keeps a usable width.

## [3.0.5] - 2026-11-19

Patch release: no schema or synchronization change, no resync needed.

### Added

- **Retirement radar** tab in Governance Center (#35). Items for human retirement review from combined snapshot evidence: dormant, no downstream consumer (producer types only, complete lineage required), failing runs (at least two, all failed), no owner, no trust metadata (not endorsed, no label, no description) and duplicate name. An item needs two signals including one retirement signal. Each candidate explains its signals with owner, sensitivity, endorsement, lineage, access and recent runs; a signal profile chart, filters (signal, item type, owner, signal count, review state) and CSV and Markdown export are included. Personal review state (follow-up, reviewed, muted) reuses the finding acknowledgement records and survives synchronizations; a reviewed candidate reopens when its signals change. Atlas never claims an item is unused or safe to delete.

## [3.0.4] - 2026-11-19

### Changed

- Incremental synchronization forces a full rescan every 60 days instead of every 7 days (`FULL_RESCAN_INTERVAL_DAYS`). Use **Full** in the scan mode control to rescan earlier.

## [3.0.3] - 2026-11-19

Patch release: the synchronization generation is unchanged, so an incremental sync is enough.

### Fixed

- Definitions, SQL and KQL metadata sections that fail report the real failure cause instead of an earlier benign `endpoint-unsupported` item, as the jobs section does since 3.0.1.

## [3.0.2] - 2026-11-19

Patch release: the synchronization generation is unchanged, so an incremental sync is enough.

### Fixed

- After an incremental sync, KQL schema, KQL properties and report page coverage keep the status recorded when those items were collected, instead of "not applicable" because they were reused.

## [3.0.1] - 2026-11-19

Patch release: the synchronization generation is unchanged, so an incremental sync is enough.

### Fixed

- A single item with a long run history (more than 3 pages of job instances) no longer fails the whole jobs section and blanks the Health pillar. The collector stops after the 3 most recent runs, which Fabric lists first.
- A failed jobs section reports its real cause instead of an earlier benign `endpoint-unsupported` item.
- Snapshot row writes retry after fetch-level network errors ("Failed to fetch") (#117).
- The first sync after the v3 upgrade re-enriches every item once, so Eventstream topology is collected (#115).

## [3.0.0] - 2026-11-18

Fabric Atlas 3.0 runs on the generally available Rayfin 2.0 and adds the governance signals announced at Microsoft Ignite 2026.

### Added

- **Sensitivity downgrade along lineage.** The `sensitivity-downgrade` rule flags an item that carries a weaker label, or no label, than its strictest labelled upstream item (up to 6 hops). One finding per consumer, high from Highly Confidential, medium from Confidential; custom labels and uncollected metadata stay Unknown (#100).
- **Send the Sync Brief to Teams.** Governance Center > Changes posts the brief as an Adaptive Card 1.5 through the existing `teamsNotify` Function. Unavailable sections say so instead of showing zero, and entry lists shrink until the card fits under 28 KB (#101).
- **MCP tool `atlas_get_departure_pack`.** The 12th read-only MCP tool returns ownership, orphan risk, blast radius, reassignment candidates and connection ownership for one principal, matched on Entra object ID or user principal name only; display names return `ambiguous` or `unresolved` (#102).
- **Dormant producers.** The `dormant-producer` rule flags unendorsed or promoted lakehouses, warehouses, semantic models and databases with no recorded downstream item and no activity beyond the inactivity threshold. It replaces `item-inactive` on the same item and needs a complete lineage section (#103).
- **Eventstream topology.** Eventstream definitions are read with the other definitions: source, stream, operator and destination names and types, plus explicit item and connection IDs. Source and destination items get lineage edges; connection IDs join the Connections view. Operator expressions, properties, endpoints and keys are dropped (#104).
- **Dataflow Gen1 to upgrade.** Dataflows that the Power BI scanner lists but the Fabric Items API does not are Dataflow Gen1. The `legacy-dataflow-gen1` finding names the downstream models and reports and points to the generally available Upgrade wizard and API (#105).
- **Fabric app identity.** The governance stage reads `GET /appBackends` and keeps each app's default identity. `app-default-identity` flags `EntireTenant` (high) and personal `User` identities (medium); the Departure Pack and `atlas_get_departure_pack` list apps that run as the departing user; the Catalog drawer shows an **App identity** section (#106).
- **Data Agent observability.** Policies & AI shows the tenant telemetry switches for Data Agents (operational, user-level, cross-geo), and a finding is raised when user-level telemetry is allowed while an agent reads Confidential sources (#107).
- **Ignite 2026 item types.** `PostgreSQLDatabase`, `PolicySet`, `Monitoring`, `DeploymentPlan`, `Share`, `ShareSubscription`, `Playbook`, `MirroredOneLake` and `CustomStreamConnector` are registered (60 documented types), with dedicated glyphs for PostgreSQL database and Policy set (#108).
- **Policy set rules.** With the Fabric policies flag on, Atlas reads each policy set definition (`getDefinition?format=Beta`) and shows the authored rules, scope, conditions and effects in Policies & AI, with activation Unknown. Rule changes appear in Change Center (#109).
- **Production hardening.** About shows a hardening checklist and a **Copy recommended CSP** button. A test fails when the source or bundle references an origin that the documented CSP does not cover (#110).

### Changed

- Fabric Atlas runs on Rayfin 2.0.1, the generally available release, instead of 1.36.2. The client is built with `RayfinClient.create` and explicit data, functions and browser-session services, and the Functions package uses `@microsoft/fabric-user-data-functions` 2.0.1 (#111).
- Generated Functions metadata is refreshed with the 2.0 CLI (schema 3.0). It now lists `teamsNotify`, `suggestDescriptions`, `workspaceCollectGovernance` and `tenantCollectConnections`, which the previous file had missed.
- `AppBackend` maturity is GA. The item family registry is verified on 2026-11-17.
- The README is shorter: the feature reference moved to a collapsed section.

### Upgrade notes

- No new table or entity. New evidence (Dataflow Gen1, app identities) travels in the existing governance evidence JSON, and Eventstream and policy set projections in item metadata.
- Deploy with `npx rayfin up`, never `--force`. Every Rayfin package and the Functions worker must be on the same 2.0.x version, or the CLI refuses to generate types or deploy.
- Republish the `atlas_sync_functions` UDF (`function_app.py`) so the scanner stage reports Dataflow Gen1; until then the generation stays Unknown.
- Policy set rules need the Contributor role for the Atlas identity on the governance workspace and `VITE_ATLAS_FEATURE_FABRIC_POLICIES=true`. See [installation](docs/installation.md#optional-policy-set-definitions-fabric-policies-preview).
- Version 3.0 starts a new deployment generation: run a synchronization after the upgrade.

## [2.9.2] - 2026-11-09

### Added

- Atlas Scout example query for the departure profile of a person: workspace roles, owned and modified items, failed runs of those items and owned connections in one query (38 examples).

### Fixed

- Atlas Scout no longer answers "query failed" to departure questions. It split the question into one query per aspect, and the job-run and connection queries failed: job runs have no person column and connection owners are IDs. Scout now asks one query covering roles, items, the failed runs of those items and the connections the person owns.

### Upgrade notes

- Run `npx rayfin up`, then run the Atlas Scout provisioning script again to publish the new instructions and example.

## [2.9.1] - 2026-11-09

### Added

- Atlas Scout example query for the Fabric connections a person owns and the synchronized items that use them (37 examples).

### Fixed

- Atlas Scout no longer answers that a person owns no connection. Fabric returns connection owners as Entra object IDs without names, so Scout searched the name in the connection columns, including the synchronizer's `writerEmail`. It now resolves owners through `Principals`, as the Connections page and the departure pack do.

### Upgrade notes

- Run `npx rayfin up`, then run the Atlas Scout provisioning script again to publish the new instructions and example.

## [2.9.0] - 2026-11-09

### Added

- The departure pack checks the principal against the owners of every Fabric connection in the tenant inventory, matched on the Entra object ID or, when Fabric returns it, the user principal name; never on a display name. An **Owned connections** tile sits next to Blast radius, and a **Connections** section lists each connection with the principal's role (sole owner, co-owner, pending owner or user), the other owners, the synchronized items that use it in every synchronized workspace and the action to take before or after the departure. Connections whose owners are unknown or that are personal are counted, not guessed.
- A connection that the departure would leave without an owner while synchronized items use it counts as an urgent orphan risk, in the dialog and in the Markdown departure pack, which gains a **Connections** section.

### Fixed

- Atlas Scout answers questions about Fabric connections and their owners. It no longer rewrites them per workspace snapshot, which made it give up on owner questions, and it reports personal connections (usable by their creator only, without roles) separately instead of as connections without an owner.

## [2.8.2] - 2026-11-09

### Fixed

- The connection inventory could never be stored: every write failed with `GraphQL errors: Internal server error`. Data API Builder reads a GraphQL type whose name ends in `Connection` as a pagination type, so creating or reading a `FabricConnection` row failed and the transaction rolled back. The entity is renamed `ConnectionEntry` (table `ConnectionEntries`); a test now rejects any entity name ending in `Connection`.

### Upgrade notes

- Deploy with `npx rayfin up --force`: the rename drops the `FabricConnections` table, which is always empty because no row could be written. Then open Connections and select **Collect connections**, and run the Atlas Scout provisioning script again so the agent reads `ConnectionEntries`.

## [2.8.1] - 2026-11-09

### Added

- **Collect connections** button on the Connections page: the synchronizer collects the tenant connection inventory on demand, without synchronizing workspaces.

### Fixed

- A connection collection that stores nothing (admin API refused, no delegated Fabric token, Function or database failure) is recorded as a `ConnectionInventory` manifest without connections, with its error code, and the Connections page explains it after a reload. Before, the reason was kept in memory only, so a reload left an empty page without explanation. The last complete inventory stays visible, and the next complete inventory removes the recorded attempt.
- The Connections navigation item no longer shows a "New" badge.
- Atlas Scout instructions and examples read the latest **complete** connection inventory, so a recorded attempt never hides the connections.

### Upgrade notes

- Run `npx rayfin up`. No schema change and no synchronization needed: open Connections and select **Collect connections**. Run the Atlas Scout provisioning script again to update an existing agent.

## [2.8.0] - 2026-11-09

### Added

- **Connections** page (Govern > Connections): every Fabric connection of the tenant from the admin connections API (Preview), collected once per synchronization by the new `tenantCollectConnections` Function with the synchronizer's token. Inventory with owners, authentication, endpoint, credential recency and the synchronized items that use each connection across workspaces (OneLake shortcuts and mirroring); ownership view; Policy readiness, a personal draft of the data connection policies (authentication allowlist, blocked kinds with endpoint exceptions) evaluated before enforcement; Changes between the last two inventories; CSV export (#97).
- Three entities, `ConnectionInventory`, `FabricConnection` and `ConnectionRoleAssignment`, stored outside workspace snapshots and pruned with the snapshot retention count. Fabric never returns secrets; endpoints are stored without user info, query string or fragment.
- Governance findings in a new **Connections** category, for connections used by synchronized items: no active owner (high), a single user as owner (medium), a gateway connection set to NotEncrypted (medium).
- Item configuration and the item identity sheet name the connection behind a shortcut or a mirrored database.
- Atlas MCP tool `atlas_get_connection_evidence` and Atlas Scout instructions and examples for the three connection tables.

### Changed

- A synchronization starts with a tenant stage that collects the connection inventory once per batch. It never fails the batch: workspaces still synchronize when the Function, the entities or the admin rights are missing.

### Upgrade notes

- Run `npx rayfin up`, then synchronize as a Fabric administrator. An incremental sync is enough; history is kept. The first 2.8 snapshot is the comparison baseline for the radar.
- The inventory is readable by every Atlas user, which assumes a dedicated governance workspace. Restricting it to Atlas administrators is tracked in #98.

## [2.7.12] - 2026-11-07

### Fixed

- Atlas Scout waits up to 5 minutes for an answer instead of 3: an item question from **Ask Scout** runs 4-5 SQL steps and could exceed the old limit.

## [2.7.11] - 2026-11-07

### Added

- **Ask Scout** button in the Catalog item drawer opens the Scout dock with a question about that item (#92).
- **Export identity sheet** in the Catalog item drawer downloads a Markdown one-pager with identity, ownership, trust, lineage, access, findings and recent jobs (#93).

## [2.7.10] - 2026-11-07

### Added

- Sync Brief in Governance Center > Changes: items added or removed, new external or elevated access, lineage edges added or removed, jobs failed or recovered, changed measures and schema objects, new high-priority findings (pre-existing ones counted apart) and the largest downstream impact. Each entry opens its target. Copy as Markdown or download. Built from the existing snapshots: no new entity, no resync. Missing metadata shows as Unavailable, never as zero (#40).

### Security

- Synchronizer-only Functions reject other callers with an explicit NOT_AUTHORIZED (403) error. A test parses every Function and fails if one reads the application token before the synchronizer check (#46).

### Changed

- docs/local-development.md documents Local Network Access, approved origins (ATLAS_DEV_ALLOWED_ORIGINS), the Edge profile and the dev security boundary. The dev server preflight handling moved to a tested helper (#48).
- docs/installation.md explains synchronizer authorization, rotation and a manual negative check (#46).

## [2.7.9] - 2026-11-07

### Security

- Only the creator of an external dataset (or the synchronizer) can delete it. Deleting an OpenLineage import skips orphan datasets created by someone else instead of failing.

### Changed

- The README states that tests require Node 24 (pinned in `.nvmrc`).

## [2.7.8] - 2026-11-06

### Fixed

- Scout starter "used most but not endorsed" answers: Atlas has no view counts, so Scout ranks semantic models and reports by reach (downstream items and principals with access) and says so.
- Scout starter "shared with external users or guests" no longer fails: the agent brackets the reserved `external` column.

## [2.7.7] - 2026-11-06

### Fixed

- Object-level lineage of a table always shows its columns and flows: Scout no longer answers that no lineage was found for tables such as fact_sales.
- Atlas Scout continues in a fresh thread when the conversation thread has expired (no more 'Data Agent was not found'), and asks once more when Fabric loses its own tool call (submit_tool_outputs NotFound).

## [2.7.6] - 2026-11-06

### Added

- Atlas Scout queries the whole object inventory (tables, columns, measures and DAX dependencies, relationships, ontology bindings, object-level lineage, domains, OneLake roles, tenant settings) and draws dependencies as graphs.

### Fixed

- Object-level lineage answers name each object with its item, so tables, notebooks and ontologies no longer collapse into a loop.
- The first question of a new conversation no longer fails with 'run is active': Scout cancels the stale run and retries in a fresh thread.

## [2.7.5] - 2026-11-06

### Fixed

- Atlas Scout tables without outer pipes (lineage answers) render as tables and lineage graphs.
- Asking after Stop no longer fails with 'run is active': the run is cancelled and Scout falls back to a fresh thread.

## [2.7.4] - 2026-11-06

### Changed

- Floating Atlas Scout window: teal header, white body and a clearer prompt field.

## [2.7.3] - 2026-11-06

### Added

- Atlas Scout draws lineage answers as an animated graph (broken links dashed in red, failing items highlighted) with a collapsible edge table.

### Fixed

- Atlas Scout lineage questions: the agent no longer uses unsupported recursive CTEs and walks lineage up to four hops; new lineage example query.
- Atlas Scout prompt no longer turns dark green on focus; floating bubble slightly darker.

## [2.7.2] - 2026-11-06

### Added

- Floating Atlas Scout bubble (bottom-right) opening a compact chat from any tab; it shares the conversation with the Atlas Scout tab.

### Changed

- Softer Atlas Scout colors.
- Scout answers render nested, correctly numbered lists with bold labels and status pills; score columns render as gauges.
- Internal step labels (Audit, Explain, Recommend) are no longer shown, and the per-answer orb is removed.
- Data Agent instructions add formatting rules; the provisioning script reconciles example queries instead of deleting them all.

## [2.7.1] - 2026-11-06

### Added

- Atlas Scout (Govern → Atlas Scout): animated chat over a Fabric Data Agent that reads the Atlas SQL database. Answers render as tables with health gauges, status pills and numbered actions, with an expandable Evidence panel showing the SQL and raw results the agent used.
- Live progress (secure session, understanding, querying, writing), elapsed time, Stop button and conversation threads reused across follow-up questions.
- Agent definition versioned in `fabric/data-agent/atlas-scout`: instructions with the Health / Protect / Trust governance skills, 17 example queries and an idempotent `provision.py` that creates, configures and publishes the agent without touching the Atlas database.
- New optional runtime values `RAYFIN_PUBLIC_ATLAS_SCOUT_AGENT_ID` and `RAYFIN_PUBLIC_ATLAS_SCOUT_WORKSPACE_ID`.

### Security

- Scout v1 is read-only and sees every synchronized workspace in the Atlas store, whatever the user's workspace roles. First use asks for consent to `DataAgent.Execute.All`.

## [2.7.0] - 2026-10-29

### Added

- External lineage page: manual import of OpenLineage files (`.json` or `.ndjson`; RunEvent, JobEvent and DatasetEvent; 20 MB, 50 000 events and 5 000 datasets per file), with per-file status, counts and reject reasons. Re-importing a file with the same name replaces its edges.
- Link to Fabric: datasets on a OneLake path of the current workspace link automatically by exact path; administrators link the others to a Fabric item or mark them External. Manual links survive re-imports.
- Map & lineage: External lineage switch with an "External · OpenLineage" lane; impact analysis crosses the Fabric boundary in both directions.
- Download OpenLineage (External lineage and Map): NDJSON export of the workspace or the map selection, one JobEvent per job and one DatasetEvent per dataset item, with OneLake `abfss://` names and optional linked external edges with column lineage.
- New Rayfin entities `OpenLineageImport`, `ExternalDataset` and `ExternalLineageEdge`. See [External lineage](docs/external-lineage.md).
- Named imports: a display name next to the file name; generic Data source type for non-Fabric datasets.
- Item-level OpenLineage typing in the export: custom `fabricAtlas_item` facet ([schema](docs/openlineage/FabricAtlasItemFacet.json)), `datasetType` for models, `jobType` with `processingType` STREAMING (Eventstream), SERVICE (User data function) or BATCH, plus documentation, ownership and schema facets when known.
- Link to Fabric searches every catalog item; Impact report lists upstream and downstream external datasets; the Map details panel collapses completely.
- Two OpenLineage samples in `samples/openlineage/`.

## [2.6.4] - 2026-10-28

### Added

- Governance Center shows the tenant settings baseline captured by the snapshot.

### Changed

- Workspace Hub: scan mode and synchronization start only from Selected workspaces; the validated snapshot banner keeps the last run summary.

### Fixed

- Incremental runs keep object-level lineage (KQL table and column edges) of reused items, so Changes no longer reports hundreds of false added and removed objects.
- Browser snapshots saved by earlier releases are ignored and the next run is a full scan.

## [2.6.3] - 2026-10-28

### Added

- System → MCP page: how to build and configure the read-only Atlas MCP server, with a ready `mcp.json` to copy.
- Collection status shows plain section names and the reason for every missing section (token, TDS runtime, schema-enabled Lakehouse, not applicable).

### Fixed

- Full/Incremental is one shared choice for Synchronize now and Sync selected; a notice names the workspaces that must run a full scan (no previous full snapshot in this browser, or 7-day full rescan due).
- Run duration covers the whole synchronization (it previously stopped at the first stage).
- Workspace Hub layout: Selected workspaces full width, Recent runs before Schedule, equal-height cards below.
- Header domain chip no longer squeezed; sidebar My items aligned; coverage percentages rounded.
- Fabric policies explain why enforcement is unknown without a Fabric administrator sign-in.

## [2.6.2] - 2026-10-28

### Added

- Domain posture: Governance Center coverage by domain, domain directory with parent/child rollups and a domain filter showing domain names.
- Workspace domain banner, incremental/full scan mode control and snapshot JSON export.
- My items view, findings explanations, Fabric policies card, network protection card and OneLake role filters aligned with the v2.5/v2.6 mockups.
- Command palette matches descriptions; suggested object descriptions are drafted for findings on undocumented objects.
- Posture radar maps Microsoft Health, Protect and Trust pillars to Fabric signal names.

## [2.6.1] - 2026-10-28

### Fixed

- Admin-only governance sections (domains, tags, tenant settings) use the
  signed-in Fabric administrator's delegated token instead of the app token,
  so domain names, domain posture and tenant settings drift are collected.
- Incremental sync is real and selectable: the "Mode" select in Selected
  workspaces chooses Incremental (default) or Full; incremental runs re-enrich
  only modified items and carry domain names forward (#76).
- The global Fabric domain filter appears when every workspace belongs to the
  same domain; unnamed domains show `Unknown name (xxxxxxxx…)` instead of a
  full GUID (#61, #64).
- The posture radar shows Microsoft Health / Protect / Trust pillars and the
  Fabric signals behind them.
- Catalog search matches item, table, column and measure descriptions and
  lists matches with their object path (#82).
- `atlas_get_governance_findings` returns `domainName`, `domainPath` and
  `parentDomainName` (#64).

### Security

- UDF URLs are validated, governance tokens are acquired separately and
  webhook and share payloads are bounded (audit fixes).

### Upgrade

- Run one synchronization as a Fabric administrator to collect domain names.

## [2.6.0] - 2026-10-28

### Added

- Fabric domain names in the overview, catalog and MCP; per-domain posture and
  coverage tables; global domain filter (#61, #64-#67).
- Catalog facets, tag scope chips, description snippets in global search and a
  Request access link (#68, #69, #74, #82).
- My items scope and snapshot export; governance findings MCP tool (#60, #72).
- Finding Why panel and deterministic priority score (#71).
- Access review principal type and role filters; OneLake data access roles with
  RLS/CLS (#70, #79).
- Rules: workspace without Admin (#61), unlabeled against the domain default
  label (#81), inactive items of any type (`VITE_ATLAS_INACTIVE_DAYS`, default
  90) (#75), public workspace network access (#78), sensitive external shares
  (#80).
- Tenant settings drift in Changes (#77).
- Open in Fabric cards for Govern and Admin monitoring (#73).
- Incremental sync planner and run mode counters (#76).
- Optional Teams webhook for new critical findings (`ATLAS_TEAMS_WEBHOOK_URL`)
  (#62).
- Optional AI description suggestions (`ATLAS_AI_*` secrets, off by default;
  names and schema only, no data values) (#63).
- Read-only Fabric policies (Policies center, preview) card with enforcement
  Unknown (#83).

### Upgrade

- Run one guided synchronization per workspace to collect the new evidence.

## [2.2.0] - 2026-10-28

### Added

- Fix in Fabric link on every finding, opening the item or its workspace in
  the Fabric portal.
- My items filter in the action queue, matched on the recorded owner email.
- OneLake catalog pillar badge (Health, Protect, Trust) on each finding group.
- JSON export of the filtered action queue.
- Teams Adaptive Card download with the posture and the five most severe
  findings. No webhook or secret is stored.
- Governance rules `certified-missing-description`,
  `certified-missing-sensitivity`, `endorsed-inactive`,
  `missing-object-description` and `workspace-no-domain`.
- Fabric domain collection (`domainId`, `domainAssigned`) in the workspace
  collector, persisted as the optional `Workspace.fabricDomainId` column and
  shown on the workspace page.

### Changed

- Certified items without a sensitivity label now raise
  `certified-missing-sensitivity` (high) instead of `missing-sensitivity`.
- The minor version change starts a new deployment generation: run one guided
  synchronization per workspace. The radar uses it as a new baseline, so the
  new rules are not reported as regressions.

### Not included

- The generated Power BI posture report (PBIP) planned in #62 is deferred.

## [2.1.3] - 2026-10-17

### Fixed

- Show verified notebook item-level upstream and downstream dependencies in
  Object Lineage when no direct static object reference was resolved.
- Keep detailed notebook object lineage unchanged when literal references are
  available.
- State the fallback explicitly instead of presenting an empty object graph or
  guessing dynamically constructed objects.

## [2.1.2] - 2026-10-17

### Added

- Notebook Object Lineage for direct literal Spark table, Delta table-path and
  literal SQL references, with read and write direction.
- Metadata-only Notebook definition projection through Rayfin Functions.

### Changed

- Item-type filters retain the complete connected lineage context of matching
  items.
- Impact mode reuses the full graph layout so the selected node and viewport
  stay fixed.
- Notebook family coverage now reports partial object and lineage evidence
  instead of excluding every object by design.

### Fixed

- Closed the governance radar polygon when one or more pillar scores are
  unavailable; `N/A` remains explicit and plots at zero.
- Preserved notebook read direction through source-to-consumer lineage
  normalization.

## [2.1.1] - 2026-10-17

### Added

- Workspace-wide Departure Pack ownership coverage with separate privileged
  access, identity-reference and ownership-unknown review sections.
- Ontology 2.0 TMDL projection for entities, keys, scalar and time-series
  properties, and entity relationships.
- Persisted Workspace Hub status derived from trusted workspace manifests and
  SyncRun audit rows for every selected workspace.

### Changed

- Expanded Departure Pack Markdown, reassignment CSV and access CSV exports
  with evidence categories, limitations and downstream consumers.
- Kept recorded Owner or Edit access and configured-by or modified-by
  references separate from documented business ownership.
- Preserved known workspace status across workspace switches, later sync
  batches and partial status refreshes.

### Fixed

- Prevented non-active workspace status from reverting to `Not loaded` after
  the browser synchronization queue changed or cleared.
- Retained the last valid snapshot beside failed or unfinished run evidence.
- Preserved the time-series marker when projected Ontology metadata enters the
  canonical Atlas schema inventory.

## [2.1.0] - 2026-10-17

### Added

- Complete Semantic Model Object Lineage with a fixed table inventory,
  bounded multi-table field blocks, whole-model search and canonical deep links.
- Direct and transitive DAX edges for the focused object, with collapsed-table
  endpoints and explicit verified, inferred, unresolved and omitted evidence.
- Cross-navigation between Object Lineage, X-Ray, Asset Catalog and global
  search results.
- Snapshot persistence for model relationships, static dependencies,
  calculated-column expressions and expression coverage.
- Local diagnostics for hydration, synchronization, X-Ray and Object Lineage
  build timings.
- Optional break-glass synchronizer identity under the same Rayfin data
  policies as the primary synchronizer.

### Changed

- Unified X-Ray and schema impact analysis on one Semantic Model dependency
  index.
- Replaced the Vega governance radar with a keyboard-accessible SVG.
- Lazy-loaded application views and built the global search index only when
  opened.
- Reused expensive access, governance, coverage and schema derivations per
  immutable snapshot.
- Increased hydration cursor pages from 100 to 1,000 rows and started marker
  and SyncRun reads together.
- Scoped the initial auth redirect through `RAYFIN_AUTH_REDIRECT_URI`.

### Fixed

- Preserved measure references after `RETURN` and `NOT` in browser and
  Rayfin Function DAX tokenizers.
- Prevented omitted expressions from producing an unqualified "No DAX
  consumers" result.
- Made object and schema keys independent from the browser locale.
- Removed preview schema fallback from production lookups.
- Kept the active Semantic Model selected when Object Lineage is reset.
- Neutralized CSV cells beginning with a tab or carriage return.

## [2.0.0] - 2026-10-03

### Added

- Multi-workspace scope with shared selection, independent manifests,
  active-workspace switching and browser-serialized batch synchronization.
- Rayfin-first metadata collection for core inventory, definitions, Power BI
  structure, Item Relations, KQL structure, SQL catalogs, source provenance and
  access-policy evidence.
- Exact Python compatibility planning for the Power BI admin scanner,
  PBIR-Legacy pages, Kusto live metadata and explicit rollback.
- SQL Database, Warehouse, schema-enabled Lakehouse and Mirrored Database
  tables, views and columns through read-only SQL endpoint catalogs.
- OneLake shortcut, mirroring and materialized lake view provenance with
  metadata-only privacy boundaries.
- Item Relations Preview as a separate Beta graph source with raw relation
  labels, cross-workspace identities, collection status and an Evidence desk.
- Semantic model X-Ray with direct and transitive DAX dependencies, consumer
  tracing, ambiguity reporting and cycle detection.
- Focused lineage Impact mode, free node movement and complete Reset behaviour
  for Atlas and Preview graphs.
- Item-family Coverage across catalog, objects, lineage, access and operations.
- Policies & AI evidence for semantic models, Data Agents, configured sources,
  protection metadata and Fabric Policies context.
- Read-only Access What-if scenarios that remove recorded grant paths locally
  without changing Fabric permissions.
- Operational incidents, downstream impact context and explicit monitoring
  boundaries in Jobs & health.
- Optional local read-only Atlas MCP tools for catalog, lineage, access,
  incidents and snapshot comparison.
- Global workspace search across items, objects, people, jobs, configuration
  and notes, plus optional OneLake Catalog Preview discovery.

### Changed

- Upgraded the complete Rayfin package family from 1.34.0 to 1.36.2.
- Rebuilt Overview around the governance radar, workspace health and priority
  signals.
- Reorganized Governance Center into Posture, Findings, Changes, History,
  Coverage and Policies & AI.
- Reworked Map & lineage into exclusive Atlas and Preview sources with stable
  left-to-right layouts, Graph, Evidence, Changes and X-Ray views.
- Sorted Catalog groups and Asset Catalog items and objects alphabetically.
- Compacted operational incidents and monitoring sources while retaining
  keyboard access and full evidence.
- Kept synchronized catalog reads and team notes shared with the authenticated
  app audience while personal review state remains user-scoped.
- Updated README, architecture documentation and the Fabric Atlas whitepaper
  for the Rayfin-first 2.0 architecture.

### Fixed

- Restored schema-enabled Lakehouse inventory by routing SQL metadata through
  the Lakehouse SQL analytics endpoint ID.
- Added Mirrored Database business tables and columns through its SQL endpoint.
- Prevented cross-workspace drag operations from retaining pointer capture.
- Ensured Impact mode hides unrelated components and Reset clears focus,
  selection, drag state and Preview expansion.
- Kept Preview arrowheads visible outside node borders without hiding the line
  inside the card.
- Removed competing Atlas/Preview conflict presentation and the redundant
  Agreement column.
- Preserved valid per-item schema when another optional collector fails.
- Fixed Map test build regressions and retained strict TypeScript validation.
- Replaced exponential lineage cycle checks with bounded strongly connected
  component detection and fixed DAX references after astral Unicode text.
- Kept published snapshots visible when cancellation arrives after the manifest,
  surfaced hydration failures explicitly and prevented orphan cleanup starvation.
- Unified compatibility job collection and stopped Python enrichment cleanly
  when its execution deadline is exhausted.
- Escaped Markdown exports and selected code fences that cannot be closed by
  synchronized metadata or DAX expressions.
- Restored reduced-motion support, accessible saved-view and Catalog overlays,
  and dark-theme destructive text contrast.
- Made fresh-clone installation restore typed Functions dependencies and
  declared the MCP authentication packages used at runtime.
- Removed superseded collector shadows, definition benchmarks, inactive SQL
  payload code, the unused storage token and the unused Rayfin storage service.

## [1.12.4] - 2026-09-17

### Fixed

- Snapshot publication restores the eight-request fast path, then retries only
  failed mutations sequentially with their stable row IDs.
- The Rayfin request timeout returns to 30 seconds so stalled GraphQL calls do
  not hold cancellation for two minutes.
- Cancel immediately reports that synchronization is stopping, aborts retry
  delays and prevents new retries or progress updates after cancellation.

## [1.12.3] - 2026-09-17

### Fixed

- Transient Rayfin GraphQL internal errors and request timeouts are retried
  with bounded backoff during snapshot publication.
- Every snapshot row now receives a stable client-generated UUID before its
  first mutation. Atlas verifies that UUID before retrying, preventing
  duplicate rows when a timed-out request completed on the server.
- Final Workspace manifest creation uses the same idempotent mutation path.

## [1.12.2] - 2026-09-17

### Fixed

- Snapshot publication now limits Rayfin GraphQL writes to two concurrent
  mutations instead of eight, preventing Fabric Data API Builder saturation
  during large workspace synchronization.
- Rayfin data requests allow up to 120 seconds so valid long-running mutations
  are not abandoned by the previous 30-second client timeout.

## [1.12.1] - 2026-09-10

### Fixed

- External Fabric metadata is normalized to the Rayfin entity limits before
  snapshot writes, with explicit truncation markers for display values and
  stable shortened keys for long identifiers.
- Schema objects keep their original names after chunked persistence even when
  the storage key must be shortened.
- Live synchronization is reported as unconfigured when the tenant is missing,
  and the application shell disables Sync when required settings are invalid.
- Saved views cannot be created while their initial personal state is loading.
- Team-note documentation now matches the authenticated email and subject
  binding used by the application.

## [1.12.0] - 2026-09-05

### Added

- Durable synchronization attempts with correlation IDs, running/completed/failed states, duration and failure metadata.
- User-controlled synchronization cancellation, per-request browser deadlines and silent token renewal between resumable slices.
- Explicit demo mode, immutable synchronizer subject configuration and tri-state external-principal evidence.
- Node.js 24 runtime pins and grouped Dependabot updates for npm and UDF Python dependencies.

### Changed

- Fabric synchronization now uses a read-oriented token by default and acquires `Item.ReadWrite.All` separately only for optional item-definition discovery.
- Snapshot publication verifies every persisted child row through the production pagination path before publishing the workspace manifest.
- Team notes load independently from the shared catalog and retain their own loading, retry and error states.
- Upgraded MSAL Browser to 4.30.0 and the Rayfin package family to 1.34.0.

### Fixed

- Slow requests and deferred `Retry-After` responses now produce resumable continuations instead of invalid completed items.
- KQL schema discovery and Rayfin reads no longer silently truncate at fixed page or object limits; continuation cycles and response-size limits fail explicitly.
- Deterministic item metadata failures are isolated without hiding retryable timing failures.
- Scanner responses without user information no longer publish an authoritative empty access snapshot.
- Lakehouse detail fallback now tolerates expected permission/not-found responses without swallowing server or timing failures.
- Legacy workspace roles round-trip deterministically, and failed or abandoned snapshot rows are cleaned only after a grace period.

### Security

- UDF destinations are restricted to matching HTTPS Fabric User Data Function endpoints before delegated tokens are acquired, and redirects are rejected in both browser and UDF transports.
- Catalog publication policies use the authenticated immutable subject instead of a mutable email claim.
- Team-note author labels are derived from the authenticated email, and client-supplied UUIDs are validated.
- Removed public diagnostic metadata functions; only `ping`, `sync_all` and `sync_items` remain published.
- Production dependency audit is clean; known vulnerable transitive build dependencies are pinned where compatible.

## [1.11.5] - 2026-09-05

### Fixed

- Impact mode no longer changes the layout focus, reorders disconnected graph components or moves a selected middle item toward the top.
- The lineage viewport and every node coordinate remain unchanged when Impact mode is toggled; only path highlighting and non-impact opacity change.

## [1.11.4] - 2026-09-05

### Changed

- Impact mode now renders non-impacted items and links at very low opacity while preserving the complete graph and its positions.
- Object item grouping is shown in a dedicated, persistent bar with per-item counts and prominent global expand/collapse controls.
- Reduced item and object lineage arrowhead size without removing directional clarity.

### Fixed

- Lakehouse, Warehouse, SQL Database and Semantic Model object views now prioritize their local schema graph when they also participate in Ontology lineage.
- Ontology, Graph Model, Data Agent and KQL Database items continue to use their verified metadata-native object graph.

## [1.11.3] - 2026-09-05

### Added

- Object lineage groups connected objects by Fabric item, keeps the active item expanded and exposes Expand item groups / Collapse item groups controls.
- The complete lineage canvas can be panned by holding the left mouse button on its background and dragging.

### Changed

- Impact mode now preserves the complete graph, node positions and scroll context while changing only dependency highlighting.
- Replaced the README Governance Center, Access Review and impact-report screenshots.

### Fixed

- Selecting a collapsed connected-item group now switches the active item and rebuilds object lineage instead of retaining the previous Ontology graph.

## [1.11.2] - 2026-09-05

### Changed

- Replaced the README guided deployment, workspace overview, interactive lineage, object lineage and Asset Catalog screenshots with the current Fabric deployment.
- Added Expand all and Collapse all controls to the deep-lineage table inspector.

### Fixed

- Selecting an object node owned by another Fabric item now switches the active item, clears stale object filters and rebuilds object lineage for the new item.
- Item changes now reset stale object selection and drag state consistently across Map navigation paths.

## [1.11.1] - 2026-09-05

### Changed

- Initial deployment sync and later workspace refreshes now share the same five-phase progress display with the active stage and elapsed time.
- Workspace discovery no longer uses a product-level object-lineage relation count cap. Every verified relation returned by the collector is validated, mapped and persisted.
- The UDF execution budget is now 180 seconds, leaving a 20-second completion reserve below Fabric's documented 200-second function timeout.
- Deep discovery now runs as an authoritative base scan followed by resumable item batches grouped by Fabric type, with actual completed-item progress.

### Fixed

- Large valid object-lineage payloads no longer fail validation after crossing the parser's internal traversal budget.
- Synchronization no longer advances to an artificial 42% while the Fabric metadata request is still running.
- A deadline state returned outside the resumable slice protocol cannot publish a snapshot.
- Timed-out or oversized enrichment batches now continue automatically, split into smaller batches, or retry a single slow item in an isolated UDF slice.
- Deterministic single-item size failures and repeated no-progress slices now stop explicitly instead of leaving synchronization in an infinite retry loop.
- Active synchronization now warns before a browser refresh can discard the in-memory continuation queue.

## [1.11.0] - 2026-09-05

### Added

- Generic deep discovery for every KQL Database in the configured workspace, including tables, columns, stored functions and materialized views.
- Generic Fabric SQL Database discovery through workspace-resolved endpoints and constant read-only system-catalog queries.
- First-class Ontology, Graph Model, Data Agent, KQL Queryset and KQL Dashboard item types.
- Ontology entity, property, time-series property, relationship, binding and contextualization inventory.
- Graph Model node, edge, property and physical-source mapping inventory.
- Data Agent draft/published source inventory and selected table, column, measure, KQL, ontology and graph objects.
- Verified object lineage for physical source bindings, ontology relationships, Graph Model mappings and Data Agent selections.
- Object-level impact, filtering, search, deep links and historical comparison for the new metadata types.
- A cited Fabric metadata coverage review.

### Changed

- Asset Catalog now uses workload-specific object labels instead of presenting every object as a table or column.
- Map object mode uses verified metadata edges when available and retains the existing DAX graph as the Semantic Model fallback.
- Snapshot persistence stores safe item metadata and verified object edges in bounded hidden `ConfigEntry` chunks.
- Synchronization acquires separate optional Kusto and Azure SQL audience tokens for the same authenticated Fabric user.

### Security

- SQL discovery uses allowlisted `*.database.fabric.microsoft.com` endpoints, a constant `sys.*` query, read-only application intent and token-based authentication.
- KQL discovery runs only fixed read-only metadata commands against allowlisted Fabric Kusto endpoints.
- Definition sanitization removes Data Agent instructions and few-shots, KQL function bodies, SQL module definitions, graph filter literals and instances, and Ontology documents or resource links.
- Optional metadata failures remain visible as capability status and never replace the last validated snapshot with fabricated or partial success.

### Documentation

- Updated the README coverage matrix, installation permissions, architecture and data model for generic workspace discovery.

## [1.10.1] - 2026-09-05

### Changed

- Reduced item and object node widths and restored clear horizontal and vertical spacing in lineage views.
- Made the standard governance baseline explicit: 70% for each of the six pillars.

### Fixed

- Item type and health filters now replace an incompatible selection instead of retaining it outside the filtered type.
- Changing the object table filter now selects that table and clears the previous incompatible object selection.

## [1.10.0] - 2026-09-05

### Added

- A grouped Catalog table with sorting by item name, health, documented owner and last refresh, alongside the existing cards.
- Personal compact and comfortable display density, with browser-local settings separated by user and workspace.
- A resizable lineage inspector with keyboard controls and a remembered width.
- Evidence-bound access-review history. Changed permissions require a fresh decision, while earlier decisions remain visible.
- Shared workspace governance targets, with a default of 70% for each of the six posture pillars.
- Justified, expiring governance exceptions, separate from personal Radar acknowledgements and mutes.
- Full before/after schema and DAX details, with impact evaluated from the selected historical snapshot, including removed objects.

### Changed

- Reduced page-header space and standardized toolbar typography and density-aware rows.
- Improved lineage label readability and the visibility of inactive context without moving nodes when selection changes.
- Kept Radar compact when it has no new priority risk, preserving the first-snapshot baseline and the exact comparison link.
- Distinguished Owner permissions from documented item ownership.

### Fixed

- Overview health now excludes unknown statuses from its denominator and displays health coverage separately.
- Unavailable visibility and source metadata no longer appear as confirmed visibility or a recorded source.

### Security

- Added governance policy and exception entities with shared authenticated reads and writes restricted to the configured synchronization administrator.
- Added personal, append-only access-review events without deleting legacy review records or synchronized snapshots.

### Documentation

- Updated the README for the P1 features and browser-local display settings.
- Recorded all deferred P2 and P3 work in the v2 roadmap, including scheduled synchronization and the shared action plan.

## [1.9.2] - 2026-08-30

### Fixed

- Team notes now resolve a unique synchronized Fabric principal display name and preserve it through persistence and reload instead of reverting to the author's email address.
- Notes show the policy-bound authenticated email beside any distinct display label so readers can verify the author.
- The first-sync gate names the configured synchronization account when another user cannot start the refresh.

### Security

- Comment creation now binds both `authorEmail` to `claims.email` and `authorId` to `claims.sub`.
- Documentation explicitly states that every authenticated app user can read the complete synchronized governance graph and shared team notes.

### Documentation

- Documented the append-only note model and the user-scoped boundaries for saved views, access reviews and Radar acknowledgements.
- Documented the current bundle/code-splitting tradeoff without treating it as a correctness failure.
- Confirmed that `npm run typecheck` runs strict `tsc -b --force` with `noEmit`; TypeScript `noCheck` is not enabled.

## [1.9.1] - 2026-08-30

### Added

- A visible Governance Radar baseline immediately after the first validated snapshot.
- A clear-state link for non-risky workspace changes, bound to the exact latest adjacent snapshot pair.
- Synchronized Asset Catalog groups for schema-capable items even when Fabric exposes no objects yet.

### Changed

- Successful synchronization replaces current data and history atomically and remounts the active view against the new snapshot.
- Patch releases within the same major/minor snapshot contract reuse existing history instead of forcing another deployment sync.
- The deployment identity now carries an explicit `snapshot-v1` contract marker; existing legacy snapshots receive one guided synchronization without being deleted.
- Asset searches by item name or type retain all real child assets.

### Fixed

- Freshly persisted snapshots now retain their deployment identity in memory, preventing Radar from resetting to a baseline after every sync.
- New Fabric items, including Warehouses, become visible across the application immediately after synchronization.
- Radar's non-risky change action now opens the same adjacent snapshots used to calculate its count.

## [1.9.0] - 2026-08-30

### Added

- Governance Radar showing only new high/critical findings and risky changes since the latest adjacent snapshot.
- Personal Radar acknowledgement and mute state through the user-scoped `FindingAck` entity.
- Six reproducible posture pillars with targets, deltas, historical trends and actionable drill-downs.
- Departure/removal packs with ownership coverage, sole-owner risk, downstream blast radius, reassignment suggestions and three exports.
- Dependency-free DAX reference parsing and schema-object lineage for resolved measure-to-column and measure-to-measure dependencies.
- Explicit confidence labels for verified DAX dependencies and inferred unique source-table hops.

### Changed

- Initial synchronization replaces the topology illustration with an accessible progress donut driven by the real sync percentage.
- Impact reports switch to object granularity when DAX evidence resolves and keep unrelated item-level consumers out of object results.
- Asset Catalog shows **Depends on** and **Used by** relationships for synchronized schema objects.
- Overview includes posture-target attainment and per-pillar deltas.
- Governance Center adds Radar and Posture experiences while preserving summary-first lazy history.
- Radar uses a target-and-shield watermark to show exactly which monitored signals have no new high-priority regression.

### Fixed

- UUID-like capacity identifiers are no longer displayed in the sidebar or Overview workspace summary.
- The global Search empty-state copy uses a stable readable width instead of collapsing into one-word lines.
- Radar personalization failures no longer hide governance alerts.
- Failed canonical Radar snapshots expose an explicit retry instead of remaining in an indefinite loading state.
- Radar actions wait for personal acknowledgement hydration, preventing a stale load from replacing a newer choice.
- Departure packs display ownership metadata coverage in both the dialog and Markdown evidence.
- Quoted table arguments and table-qualified measures no longer stop or disappear from DAX parsing.
- Radar evidence actions consistently open the matching Change Center evidence.

### Security

- Finding acknowledgements are isolated by authenticated subject and use a SHA-256 composite record key.
- Acknowledge and Mute writes are serialized per finding to prevent out-of-order final state.
- Unknown sensitivity rank mappings deliberately produce no downgrade alert instead of a false positive.

## [1.8.0] - 2026-08-30

### Added

- Configurable trusted snapshot retention, defaulting to 12 and bounded between 2 and 50.
- Versioned governance summaries in Workspace manifests for fast trend and ledger loading.
- Lazy loading and caching of historical catalogs selected in Change Center.
- Browser-native render containment for large Access, Asset Catalog and Jobs collections.

### Changed

- Lineage traversal, impact reports, connected components and staged layout now share adjacency indexes instead of repeatedly scanning every edge.
- Map selection reuses the same lineage index and avoids rebuilding the default layout when the visible graph has not changed.
- Access Review uses one responsive selectable list instead of mounting separate desktop and mobile copies.
- Jobs history uses one responsive timeline: compact cards on mobile and a dense aligned grid on desktop.
- Active job filters are individually visible and removable.

### Security

- Only the configured synchronizer can delete synchronized snapshot entities.
- Retention runs only after the new Workspace manifest is published, scopes every read and deletion by workspace, snapshot and writer, and deletes each stale manifest last.
- Synchronizer rotation can explicitly trust former writer emails so their validated history remains readable and eligible for retention cleanup.
- Partial cleanup retries are idempotent; a cleanup failure never changes a successful synchronization into a failed one.

### Fixed

- Historical lazy loads are discarded when a newer synchronization generation starts.
- Retention and visible history use the same configured snapshot count.
- Access rows retain complete programmatic labels and listbox keyboard navigation.
- Job fields retain programmatic Status, Item, Job, Started, Duration and Detail labels at every breakpoint.

## [1.7.0] - 2026-08-30

### Added

- Shareable, namespaced URL state for Catalog, Asset Catalog, Governance Center, Access Review, Jobs, Workspace Hub and Map inspector tabs.
- Accessible textual relationship summaries and non-color direction patterns for item and object lineage.
- Visible context chips for focused job routes.

### Changed

- Command search builds its workspace index once per snapshot and debounces queries without exposing stale results.
- Access Review and Asset Catalog automatically open matching groups during active searches, then restore the previous collapsed state.
- Overview governance signals and item-type rows open their destination with actionable filters already applied.
- First-sync motion respects reduced-motion preferences and synchronization stages use live status announcements.

### Accessibility

- Command search, impact reports and mobile navigation now use managed modal focus, Escape handling, background inerting and focus restoration.
- Governance Center, Map inspector and Workspace Hub tabs support Arrow keys, Home and End with linked tab panels.
- The application shell adds a skip control, route-aware document titles, focus transfer and one main landmark per route.
- Mobile navigation closes safely when the layout crosses into the desktop breakpoint.

### Fixed

- Active navigation no longer creates duplicate browser-history entries.
- Catalog item routes keep focus inside the open detail drawer.
- Access Review URLs now track the visible review row and clear stale row focus when the detail closes.
- Asset filter kind and selected object kind are serialized independently.
- Change Center URLs preserve both compared snapshot IDs.

## [1.6.1] - 2026-08-30

### Added

- Official ID-based lineage for upstream Dataflows, Datamarts and Semantic Models, including same-type dependency chains.
- Workspace-boundary validation for scanner lineage references.

### Changed

- Snapshot rows are written in bounded batches of eight requests while entity groups, the sync audit and the workspace manifest remain ordered.

### Fixed

- Datamarts are now a first-class catalog type with the correct lineage stage.
- Authoritative scanner relationships preserve their source-to-consumer direction even when valid dependencies cross the visual stage order.
- Malformed lineage collections or workspace identifiers fail closed instead of publishing partial authoritative lineage.

## [1.6.0] - 2026-08-30

### Added

- Versioned synchronization contract with required and optional section status plus metadata capability evidence.
- Persisted ownership, configuration, modification, endorsement, sensitivity-label and tag provenance.
- Explicit `N/A` states when Fabric did not collect a metadata family, rather than reporting a false zero or gap.

### Changed

- The User Data Function now runs inside a shared 92-second deadline, retries throttled and transient requests within that budget, and rejects payloads above 25 MiB.
- Client response reading is streamed and bounded before JSON parsing; empty workspaces remain valid when every required section completes.
- Principal identities use Fabric IDs when supplied and correlate legacy name or email references without creating false access-history churn.
- Ownership is derived only from documented type-specific fields: `configuredBy` for Semantic Models, Dataflows and Datamarts, and `createdBy` for Reports.
- Optional job, item-detail, Lakehouse-table and report-page failures no longer invalidate otherwise authoritative metadata.

### Security

- Snapshot reads and creates are constrained to the configured synchronization account through server-side filters and Rayfin create policies.
- Scanner output is allowlisted to governance metadata. Business rows, datasource details, connection data and Power Query or source expressions are not serialized or persisted.
- UDF dependencies are pinned and production builds now run the complete TypeScript project check.

## [1.5.1] - 2026-08-30

### Changed

- Light mode is now the default so Fabric Atlas fits naturally inside the Fabric portal.
- Semantic colors align with Fabric UX and Fluent 2 neutral, brand, status and focus tokens.
- The application shell uses a lighter Fabric-style sidebar, subtle selected navigation rail and compact command header.
- Cards, dialogs, filters, inspectors and first-sync surfaces use Fluent spacing, radii and elevation.
- Atlas keeps its product identity through a restrained purple-to-teal spectrum on the logo and lineage.
- Dark mode remains available with corrected text and status contrast.

## [1.5.0] - 2026-08-29

### Added

- Governance Center with grouped Findings, Change Center, History and Coverage views.
- Validated snapshot history with configurable comparisons across items, schema, access, sensitivity, lineage and jobs.
- Governance findings for explicit access, metadata, operational and lineage evidence.
- Access Review matrix with additive permission calculation, persisted review decisions, notes and CSV export.
- Global `Ctrl+K` search across items, schema objects, principals, jobs, configuration and team notes.
- Exportable impact reports for Fabric items, tables, columns and measures.
- User-scoped saved views for Governance Center, Access Review and Jobs filters.
- Metadata coverage diagnostics and historical trend charts.

### Changed

- Governance capabilities are grouped under one Governance Center instead of adding separate navigation entries.
- Access now uses one shared effective-permission engine across the review screen, Asset Catalog and lineage inspector.
- Sensitivity details are available inside Governance Center coverage.
- Catalog, Asset Catalog, Jobs, Workspace Hub and comments accept targeted navigation from global search.

## [1.4.0] - 2026-08-29

### Added

- Immutable workspace snapshots with manifest validation and fallback to the last complete index.
- Multi-selection and group movement in item and object lineage.
- Expanded object metadata for Lakehouse, Warehouse, SQL Database, Semantic Model and Report items.
- Focused regression tests for snapshot integrity, account selection and UDF schema derivation.

### Changed

- Synchronization now rejects incomplete Fabric responses before persistence.
- Lineage Reset restores positions, zoom, selection and scroll; lifecycle spacing is wider.
- Governance Overview is reduced to one hero and three operational sections.
- README and `/docs` now describe snapshot behavior, object coverage and contribution paths.
- Security handling was hardened following an OWASP Top 10:2025 and ASVS 5.0 review.

## [1.3.1] - 2026-08-29

### Changed

- Object lineage nodes are now draggable.
- Object selection highlights upstream and downstream nodes without moving the layout.
- Connected object edges use the same animated violet/teal treatment as item lineage.
- Object mode now dims unrelated objects and exposes relationship names through native tooltips.

## [1.3.0] - 2026-08-29

### Added

- Workspace Hub combining configuration and persistent team notes.
- MIT license and repository-specific contribution and security guidance.

### Changed

- Impact mode now starts disabled so the complete workspace is visible by default.
- Lineage relationship names moved to native SVG tooltips, leaving animated edges unobstructed.
- Deployment sync content aligns at the bottom of both hero columns and no longer displays the workspace ID.
- About now focuses only on the open-source project, clone command and essential build context.
- README rebuilt as an open-source project landing page.

### Removed

- Separate Config and Comments navigation entries.
- Unused semantic-model starter hook, Fabric client, DataTable helpers, preview screen and related tests/assets.
- Unused Fabric visual, DataGrid and app-data runtime dependencies.
- Unused `components.json` and empty `fabric.yaml`.

## [1.2.0] - 2026-08-29

### Changed

- Redesigned Catalog and Asset Catalog with clearer command headers, grouped navigation, denser cards and structured inspectors.
- Redesigned Access and Sensitivity as higher-signal governance and risk workspaces.
- Redesigned Jobs, Config and Comments for faster operational scanning and better empty states.
- Simplified About into an open-source project page with clone, source, release and license context.
- Grouped the sidebar navigation into Explore, Govern, Operate and System sections.
- Added a shared content-width frame and strengthened shared cards, chips and section labels.

## [1.1.2] - 2026-08-29

### Changed

- Rebuilt the first-sync experience as a responsive full-width hero with animated lineage, live workspace metrics and a stronger synchronization panel.
- Enhanced Governance Overview with animated depth and a circular health pulse.
- Replaced conflicting named `max-w-*` utilities with dedicated layout classes.
- Added a Rayfin workspace-name variable and robust fallbacks so deployment screens never show `undefined`.

## [1.1.1] - 2026-08-29

### Changed

- Every newly deployed build now opens on the synchronization screen once, even when an older catalog already exists.
- Lineage selection no longer recalculates the focused layout or moves the selected node.
- Added an explicit **Focus selection** action for intentionally rebuilding the visible path.

## [1.1.0] - 2026-08-29

### Added

- First-sync command screen with real synchronization stages and progress.
- Synchronization progress and status in the persistent application header.
- Connected-component grouping for large lineage maps.

### Changed

- Dark theme is now the default; a light preference is stored when selected.
- Scanner lineage is normalized into source-to-consumer direction.
- Impact mode shows only the selected dependency path instead of dimming the entire workspace.
- The lifecycle layout now separates orchestration, transformation, storage, serving and consumption.
- Catalog, Asset Catalog, Config and Sensitivity groups start collapsed.
- Governance Overview uses a stronger workspace banner and clearer operational hierarchy.

## [1.0.0] - 2026-08-29

### Added

- Transitive upstream and downstream impact analysis in Map & lineage.
- Directional arrows and relationship labels for active lineage paths.
- Staged `Ingest & transform → Store → Model → Consume` layout.
- Minimap, zoom, fit, type, health and search controls.
- Item and object lineage modes for tables, columns, measures and consumers.
- Inspector tabs for summary, schema, effective access and run history.
- Deep-linkable lineage item, mode, filters and selected table.
- About page with version, build, repository, workspace and release information.

### Changed

- Polished the existing Fabric Atlas shell without replacing its navigation model.
- Improved responsive layouts across catalog, access, jobs, configuration and sensitivity views.
- Centralized lineage, object and status colors in the shared theme.
- Improved keyboard focus, semantic control states, scrollbars and reduced-motion behavior.

[Unreleased]: https://github.com/fredgis/FabricAtlas/compare/v3.0.14...HEAD
[3.0.14]: https://github.com/fredgis/FabricAtlas/releases/tag/v3.0.14
[3.0.13]: https://github.com/fredgis/FabricAtlas/releases/tag/v3.0.13
[3.0.12]: https://github.com/fredgis/FabricAtlas/releases/tag/v3.0.12
[3.0.11]: https://github.com/fredgis/FabricAtlas/releases/tag/v3.0.11
[3.0.10]: https://github.com/fredgis/FabricAtlas/releases/tag/v3.0.10
[3.0.9]: https://github.com/fredgis/FabricAtlas/releases/tag/v3.0.9
[3.0.8]: https://github.com/fredgis/FabricAtlas/releases/tag/v3.0.8
[3.0.7]: https://github.com/fredgis/FabricAtlas/releases/tag/v3.0.7
[3.0.6]: https://github.com/fredgis/FabricAtlas/releases/tag/v3.0.6
[3.0.5]: https://github.com/fredgis/FabricAtlas/releases/tag/v3.0.5
[3.0.4]: https://github.com/fredgis/FabricAtlas/releases/tag/v3.0.4
[3.0.3]: https://github.com/fredgis/FabricAtlas/releases/tag/v3.0.3
[3.0.2]: https://github.com/fredgis/FabricAtlas/releases/tag/v3.0.2
[3.0.1]: https://github.com/fredgis/FabricAtlas/releases/tag/v3.0.1
[3.0.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v3.0.0
[2.9.2]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.9.2
[2.9.1]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.9.1
[2.9.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.9.0
[2.8.2]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.8.2
[2.8.1]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.8.1
[2.8.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.8.0
[2.7.12]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.7.12
[2.7.11]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.7.11
[2.7.10]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.7.10
[2.7.9]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.7.9
[2.7.8]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.7.8
[2.7.7]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.7.7
[2.7.6]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.7.6
[2.7.5]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.7.5
[2.7.4]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.7.4
[2.7.3]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.7.3
[2.7.2]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.7.2
[2.7.1]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.7.1
[2.7.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.7.0
[2.6.4]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.6.4
[2.6.3]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.6.3
[2.6.2]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.6.2
[2.6.1]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.6.1
[2.6.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.6.0
[2.2.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.2.0
[2.1.3]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.1.3
[2.1.2]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.1.2
[2.1.1]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.1.1
[2.1.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.1.0
[2.0.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v2.0.0
[1.12.4]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.12.4
[1.12.3]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.12.3
[1.12.2]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.12.2
[1.12.1]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.12.1
[1.12.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.12.0
[1.11.5]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.11.5
[1.11.4]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.11.4
[1.11.3]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.11.3
[1.11.2]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.11.2
[1.11.1]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.11.1
[1.11.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.11.0
[1.10.1]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.10.1
[1.10.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.10.0
[1.9.2]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.9.2
[1.9.1]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.9.1
[1.9.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.9.0
[1.8.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.8.0
[1.7.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.7.0
[1.6.1]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.6.1
[1.6.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.6.0
[1.5.1]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.5.1
[1.5.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.5.0
[1.4.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.4.0
[1.3.1]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.3.1
[1.3.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.3.0
[1.2.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.2.0
[1.1.2]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.1.2
[1.1.1]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.1.1
[1.1.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.1.0
[1.0.0]: https://github.com/fredgis/FabricAtlas/releases/tag/v1.0.0
