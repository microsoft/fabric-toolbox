<div align="center">

<img src="docs/assets/fabric-atlas-hero-v5.svg" alt="Fabric Atlas, open-source workspace intelligence for Microsoft Fabric" width="100%">

Fabric Atlas gives a team one readable map of its selected Fabric workspaces. It brings
together lineage, item metadata, access, sensitivity, connections and run history, then keeps
the last validated snapshot in Fabric so everyone sees the same state.

[![Release](https://img.shields.io/github/v/release/fredgis/FabricAtlas?display_name=tag&style=flat-square)](https://github.com/fredgis/FabricAtlas/releases/latest)
[![Changelog](https://img.shields.io/badge/Changelog-087B69?style=flat-square)](CHANGELOG.md)
[![License](https://img.shields.io/github/license/fredgis/FabricAtlas?style=flat-square)](LICENSE)
[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Rayfin](https://img.shields.io/badge/Rayfin-Data_App-1677C8?style=flat-square)](https://github.com/microsoft/rayfin)
[![Microsoft Fabric](https://img.shields.io/badge/Microsoft-Fabric-742774?style=flat-square)](https://www.microsoft.com/microsoft-fabric)

[Install](docs/installation.md) ·
[Architecture](docs/architecture.md) ·
[Whitepaper](https://github.com/fredgis/FabricAtlas/blob/3af497e/docs/fabric-atlas-whitepaper.pdf) ·
[Technical presentation](https://github.com/fredgis/FabricAtlas/blob/3af497e/prez/Fabric-Atlas-Dev-Architecture.pdf) ·
[Features](#feature-reference) ·
[Roadmap](#current-limits-and-roadmap) ·
[Changelog](CHANGELOG.md) ·
[Contribute](https://github.com/fredgis/FabricAtlas/blob/3af497e/.github/CONTRIBUTING.md)

</div>

This Fabric Toolbox copy tracks
[`fredgis/FabricAtlas@3af497e`](https://github.com/fredgis/FabricAtlas/commit/3af497e) (release v3.0.14).

## Fabric Atlas demo

https://github.com/user-attachments/assets/5d2aa878-53ba-46bb-a618-7a35ea473fbf

## What it does

Fabric workspaces spread operational metadata across many portal pages and APIs.
Fabric Atlas collects that metadata without copying business data.

- Select and synchronize multiple workspaces without mixing their snapshots.
- Browse Fabric items and inspect SQL, KQL, semantic, ontology, graph, Data
  Agent and direct notebook object references in one catalog.
- Search items, objects, principals, jobs, configuration and notes with
  `Ctrl+K`.
- Trace trusted item and object lineage, raw Item Relations Preview evidence
  and DAX dependencies through Semantic X-Ray.
- Compare validated snapshots, review changes and export impact evidence. The
  Sync Brief summarizes the latest sync, exports it as Markdown and can be sent
  to a Teams channel.
- Review effective recorded access, run local What-if scenarios and generate
  departure packs that separate ownership, privileged access, identity
  references and unknown evidence, and check the person against the owners of
  every Fabric connection.
- Track findings, item-family Coverage, Policies & AI and six governance
  posture pillars, including sensitivity downgrades along lineage, dormant
  producers, Dataflow Gen1 to upgrade and Fabric app default identities.
- Act on findings: open the item in Fabric, filter to items you own, see the
  OneLake catalog pillar (Health, Protect, Trust), export the queue as JSON,
  download a Teams Adaptive Card or send the Sync Brief to Teams.
- Scope governance by Fabric domain, review per-domain posture, and see why a
  finding was raised with a deterministic priority score.
- Follow posture, findings, items, access, lineage and jobs across every
  synchronized workspace in Atlas Insights, filtered by domain or workspace.
- List items worth a retirement review in the Retirement radar, with the
  evidence behind each signal and a personal review state.
- Review Fabric policy set rules (Preview), Data Agent telemetry switches,
  tenant settings drift, OneLake data access roles, public network access and
  external shares.
- Inventory every Fabric connection of the tenant: owners, authentication,
  credential recency, the synchronized items that use each one, and a draft
  data connection policy to test before you enforce it.
- Optionally post new critical findings to Teams and request AI description
  suggestions (both disabled until configured).
- Inspect job failures, inferred downstream impact and portal-only monitoring
  boundaries.
- Keep configuration and append-only team notes beside the active workspace.
- Publish each workspace snapshot only after persistence and read-back
  validation succeed.

## Whitepaper

The [Fabric Atlas whitepaper](https://github.com/fredgis/FabricAtlas/blob/3af497e/docs/fabric-atlas-whitepaper.pdf) explains how
the product collects and validates metadata, publishes immutable snapshots,
traces item and DAX dependencies, reviews effective access, and builds
principal-centred departure packs. It also covers governance, operations,
security boundaries, deployment and known API limits.

The screenshots use FGI-MAIN as one example deployment. Its counts and findings
are not product defaults or a reference architecture.

<a href="https://github.com/fredgis/FabricAtlas/blob/3af497e/docs/fabric-atlas-whitepaper.pdf">
  <img src="https://raw.githubusercontent.com/fredgis/FabricAtlas/3af497e/docs/assets/fabric-atlas-whitepaper-hero.png" alt="Fabric Atlas whitepaper preview with the cover, Lineage Evidence, X-Ray, coverage and multi-workspace pages" width="100%">
</a>

[Read the PDF](https://github.com/fredgis/FabricAtlas/blob/3af497e/docs/fabric-atlas-whitepaper.pdf) ·
[Read the Markdown version](https://github.com/fredgis/FabricAtlas/blob/3af497e/docs/fabric-atlas-whitepaper.md)

## Quickstart

### Local preview

Clone directly, or scaffold a reusable copy with
`npx rayfin init my-atlas -t https://github.com/fredgis/FabricAtlas`.

```powershell
git clone https://github.com/fredgis/FabricAtlas.git
Set-Location FabricAtlas
$env:VITE_RAYFIN_ATLAS_DEMO_MODE = "true"
npm ci
npm run dev
```

The local app uses the included AlpineRent preview estate.

### Deploy to Fabric

```powershell
npx rayfin login --tenant <tenant-id> --select
$env:RAYFIN_PUBLIC_ATLAS_SYNC_ADMIN_EMAIL = "<authorized-sync-user>"
$env:RAYFIN_PUBLIC_ATLAS_SYNC_ADMIN_SUBJECT = "<authorized-sync-subject>"
npx rayfin up --tenant <tenant-id> --workspace-id <workspace-id> --item-name fabric-atlas --yes
```

`rayfin up` applies the MSSQL schema, static app, runtime settings and typed
Functions. Publish the compatibility UDF in
[`fabric/udf/atlas_sync_functions/`](fabric/udf/atlas_sync_functions/) by
round-tripping its complete Fabric definition, then add these public values to
the git-ignored `rayfin/.env` file:

```dotenv
RAYFIN_PUBLIC_ATLAS_SPA_CLIENT_ID=<entra-client-id>
RAYFIN_PUBLIC_ATLAS_UDF_URL=https://<host>/functions/sync_all/invoke
RAYFIN_PUBLIC_ATLAS_WORKSPACE_NAME=<workspace-display-name>
RAYFIN_PUBLIC_ATLAS_SYNC_ADMIN_EMAIL=<authorized-sync-user>
RAYFIN_PUBLIC_ATLAS_SYNC_ADMIN_SUBJECT=<authorized-sync-subject>
RAYFIN_PUBLIC_ATLAS_SNAPSHOT_RETENTION_COUNT=12
# Optional collector rollback during incident recovery:
VITE_ATLAS_COLLECTOR_ROLLBACK=false
# Optional during synchronizer rotation:
RAYFIN_PUBLIC_ATLAS_PREVIOUS_SYNC_WRITERS=<former-user@example.com>
RAYFIN_PUBLIC_ATLAS_SENSITIVITY_RANKS='{"<label-id>":3,"<lower-label-id>":1}'
```

Keep the configured synchronizer available in the CLI process environment when
running `npx rayfin up`: its immutable Rayfin subject is needed to compile the
database policies, while the email remains the visible contact and historical
snapshot identifier. A new deployment opens on the guided synchronization
screen. After the first snapshot, the synchronizer can add other workspaces in
Workspace Hub and refresh each workspace independently.

The complete Entra, UDF and deployment steps are in
[docs/installation.md](docs/installation.md).

## Feature reference

Each block below is collapsed; open the one you need.

<details>
<summary><strong>Capabilities</strong></summary>

| Area | Included in Fabric Atlas 3.0 |
|---|---|
| Workspaces and sync | Shared workspace scope, independent validated snapshots, persisted per-workspace run status, active-workspace switching, staged progress and last-known-good fallback |
| Atlas Insights (3.0.9) | Charts-only dashboard in the left menu, filtered by domain and workspace and aggregated over every workspace in scope: posture, findings, items, job success and label coverage tiles, snapshot trend with a dashed linear projection, posture by pillar, findings and label coverage by workspace, domain × pillar heatmap, items by type, access by level, lineage health, retirement signals, job-run calendar, items per owner and connections by connector. Empty or unknown evidence is drawn as a ghost or hatched chart with a short note, never as zero or healthy |
| Catalog and search | Item Catalog with facets and tag scope, Collection status with the reason for each missing section (for example schema-enabled Lakehouses, whose tables come only from the SQL analytics endpoint), alphabetized Asset Catalog, `Ctrl+K` search with description snippets, Request access link, Markdown identity sheet export per item, SQL/KQL/semantic/Ontology 2.0/graph/Data Agent inventory |
| Lineage and impact | Trusted Atlas graph, connected type-filter context, stable Impact mode, Item Relations Preview, Evidence, Changes, X-Ray, notebook and semantic object lineage, Eventstream source and destination lineage, exportable impact reports, and [external lineage](docs/external-lineage.md): OpenLineage import, link to Fabric items and NDJSON export |
| Governance | Findings with Fix in Fabric links, Why panel and priority score, sensitivity downgrade along lineage, dormant producers, Retirement radar (3.0.5), Dataflow Gen1 to upgrade, Fabric app default identity, My items, OneLake catalog pillars (Health, Protect, Trust), JSON and snapshot export, Teams Adaptive Card and optional webhook, Fabric domain names, filter and per-domain posture, tenant settings drift, a closed six-pillar Governance Radar, snapshot comparison, history, item-family Coverage, posture targets, Policies & AI with policy set rules (Preview) and Data Agent telemetry switches, Sync Brief to Teams and optional AI description suggestions |
| Access | Effective recorded access, principal type and role filters, OneLake data access roles (RLS/CLS), sensitive external shares, personal decisions, What-if simulation and evidence-based departure packs, including the Fabric connections the principal owns and the apps that run under their identity |
| Connections | Tenant connection inventory from the Fabric admin connections API (Preview), owners and pending owners, authentication and single sign-on, credential recency, items that use each connection across synchronized workspaces, ownership and gateway encryption findings, draft data connection policy simulation, changes between inventories and CSV export |
| Operations | Job history, observed incidents, inferred downstream impact, Full or Incremental sync (one shared choice; a notice explains when a full scan is required because this browser holds no previous full snapshot or the 60-day full rescan is due), rescanned/reused counts and real run duration, Open in Fabric cards for Govern and Admin monitoring, configuration and team notes |
| Security | Fabric brokered authentication, synchronizer-only publication, metadata-only storage, user-scoped personal state and a production hardening checklist with the Atlas origin inventory |
| AI assistant | Atlas Scout chat over a published Fabric Data Agent: full page and floating bubble, governance skills, rendered findings, SQL and raw results, lineage graphs, live progress and Stop |
| Extensibility | Typed Rayfin Functions, minimal Python compatibility and an optional read-only local Atlas MCP with 12 tools, including `atlas_get_departure_pack` |

Detailed feature and coverage notes are in the
[whitepaper](https://github.com/fredgis/FabricAtlas/blob/3af497e/docs/fabric-atlas-whitepaper.pdf),
[architecture](docs/architecture.md) and
[item-family coverage](docs/item-families.md).

</details>

<details>
<summary><strong>Status legend</strong></summary>

Atlas uses separate badge vocabularies for metadata coverage and access
evidence. A recorded grant does not prove unrestricted data access, and a
missing signal is never converted into a healthy result.

#### Item-family coverage

| Status | Meaning |
|---|---|
| <img src="docs/assets/status-colors/healthy.svg" width="16" alt=""> **Collected** | Atlas published the dimension in the validated snapshot. |
| <img src="docs/assets/status-colors/warning.svg" width="16" alt=""> **Partial** | Atlas published usable evidence, but the dimension is incomplete for this item family. |
| <img src="docs/assets/status-colors/purple.svg" width="16" alt=""> **Adapter only** | A verified read-only adapter exists, but its evidence is not part of the published snapshot. |
| <img src="docs/assets/status-colors/warning.svg" width="16" alt=""> **Deferred** | A documented contract exists, but Atlas does not project it into the snapshot yet. |
| <img src="docs/assets/status-colors/neutral.svg" width="16" alt=""> **Unsupported** | No verified public API or contract is available for this dimension. |
| <img src="docs/assets/status-colors/neutral.svg" width="16" alt=""> **Excluded by design** | The content is intentionally outside the Atlas metadata boundary, such as notebook source code and cells. |
| <img src="docs/assets/status-colors/empty.svg" width="16" alt=""> **N/A** | The dimension does not apply to this item family. It is not counted as zero or treated as a gap. |

#### Access evidence

These badges describe the evidence Atlas collected for a principal-item pair.
They are not an allow or deny decision.

| Status | Meaning |
|---|---|
| <img src="docs/assets/status-colors/healthy.svg" width="16" alt=""> **Granted** | Atlas recorded a grant and completed the relevant grant collection. This does not prove unrestricted data access. |
| <img src="docs/assets/status-colors/warning.svg" width="16" alt=""> **Partial** | Atlas recorded a grant, but restrictions, group membership or another evidence layer remain incomplete or unevaluated. |
| <img src="docs/assets/status-colors/neutral.svg" width="16" alt=""> **Unknown** | Atlas did not collect the evidence, or Fabric exposes no verified public API for it. Unknown is not a negative result. |
| <img src="docs/assets/status-colors/danger.svg" width="16" alt=""> **Denied** | Fabric denied Atlas permission to read the evidence. It does not mean the reviewed principal was denied access. |

#### Access origin

| Origin | Meaning |
|---|---|
| <img src="docs/assets/status-colors/neutral.svg" width="16" alt=""> **Inherited** | The recorded access comes from the workspace scope only. |
| <img src="docs/assets/status-colors/purple.svg" width="16" alt=""> **Direct** | The recorded access comes from an item-scoped grant only. |
| <img src="docs/assets/status-colors/teal.svg" width="16" alt=""> **Mixed** | Workspace and item grant paths both exist for the same principal-item pair. |

#### Recorded access level

| Level | Meaning |
|---|---|
| <img src="docs/assets/status-colors/warning.svg" width="16" alt=""> **Owner permission** | Owner is the strongest recorded grant that remains. |
| <img src="docs/assets/status-colors/healthy.svg" width="16" alt=""> **Edit** | Edit is the strongest recorded grant that remains. |
| <img src="docs/assets/status-colors/teal.svg" width="16" alt=""> **View** | View is the strongest recorded grant that remains. |
| <img src="docs/assets/status-colors/neutral.svg" width="16" alt=""> **No positive recorded grant** | No positive grant remains in the collected paths. This still does not prove that actual access has been removed. |

The read-only What-if simulator removes selected recorded paths in the browser
and recalculates the strongest remaining level. It never changes Fabric
permissions and does not evaluate group membership, RLS, OLS, OneLake
security, Purview DLP or actual data access.

</details>

<details>
<summary><strong>Product screenshots</strong></summary>

Most screens come from Fabric Atlas 2.x and a live FGI-MAIN metadata
snapshot. Atlas Insights comes from 3.0.12 with the four FGI workspaces, and
Connections shows the built-in preview sample data. Counts change when a
workspace is synchronized again.

#### Workspace overview

The overview uses the Governance Radar as its visual anchor, with current
health, priority signals, freshness and inventory reach beside it. All six
pillars stay connected. An unavailable score remains labelled `N/A` and is
anchored at zero instead of breaking the polygon.

![Fabric Atlas workspace overview](docs/screenshots/workspace-overview-v2.png)

#### Catalog

The Catalog keeps every Fabric item visible, grouped by type and available as
cards or a sortable table. Search, ownership, health and tags narrow the view.

![Fabric Atlas item catalog](docs/screenshots/catalog-v2.png)

#### Asset Catalog

Items and their tables, views, columns, measures and metadata objects are sorted
alphabetically. Selecting an asset exposes its source, model context and
additive effective access.

![Fabric Atlas Asset Catalog](docs/screenshots/asset-catalog-v2.png)

#### Interactive lineage

The Atlas graph follows verified snapshot relationships from orchestration to
consumption. Item-type filters keep the matching items and their connected
lineage context. Impact mode removes unrelated components without moving the
selected node or changing the graph viewport, while the inspector keeps
upstream, downstream, schema, access and run evidence in view.

![Fabric Atlas item lineage](docs/screenshots/interactive-lineage-v2.png)

#### Item Relations Preview

Preview replaces the Atlas graph while enabled. It labels each line with the
raw API `relationType`, reports cross-workspace evidence and remains clearly
marked as Beta rather than authoritative lineage.

![Fabric Atlas Item Relations Preview](docs/screenshots/item-relations-preview-v2.png)

#### External lineage (OpenLineage)

Import OpenLineage files (NDJSON or JSON) produced by sources outside Fabric,
such as databases, ETL tools and streams, from **External lineage**. Give each
import a name. Datasets whose namespace and name exactly match a Fabric item
are linked automatically. You can link the other datasets manually to any
catalog item.

On **Map & lineage**, the **External lineage** toggle adds a dashed *External*
lane with the imported jobs and datasets and link points on Fabric items.
**Impact** follows the lineage across these link points: the inspector and the
impact report list the external upstream and downstream datasets and the jobs
between them.

Fabric Atlas can also export a workspace's lineage as OpenLineage static
`JobEvent` / `DatasetEvent` records. These records carry the custom
`fabricAtlas_item` facet
([schema](docs/openlineage/FabricAtlasItemFacet.json)). Sample files are in
[`samples/openlineage`](samples/openlineage). For more detail, see
[docs/external-lineage.md](docs/external-lineage.md).

![Fabric Atlas Map with the External lineage lane](docs/screenshots/external-lineage-map-v2.png)

#### Object lineage

Semantic Model Object Lineage starts with the complete table inventory and no
implicit field focus. Up to eight stable table blocks can be opened at once,
with whole-model search keeping every synchronized measure and column
discoverable. Focused objects show verified DAX inputs and consumers, while
name-matched sources remain explicitly inferred. X-Ray, Asset Catalog and
global search link to the same table-qualified object. Reset keeps the active
model and clears only the object view. Other Fabric item types keep their
verified object graph and connected-item grouping.

Notebook Object Lineage shows direct literal table references found in the
notebook definition, including read and write direction. The collector parses
the definition in memory and publishes only bounded object names, operations
and source item IDs. It never stores notebook cells, source code, SQL text,
credentials or dynamically constructed references. When no direct object name
can be resolved, Object Lineage shows the notebook's verified item-level
upstream and downstream dependencies instead of an empty graph.

![Fabric Atlas object lineage](docs/screenshots/object-lineage-v2.png)

#### Atlas Insights

**Explore > Atlas Insights** (since 3.0.9) is a dashboard made only of
charts. It reads the validated snapshots that Atlas already stores, so it
needs no extra collection, no Power BI report and nothing deployed outside the
app.

![Atlas Insights across the four synchronized FGI workspaces](docs/screenshots/atlas-insights-v3.png)

The **Domain** and **Workspace** filters start on *All*, and every chart
follows them. Tiles, posture by pillar, findings and labels by workspace and
the domain heatmap use each workspace's governance summary. The detail charts
(items by type, access, lineage, retirement signals, job runs, owners and the
snapshot trend) add up the full snapshots of the workspaces in scope. Atlas
reads each snapshot on demand and keeps it until that workspace synchronizes
again. A workspace without a snapshot is counted in the card subtitle, for
example *2 of 3 workspaces with a snapshot*.

The capture shows FGI-MAIN, FGI, FGI-ORACLE and MSFlix together: 200 items,
805 open findings, a 79% job success rate over 104 runs, and 0% sensitivity
coverage because none of the 181 items that can carry a label has one yet.

- Tiles: governance posture (average of the OneLake Health, Protect and Trust
  pillars), open findings, Fabric items, job success rate and sensitivity
  label coverage, with rings or sparklines.
- Charts: snapshot trend over the last 3, 6 or 12 months, posture by pillar
  against a target of 70, findings and label coverage by workspace, a
  domain × pillar heatmap, items by type, access by level, lineage health, a
  retirement signal radar, a job-run calendar, items per owner and
  connections by connector.
- Across several workspaces the trend is a sum: at each date, every workspace
  counts with its latest snapshot. From three snapshots, a dashed
  **Projection** extends the lines. It is a linear extrapolation and the
  legend says so.
- A card without data shows a ghost of its chart and the reason (for example
  *Needs at least two validated snapshots*). Unknown evidence is hatched; it
  is never drawn as zero or healthy.
- Each card opens the matching Atlas view, downloads its chart as PNG and has
  a *View data* table. Every chart has a text alternative.

#### Governance Center

Governance Radar, findings, snapshot changes, history, coverage, posture and
Policies & AI evidence are grouped into one governance workspace.

Since 2.2 (extended in 2.6), the action queue aligns with the OneLake catalog
governance view:

- **Fix in Fabric** opens the affected item, or its workspace when the item
  type has no direct portal route.
- **My items** keeps findings whose recorded owner email matches the signed-in
  account. It is disabled when the account email is unavailable.
- Each rule group shows its OneLake catalog pillar: **Health**, **Protect** or
  **Trust**.
- **Export JSON** downloads the filtered queue for ticketing tools.
- **Teams card** downloads an Adaptive Card 1.5 with the posture and the five
  most severe findings. Since 2.6, an optional `ATLAS_TEAMS_WEBHOOK_URL`
  secret posts new critical findings automatically after a sync; since 3.0,
  **Send to Teams** on the *Changes* tab posts the Sync Brief to the same
  channel. Without the secret, both report that the webhook is not configured.
- **Why** explains each finding with its evidence and a deterministic
  priority score; **Export snapshot** downloads the validated snapshot.

The complete rule set evaluated on every validated snapshot:

| Rule | Severity | Trigger |
|---|---|---|
| `broken-lineage` | Critical | Lineage edge marked broken or pointing to an unresolved item |
| `failing-item` / `stale-item` | Critical / Medium | Item explicitly reported as failing or stale |
| `failed-job` | High | Failed run in the recorded job history |
| `external-access` | High | Guest or external principal with recorded effective access. Restriction evidence is not evaluated |
| `broad-access` | High | Access through an organization link or broad grant |
| `service-principal-access` | Medium | Service principal with recorded effective access |
| `item-only-access` | Low | Principal with access only through item-level grants |
| `excess-workspace-admins` | Medium | More than two principals with explicit workspace Admin roles or grants |
| `missing-owner` | Medium | Item without an owner while owner metadata exists elsewhere in the snapshot |
| `missing-sensitivity` | Low | Item without a sensitivity label while label metadata exists elsewhere in the snapshot |
| `domain-default-label-below` | High | Item labeled below its domain's default sensitivity label |
| `workspace-outbound-network` | Low | Outbound access protection off while the workspace holds Confidential or higher items. Unknown never raises it |
| `certified-missing-description` | Medium | Certified item without a description |
| `certified-missing-sensitivity` | High | Certified item without a sensitivity label (replaces `missing-sensitivity` for certified items) |
| `endorsed-inactive` | Low | Endorsed item whose last recorded run is older than 90 days |
| `item-inactive` | Medium | Non-endorsed item with no observed modification, refresh or job run for more than `VITE_ATLAS_INACTIVE_DAYS` (default 90). Read usage is not collected |
| `dormant-producer` (3.0) | High | Unendorsed or promoted lakehouse, warehouse, semantic model or database with no recorded downstream item and no activity beyond the inactivity threshold; needs complete lineage. Replaces `item-inactive` on the same item |
| `sensitivity-downgrade` (3.0) | High / Medium | Item with a weaker standard label, or none, than its strictest upstream item along lineage (up to 6 hops). High from Highly Confidential, Medium from Confidential; custom labels stay Unknown |
| `legacy-dataflow-gen1` (3.0) | Low / Medium | Dataflow listed by the Power BI scanner but not by the Fabric Items API (Gen1). Medium when it feeds a semantic model or has no recorded owner |
| `app-default-identity` (3.0) | High / Medium | Fabric app whose default identity is the entire tenant (High) or one user (Medium) |
| `data-agent-telemetry` (3.0) | High / Medium | Tenant allows user-level (High) or cross-geo (Medium) Data Agent telemetry while an agent reads Confidential or stricter sources |
| `workspace-public-network` | Low | Collected inbound policy allows public access while the workspace holds Highly Confidential items. Unknown never raises it |
| `external-share-sensitive` | Medium / High | Active external data share on an item labeled Confidential (High when Highly Confidential) |
| `missing-object-description` | Low | Endorsed semantic model with undocumented tables, columns or measures |
| `workspace-no-domain` | Low | Workspace confirmed without a Fabric domain. Not raised when the domain was not collected |
| `workspace-no-admin` | Medium | Complete workspace role collection without any Admin. Unknown, not raised, when access collection is incomplete |
| `domain-empty` | Low | Fabric domain with no workspace tenant-wide (complete admin domain list only) |
| `domain-default-label-missing` | Medium | Unlabeled item in a domain whose default sensitivity label is known (replaces `missing-sensitivity`). Label priority is not collected, so lower labels are not evaluated |

![Fabric Atlas Governance Center](docs/screenshots/governance-center-v2.png)

#### Retirement radar

Since 3.0.5, the **Retirement radar** tab of Governance Center lists items for
human retirement review. It combines evidence already in the snapshot and
never claims that an item is unused or safe to delete, because read usage,
ad-hoc queries and external tools are not observed.

| Signal | Trigger |
|---|---|
| Dormant | `dormant-producer`, `item-inactive` or `endorsed-inactive` fires on the item |
| No downstream consumer | Lakehouse, warehouse, semantic model or database with no recorded downstream item. Needs complete lineage; report and other consumer types never get it |
| Failing runs | At least two collected recent runs, all failed |
| No owner | `missing-owner` fires on the item |
| No trust metadata | Not endorsed, no sensitivity label and no description |
| Duplicate name | Another item of the same type with the same name, ignoring copy markers such as "(copy)" or "(2)" |

An item is listed with at least two signals, one of them Dormant, No
downstream consumer, Failing runs or Duplicate name. Incomplete lineage or
jobs keep the signal Unknown and are counted separately, never as a signal.
Each candidate explains its signals and shows owner, sensitivity,
endorsement, lineage, access and recent runs. A signal profile chart shows
which signals drive the candidates. Filters cover signal, item type, owner,
signal count and review state, and the filtered list exports as CSV or
Markdown.

Review state is personal and kept across synchronizations: **Mark
follow-up**, **Mark reviewed** (reopens when the signals change), **Mute** and
**Reopen**. Click anywhere in a row to inspect it, or check several rows
(or all listed rows) to apply a review state to them at once. It reuses the
personal finding acknowledgement records, so no schema change is needed.

#### Policies & AI

Policies & AI lists semantic models, Data Agents, configured sources and
protection evidence. Since 3.0 it also shows the Data Agent observability
tenant switches and, behind the Fabric policies flag, the authored rules of
each policy set (activation stays Unknown). Unknown exposure and unavailable
controls stay explicit instead of being presented as compliant.

![Fabric Atlas Policies and AI](docs/screenshots/policies-ai-v2.png)

#### Access Review

The review matrix combines inherited and direct permissions, shows which
restriction layers were evaluated, and includes a read-only What-if simulator.

![Fabric Atlas Access Review](docs/screenshots/access-review-v2.png)

#### Connections

Connections lists every Fabric connection of the tenant from the admin
connections API (Preview), read once per synchronization by the synchronizer,
who can also refresh it alone with **Collect connections**. When a collection
stores nothing, the page says why (admin API refused, no delegated Fabric
token, Function or database error), even after a reload. For each connection
it shows the owners, the authentication method, when the credentials were last
used and the synchronized items that use it (OneLake shortcuts and mirrored
databases, in every synchronized workspace). Ownership flags single out
connections owned by one user or by a pending owner only. The Policy readiness
tab tests a draft authentication allowlist and blocked connection kinds before
an administrator turns them on in the admin portal. The departure pack of a
person checks them against these owners: a connection that would be left
without an owner while synchronized items use it is an urgent orphan risk.
Fabric never returns secrets, and Atlas never changes a connection, an owner or
a credential.

![Fabric Atlas Connections inventory](docs/screenshots/connections-v2.png)

#### Jobs & health

Jobs & health separates observed failures from inferred downstream reach. The
monitoring panel also states which signals Atlas collected and which remain in
the Fabric portal.

![Fabric Atlas Jobs and health](docs/screenshots/jobs-health-v2.png)

#### Multi-workspace synchronization

The synchronizer can run one selected workspace while another workspace keeps
its last validated snapshot. Here a three-workspace run is in progress with
FGI-MAIN first at 44%; each workspace keeps its last validated snapshot, and
workspace switching is paused until the browser run finishes or is cancelled.

![Fabric Atlas synchronizing FGI-MAIN, the first of three selected workspaces](docs/screenshots/multi-workspace-sync-v2.png)

#### Workspace Hub

Workspace Hub shows persisted status, the latest validated snapshot and manual
run history for every selected workspace. Failed or unfinished browser runs
retain the last valid snapshot, and status remains available when another
workspace is synchronized. Scheduling remains visibly disabled until Fabric
exposes a supported unattended trigger and identity contract.

![Fabric Atlas Workspace Hub](docs/screenshots/workspace-hub-v2.png)

#### Impact reports

An item or schema object can produce an exportable report with verified
upstream, downstream and relationship evidence.

![Fabric Atlas impact report](docs/screenshots/impact-report-v2.png)

</details>

<details>
<summary><strong>Atlas Scout (Fabric Data Agent)</strong></summary>

Atlas Scout lets anyone ask governance questions in plain language. It is a
chat client for a published Fabric Data Agent that reads the Atlas SQL
database, so every answer comes from the same validated snapshots as the rest
of the app.

https://github.com/user-attachments/assets/672017c7-7d79-4788-9083-77eac489a853

<img src="docs/screenshots/atlas-scout-home-v2.png" alt="Atlas Scout home with the animated header and six starter questions grouped by Health, Protect, Trust and Ownership" width="100%">

- **Three entry points.** Open the full page from **Govern → Atlas Scout**,
  use the floating Scout bubble at the bottom right of every page for a quick
  question without leaving the current view, or click **Ask Scout** in a
  Catalog item drawer to ask about that item directly.
- **Governance skills.** The agent follows the OneLake catalog pillars
  (Health, Protect, Trust) plus Ownership. It can build a workspace
  scorecard, find failures and their blast radius, list external exposure,
  measure label and endorsement coverage, and find orphan items.
- **Everything in the store is queryable.** Besides items, runs, findings and
  access, Scout reads the object inventory captured by the sync: tables,
  columns, measures with their DAX dependencies, relationships, ontology
  bindings and object-level lineage, plus domains, OneLake roles, tenant
  settings and the tenant connection inventory with its owners. Try for
  example:
  - *Which tables feed the AcuteCareOperationsOntology?*
  - *Show the object-level lineage of fact_sales*
  - *Which tables do notebooks read and write?*
  - *Which Fabric connections does Tom Berg own, and which items use them?*
- **Rich answers.** Markdown is rendered into headings, numbered findings,
  priority pills, health gauges and sortable tables. Each answer links to the
  same response in the Fabric portal.
- **Lineage drawn as a graph.** When an answer contains source and target
  columns, Scout draws an animated lineage graph, for item lineage as well as
  table, column, measure and ontology dependencies. Broken links and failing
  items are highlighted, and the edge table stays one click away.
- **Live progress and Stop.** Scout shows each step (secure session,
  understanding, querying the Atlas store, writing the answer). Stop cancels
  the agent run. A follow-up question is sent with the previous question and
  answer, so it can refer to them.

<img src="docs/screenshots/atlas-scout-lineage-v2.png" alt="Atlas Scout drawing the downstream lineage of the LH_Healthcare_Clinical lakehouse as a graph, followed by a prioritized finding" width="100%">

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/atlas-scout-dock-v2.png" alt="Floating Atlas Scout window over the workspace overview with suggested questions"></td>
    <td width="50%"><img src="docs/screenshots/atlas-scout-dock-progress-v2.png" alt="Floating Atlas Scout window showing live progress while the agent queries the Atlas store"></td>
  </tr>
  <tr>
    <td align="center"><em>Floating Scout with suggested questions</em></td>
    <td align="center"><em>Live progress while the agent queries the store</em></td>
  </tr>
</table>

Since 3.0.13, Scout calls the agent through its MCP endpoint. Fabric retired
the OpenAI Assistants-compatible endpoint that earlier versions used.

Names can be typed in any case: the agent compares them in lower case, tries
each distinctive word, and reads a type word such as "data lake" or "report"
as the item type. "asmdb datalake" finds the lakehouse `asmDBLake`, not its
SQL endpoint of the same name.

The agent definition (instructions, example queries and provisioning script)
is versioned in
[`fabric/data-agent/atlas-scout`](fabric/data-agent/atlas-scout/README.md).
Set `RAYFIN_PUBLIC_ATLAS_SCOUT_AGENT_ID` in `rayfin/.env` to enable the chat;
without it, Scout explains how to connect an agent.

v1 is read-only and sees every synchronized workspace in the Atlas store,
regardless of the user's workspace roles. Per-user scoping is planned. First
use asks for consent to `DataAgent.Execute.All` unless an administrator granted
it tenant-wide.

</details>

<details>
<summary><strong>Read-only Atlas MCP</strong></summary>

Atlas includes an optional local stdio MCP server for deterministic, read-only
access to validated catalog, lineage, access, connection, incident and snapshot
evidence.
It runs on the MCP client machine and reads the same validated Rayfin
snapshots as the app. It does not run as a Rayfin Function or a permanent cloud
service.

Build it after generating the deployed Rayfin environment:

```powershell
npx rayfin env --framework vite
npm run build:mcp
```

Example `.vscode/mcp.json` configuration:

```json
{
  "servers": {
    "fabric-atlas": {
      "type": "stdio",
      "command": "node",
      "args": ["${workspaceFolder}/dist-mcp/atlas-mcp.mjs"],
      "env": {
        "ATLAS_MCP_ENABLED": "true",
        "ATLAS_MCP_CLIENT_ID": "<public-client-id>",
        "ATLAS_MCP_TENANT_ID": "<tenant-id>"
      }
    }
  }
}
```

The server is disabled by default. Activation requires a dedicated
single-tenant public client, delegated `Item.Execute.All`, a reviewed
`externalEntraExchange` setting and Conditional Access support for device code.
The signed-in user must belong to the Fabric app audience, and tools can read
only the administrator-selected Atlas workspace scope. No tool changes Fabric,
permissions or Atlas data. See [Atlas MCP](docs/atlas-mcp.md) for the remaining
identity gates, tool contracts and limitations. Inside the app, **System → MCP**
walks through the same setup and copies a ready-to-use `.vscode/mcp.json`.

</details>

<details>
<summary><strong>How it works</strong></summary>

```mermaid
flowchart LR
  U["Fabric user"]
  APP["Fabric Atlas<br/>React app in Fabric"]
  AUTH["Brokered authentication"]
  PLAN["Browser sync coordinator<br/>workspace and item batches"]
  FN["Typed Rayfin Functions<br/>bounded collectors"]
  PY["Python compatibility UDF<br/>documented gaps only"]
  FABRIC["Fabric REST and definition APIs"]
  PBI["Power BI admin scanner<br/>and legacy report pages"]
  DATA["Kusto and SQL metadata endpoints"]
  VALIDATE["Contract validation<br/>failure isolation and merge"]
  API["Rayfin Data API"]
  DB[("Fabric SQL Database<br/>immutable snapshot")]
  MANIFEST["Workspace manifest<br/>written last"]

  U -->|"open in Fabric"| APP
  APP <-->|"brokered session"| AUTH
  APP -->|"start Sync"| PLAN
  PLAN -->|"typed invokes"| FN
  PLAN -->|"exact compatibility plan"| PY
  FN <-->|"inventory, definitions, relations, provenance"| FABRIC
  FN <-->|"read-only metadata"| DATA
  PY <-->|"scanner and legacy evidence"| PBI
  PY <-->|"Kusto live fallback"| DATA
  FN -->|"bounded envelopes"| VALIDATE
  PY -->|"bounded envelopes"| VALIDATE
  VALIDATE -->|"complete snapshot rows"| API
  API --> DB
  VALIDATE -->|"publish after every required write"| MANIFEST
  MANIFEST --> DB

  classDef user fill:#742774,stroke:#a66dd4,color:#ffffff,stroke-width:2px;
  classDef app fill:#1677c8,stroke:#6fc7ff,color:#ffffff,stroke-width:2px;
  classDef auth fill:#5b5fc7,stroke:#a7a9ff,color:#ffffff,stroke-width:2px;
  classDef collector fill:#0e8a99,stroke:#67e8e2,color:#ffffff,stroke-width:2px;
  classDef source fill:#16855b,stroke:#6ee7a8,color:#ffffff,stroke-width:2px;
  classDef database fill:#9a6b00,stroke:#f2c94c,color:#ffffff,stroke-width:2px;

  class U user;
  class APP,PLAN,VALIDATE app;
  class AUTH auth;
  class FN,PY collector;
  class FABRIC,PBI,DATA source;
  class API,DB,MANIFEST database;
```

#### Collector ownership

| Evidence | Primary path | Compatibility path |
|---|---|---|
| Workspaces, items, roles and jobs | `workspaceCollectCore` | Explicit Python rollback only |
| Definitions and structural metadata | Rayfin definition, Power BI, KQL and SQL collectors | Semantic-model scanner fallback when a definition is unavailable |
| Lakehouse, Warehouse, SQL Database and Mirrored Database objects | `workspaceCollectSqlMetadata` plus Lakehouse REST | None; unavailable application-identity coverage stays explicit |
| Shortcuts, mirroring and MLV provenance | `workspaceCollectSourceProvenance` | None |
| Tenant connection inventory and role assignments (2.8) | `tenantCollectConnections`, once per synchronization batch | None; the admin connections API is Preview and needs a Fabric administrator |
| Item Relations evidence | `workspaceCollectItemRelations` | None; the API remains Beta and non-authoritative |
| Access-policy context | `workspaceCollectAccessPolicyEvidence` | Portal-only layers remain marked unavailable |
| Power BI admin scanner and authoritative scanner lineage | Python UDF | Retained until Rayfin 2.0 custom audiences are validated against the Power BI admin scanner |
| Kusto live schema | Python UDF | Retained until Rayfin 2.0 custom audiences are validated against Kusto |

#### Why synchronization can take several minutes

Atlas splits one synchronization into bounded calls. Rayfin Functions keep
headroom below the Fabric runtime limit, and the Python compatibility UDF uses
a 180-second budget. The browser sends small item batches, validates every
response and continues only the remaining work.

The browser publishes nothing until every required collector has completed.
One optional failure can leave an item partially covered, but it cannot erase a
valid schema from another item or replace the last validated snapshot. The
manifest is written after all snapshot rows.

The current flow still needs an open browser because Fabric Apps Functions do
not expose a supported unattended trigger or distributed task-claim primitive.
Scheduled refresh stays disabled rather than storing or replaying a user's
access token.

See [Architecture](docs/architecture.md) for the full data flow.

</details>

<details>
<summary><strong>Technical presentation</strong></summary>

The [Fabric Atlas development and architecture presentation](https://github.com/fredgis/FabricAtlas/blob/3af497e/prez/Fabric-Atlas-Dev-Architecture.pdf)
opens with an implemented solution overview (release timeline, key achievements,
major features including the 2.8 connection inventory and its 2.9 departure
pack check, and the whitepaper) and the agentic transformation (evidence store,
Atlas MCP, Atlas Scout and its guardrails), then documents the 2.9.0
architecture, the Atlas Scout data agent path, OpenLineage import and export,
the Rayfin-first collector path, manifest-last publication, current entity
groups and the exact Rayfin platform gaps that keep Python compatibility and
browser-driven synchronization in place. The editable deck (with the whitepaper PDF embedded),
PDF export and PlantUML sources are in [`prez/`](https://github.com/fredgis/FabricAtlas/tree/3af497e/prez). The deck describes
2.9; the 3.0 changes are listed in the [changelog](CHANGELOG.md).

</details>

<details>
<summary><strong>Access and collaboration scope</strong></summary>

Fabric Atlas stores an administrator-selected workspace scope with an
independent validated manifest for each synchronized workspace. One workspace
is active in the UI at a time. Every authenticated user who can open the
deployed app can read the complete synchronized metadata graph for every
selected workspace, including items, object inventory, lineage, principals,
access grants, jobs, configuration, snapshot history and team notes. The same
audience can read the tenant connection inventory, which covers every
connection of the tenant, not only those of the selected workspaces; this
assumes a dedicated governance deployment, and restricting it to Atlas
administrators is tracked in
[#98](https://github.com/fredgis/FabricAtlas/issues/98). Catalog reads are not
filtered per user. Control this audience through the Fabric app and workspace
access settings.

Saved views, access-review decisions and Governance Radar acknowledgements are
different: Rayfin policies bind those records to the authenticated subject, so
each user sees only their own personal state.

Access decisions are append-only events. Older decisions remain in the
history but require a new review because they do not contain a permission
fingerprint. Clearing a decision appends an event rather than deleting history.

Governance targets and exceptions are shared workspace settings. Only the
configured synchronization administrator can change them. All six targets
default to 70%; the same current targets apply to Overview and historical
posture comparisons. Historical versions of the target policy are not stored.
An exception needs a reason and a future expiry. It annotates the finding
without hiding it or improving the underlying score, and it remains separate
from a user's personal mute.

Team notes are append-only. Creation is bound to the authenticated
email and subject. Atlas stores the authenticated session email as the author
label, and that label remains stable after reload. Client-selected catalog
labels cannot impersonate another note author. Notes cannot currently be edited
or deleted.

Only the configured synchronization administrator can publish or prune
snapshots. When another user reaches the first-sync gate, Atlas displays the
configured account to contact.

</details>

## Current limits and roadmap

The multi-workspace catalog, independent snapshots and stored cross-workspace
Preview evidence are implemented. The remaining work is tied to platform
contracts or a separate product decision.

| Area | Current state | Next gate |
|---|---|---|
| Scheduled synchronization | Disabled. Sync still needs a browser-held delegated identity | A supported unattended trigger and identity for every required API |
| Durable server execution | Additive commands and checkpoints are implemented as a fail-closed probe | Distributed claim or transaction primitive plus live browser-closure recovery |
| Python compatibility | Limited to Power BI scanner, PBIR-Legacy pages, Kusto live metadata and rollback | A deployed probe proving Rayfin 2.0 custom audiences for Power BI and Kusto |
| Atlas Scout security | Read-only, but every agent user sees every synchronized workspace | Row-level filtering or per-workspace scope in the Atlas SQL database |
| Atlas MCP | Read-only stdio server implemented and disabled by default | Public client, `Item.Execute.All`, reviewed token exchange and live validation |
| OneLake security and Purview DLP | OneLake data access roles (RLS/CLS) collected since 2.6; Purview DLP remains a portal link | Public read APIs for Purview restriction evidence |
| Fabric policies (preview) | Authored policy set rules read with `getDefinition?format=Beta` behind a flag (needs Contributor on the governance workspace); activation always Unknown | A public API exposing activation and evaluation results |
| Connections | Tenant inventory readable by every Atlas user (a dedicated governance workspace is assumed); usage covers shortcuts and mirroring only; data connection policies are simulated as a personal draft | Administrator-only reading ([#98](https://github.com/fredgis/FabricAtlas/issues/98)), pipeline and Dataflow connection parsing, a public API for the configured policies |
| Report visual usage | Not collected | A supported report definition path with sensitivity and permission handling |
| Shared action plans and notifications | Optional Teams webhook for new critical findings and the Sync Brief; no shared action plans | Reviewed team workflow and ownership model |
| Posture reporting outside Atlas | Atlas Insights covers the dashboard inside the app, with PNG and data-table export per chart; there is no Power BI (PBIP) template | A reviewed report template fed by the published snapshot, if teams need the charts outside Atlas |
| 3.0 release line | See [the latest release](https://github.com/fredgis/FabricAtlas/releases/latest) and [CHANGELOG.md](CHANGELOG.md) | Patch releases for verified fixes; larger workflows depend on the contracts above |

## Development

Use Node 24 (pinned in `.nvmrc`). Newer Node versions ship a built-in
`localStorage` that breaks the jsdom test environment, so the test suite only
passes on Node 24.

```powershell
npm test
npm run lint
npm run build
```

`npm run typecheck` runs `tsc -b --force` with strict checking and `noEmit`.
The project does not enable TypeScript's `noCheck` option.

To run the app inside the Fabric portal or drive it with Playwright, see
[Local development](docs/local-development.md).

The production build still reports a large application chunk. Bundle
splitting remains a measured performance task, not a release claim.

| Path | Purpose |
|---|---|
| `src/atlas/views/` | Application pages |
| `src/atlas/store.tsx` | Hydration, synchronization and comments |
| `src/atlas/history.ts` | Validated snapshot comparison and governance trends |
| `src/atlas/governance.ts` | Effective access, findings and metadata coverage |
| `src/atlas/search.ts` | Global workspace search index |
| `src/atlas/lineage.ts` | Lineage normalization, traversal and layout |
| `src/atlas/backend.ts` | Workspace snapshots and Rayfin persistence |
| `src/atlas/browser-collector-sync.ts` | Browser-serialized Rayfin collector composition and exact compatibility planning |
| `src/atlas/live-sync.ts` | Snapshot contracts, compatibility UDF invocation and merge logic |
| `src/atlas/item-relations-evidence.ts` | Item Relations API contract, relation semantics and stored Beta graph |
| `src/atlas/source-provenance-snapshot.ts` | Shortcut, mirroring and MLV projection into snapshot metadata |
| `src/mcp/` and `src/atlas/mcp/` | Local read-only Atlas MCP transport and evidence tools |
| `rayfin/data/` | Persisted entity model |
| `rayfin/functions/` | Typed Rayfin collectors, search and durable-execution probes |
| `fabric/udf/atlas_sync_functions/` | Minimal Python compatibility collector and rollback path |

## Security

Fabric Atlas stores workspace metadata, the tenant connection inventory and
team notes. It does not persist workspace business data. Tokens and deployment
values stay outside Git in `rayfin/.env`.

The synchronization boundary excludes scanner rows, credentials and Power Query
or source expressions. For connections, Atlas keeps only what the admin
connections API returns without secrets: name, connector, endpoint without user
info, query string or fragment, authentication method, recency and role
assignments. Measure DAX is retained only as explicit Semantic Model metadata.

The project has been reviewed against OWASP Top 10:2025 and ASVS 5.0. Security
hardening is part of the release process. **About > Production hardening**
lists the Fabric app settings to apply. Keep the tenant setting *Enforce a
strict content security policy for static-hosted Fabric Apps* off for Atlas
users: its fixed policy blocks the Entra token requests that synchronization
needs (see [installation](docs/installation.md#production-hardening-fabric-app-settings)).

The shared authenticated read scope and append-only note behavior are described
in **Access and collaboration scope** under [Feature reference](#feature-reference)
so deployments can set the app audience deliberately.

Report vulnerabilities through
[GitHub private vulnerability reporting](https://github.com/fredgis/FabricAtlas/security/advisories/new).

## Contributing

Found a bug, a missing Fabric object type or a useful governance workflow?
[Open an issue](https://github.com/fredgis/FabricAtlas/issues/new/choose).

Pull requests are welcome. Read
[the contribution guide](https://github.com/fredgis/FabricAtlas/blob/3af497e/.github/CONTRIBUTING.md) before starting.

The application shell (`src/App.tsx`, `src/main.tsx`, the auth and theme hooks,
`src/lib/rayfin-client.ts`, `src/services/rayfin-auth.service.ts` and a few
test helpers) comes from the Microsoft Rayfin Data App template and keeps its
original Microsoft copyright headers. See [NOTICE](NOTICE).

## Project links

- [Releases](https://github.com/fredgis/FabricAtlas/releases)
- [Changelog](CHANGELOG.md)
- [Installation](docs/installation.md)
- [Architecture](docs/architecture.md)
- [Data model](docs/data-model.md)
- [External lineage (OpenLineage)](docs/external-lineage.md)
- [Lineage depth](docs/lineage-depth.md)
- [Item Relations evidence](docs/item-relations-evidence.md)
- [Access-policy evidence](docs/access-policy-evidence.md)
- [Catalog search](docs/catalog-search.md)
- [Observability](docs/observability.md)
- [Read-only Atlas MCP](docs/atlas-mcp.md)
- [Local development](docs/local-development.md)
- [Power BI metadata replacement and blocker](docs/powerbi-scanner-replacement.md)
- [Optional Power BI scanner Secret Store setup](docs/powerbi-scanner-secret-store.md)
- [Security policy](https://github.com/fredgis/FabricAtlas/blob/3af497e/.github/SECURITY.md)
- [Code of conduct](https://github.com/fredgis/FabricAtlas/blob/3af497e/.github/CODE_OF_CONDUCT.md)

## Coverage

Atlas always indexes top-level Fabric items. Deeper object, lineage, access and
operations coverage depends on the item family, tenant settings and the public
contracts Fabric exposes. Missing or unsupported evidence stays explicit and
is never converted into a healthy result.

- [Item-family coverage](docs/item-families.md)
- [Source provenance](docs/source-provenance.md)
- [Power BI scanner replacement gaps](docs/powerbi-scanner-replacement.md)
- [Rayfin platform gaps](docs/rayfin-platform-gaps.md)

<div align="center">

MIT licensed. Built with React, Rayfin and Microsoft Fabric.

Security and reliability findings were audited with Fable 5.1 and GPT-6 Astra,
then reviewed and prioritized for the accelerator scope.

</div>
