export interface ReleaseSection {
  title: string;
  items: string[];
}

export interface AtlasRelease {
  version: string;
  date: string;
  title: string;
  sections: ReleaseSection[];
}

export const REPOSITORY_URL =
  (import.meta.env.VITE_APP_REPOSITORY_URL as string | undefined) ??
  "https://github.com/fredgis/FabricAtlas";

export const APP_VERSION =
  (import.meta.env.VITE_APP_VERSION as string | undefined) ??
  "3.0.14";

export const BUILD_COMMIT =
  (import.meta.env.VITE_APP_BUILD_COMMIT as string | undefined) ?? "development";

export const BUILD_DATE =
  (import.meta.env.VITE_APP_BUILD_DATE as string | undefined) ??
  new Date(0).toISOString();

export const SNAPSHOT_CONTRACT_ID = "snapshot-v1";
export const RAYFIN_SDK_VERSION =
  (import.meta.env.VITE_RAYFIN_SDK_VERSION as string | undefined) ??
  "2.0.1";
export const FUNCTIONS_API_VERSION = "1";

export const DEPLOYMENT_ID =
  `${APP_VERSION}:${SNAPSHOT_CONTRACT_ID}:${BUILD_COMMIT}:${BUILD_DATE}`;

function deploymentGeneration(value: string | undefined): string | undefined {
  const match = /^(\d+)\.(\d+)(?:\.|:|$)/.exec(value?.trim() ?? "");
  if (!match) return undefined;
  const contract =
    /^\d+\.\d+\.\d+:(snapshot-v\d+):/.exec(value?.trim() ?? "")?.[1] ??
    "legacy";
  return `${match[1]}.${match[2]}:${contract}`;
}

export function sameDeploymentGeneration(
  left: string | undefined,
  right: string | undefined,
): boolean {
  if (!left || !right) return left === right;
  const leftGeneration = deploymentGeneration(left);
  const rightGeneration = deploymentGeneration(right);
  return leftGeneration && rightGeneration
    ? leftGeneration === rightGeneration
    : left === right;
}

export const RELEASES: AtlasRelease[] = [
  {
    version: "3.0.14",
    date: "2026-12-08",
    title: "Atlas Scout finds items by name in any case",
    sections: [
      {
        title: "Fixed",
        items: [
          "Atlas Scout found no item when a name was typed in another case. The agent reads the SQL analytics endpoint of the Atlas database, which compares text case by case, so \"asmdb datalake\" did not find the lakehouse asmDBLake.",
          "A type word in the question (data lake, warehouse, report) narrows the search to that item type, and a lakehouse is used before its SQL endpoint of the same name.",
          "Searches such as measures containing \"sales\" or tenant settings for service principals now also find matches written in another case.",
        ],
      },
      {
        title: "Upgrade",
        items: [
          "Publish the updated agent with fabric/data-agent/atlas-scout/provision.py. No schema or synchronization change, no resync needed.",
        ],
      },
    ],
  },
  {
    version: "3.0.13",
    date: "2026-12-08",
    title: "Atlas Scout answers again",
    sections: [
      {
        title: "Fixed",
        items: [
          "Atlas Scout: Fabric retired the Assistants API that Scout used, so every question failed with a 410 error. Scout now calls the Data Agent through its MCP endpoint.",
        ],
      },
      {
        title: "Changed",
        items: [
          "A follow-up question carries a short copy of the previous question and answer, because the MCP endpoint keeps no conversation.",
          "The endpoint no longer returns the SQL steps and result rows. The Evidence panel is replaced by a link that opens the same answer in Fabric.",
        ],
      },
    ],
  },
  {
    version: "3.0.12",
    date: "2026-11-19",
    title: "Atlas Insights across workspaces",
    sections: [
      {
        title: "Changed",
        items: [
          "Atlas Insights: every chart now follows the Domain and Workspace filters. With All, items by type, access, lineage, retirement signals, job runs, owners and the snapshot trend add up all synchronized workspaces, not just the active one.",
        ],
      },
    ],
  },
  {
    version: "3.0.11",
    date: "2026-11-19",
    title: "Atlas Insights tile text",
    sections: [
      {
        title: "Fixed",
        items: [
          "Atlas Insights: the tile value no longer draws over its title. Its line-height utility resolved to 0px in the theme.",
        ],
      },
    ],
  },
  {
    version: "3.0.10",
    date: "2026-11-19",
    title: "Atlas Insights filters and polish",
    sections: [
      {
        title: "Added",
        items: [
          "Atlas Insights: Domain and Workspace filters, both All by default. Detail charts use the active workspace and explain when the filter excludes it.",
        ],
      },
      {
        title: "Fixed",
        items: [
          "Atlas Insights: tiles no longer overlap their title and value, charts draw at their real width with uniform 10–11 px text, the projection band only appears with at least three snapshots, and the menu entry no longer carries a New badge.",
        ],
      },
    ],
  },
  {
    version: "3.0.9",
    date: "2026-11-19",
    title: "Atlas Insights",
    sections: [
      {
        title: "Added",
        items: [
          "Atlas Insights in the left menu: a charts-only governance dashboard (posture, findings, items, jobs, labels, trend with projection, pillars, workspaces, domains, access, lineage, retirement signals, job calendar, owners and connectors). Empty or unknown evidence is shown as a ghost or hatched chart, never as zero.",
        ],
      },
      {
        title: "Fixed",
        items: [
          "Map & lineage minimap: the viewport rectangle follows zoom and scrolling, a click or drag in the minimap moves the view, and the minimap and zoom controls stay visible when the map scrolls horizontally.",
        ],
      },
    ],
  },
  {
    version: "3.0.8",
    date: "2026-11-19",
    title: "Clearer retirement radar selection",
    sections: [
      {
        title: "Fixed",
        items: [
          "Retirement radar: the inspected row has a green bar and checked rows a blue background, with a hint explaining both.",
          "Retirement radar: compact review buttons on one line (Follow-up, Reviewed, Muted, Open) and smaller catalog and lineage buttons.",
        ],
      },
    ],
  },
  {
    version: "3.0.7",
    date: "2026-11-19",
    title: "Retirement radar bulk review",
    sections: [
      {
        title: "Added",
        items: [
          "Retirement radar: check several candidates, or all listed ones, and mark them follow-up, reviewed, muted or open at once.",
        ],
      },
      {
        title: "Fixed",
        items: [
          "Retirement radar: clicking anywhere in a row selects that candidate, so another row can be marked after the first one.",
        ],
      },
    ],
  },
  {
    version: "3.0.6",
    date: "2026-11-19",
    title: "Retirement radar layout",
    sections: [
      {
        title: "Fixed",
        items: [
          "Retirement radar: the detail panel no longer overflows with long item names, long run lists or the review buttons, and the search field keeps a usable width.",
        ],
      },
    ],
  },
  {
    version: "3.0.5",
    date: "2026-11-19",
    title: "Retirement radar",
    sections: [
      {
        title: "Added",
        items: [
          "Retirement radar in Governance Center: items for human retirement review from combined evidence (dormant, no downstream consumer, failing runs, no owner, no trust metadata, duplicate name), with a per-signal explanation, a signal profile chart, filters, CSV and Markdown export, and personal follow-up, reviewed and mute states. It never claims an item is unused or safe to delete.",
        ],
      },
    ],
  },
  {
    version: "3.0.4",
    date: "2026-11-19",
    title: "Fewer forced full scans",
    sections: [
      {
        title: "Changed",
        items: [
          "Incremental synchronization forces a full rescan every 60 days instead of every 7 days.",
        ],
      },
    ],
  },
  {
    version: "3.0.3",
    date: "2026-11-19",
    title: "Accurate failure causes in collection status",
    sections: [
      {
        title: "Fixed",
        items: [
          "Definitions, SQL and KQL metadata sections that fail now report the real failure cause instead of an earlier benign unsupported item.",
        ],
      },
    ],
  },
  {
    version: "3.0.2",
    date: "2026-11-19",
    title: "Accurate coverage after incremental syncs",
    sections: [
      {
        title: "Fixed",
        items: [
          "After an incremental sync, KQL schema, KQL properties and report page coverage keep the status from when those items were collected instead of showing \"not applicable\" because they were reused.",
        ],
      },
    ],
  },
  {
    version: "3.0.1",
    date: "2026-11-19",
    title: "Reliable job health on busy workspaces",
    sections: [
      {
        title: "Fixed",
        items: [
          "A single item with a long run history no longer fails the whole jobs section and blanks the Health pillar: only the 3 most recent runs are read.",
          "A failed jobs section now reports its real cause instead of an earlier benign unsupported item.",
          "Snapshot row writes retry after fetch-level network errors (\"Failed to fetch\").",
          "The first sync after the v3 upgrade re-enriches every item once, so Eventstream topology is collected.",
        ],
      },
    ],
  },
  {
    version: "3.0.0",
    date: "2026-11-18",
    title: "Rayfin GA and Ignite 2026",
    sections: [
      {
        title: "Added",
        items: [
          "Sensitivity downgrade along lineage: a consumer with a weaker label than its strictest upstream source is flagged.",
          "Send the Sync Brief to Teams from Governance Center > Changes.",
          "MCP tool atlas_get_departure_pack, matched on object ID or user principal name only.",
          "Dormant producers: idle data stores and models that feed nothing in the synchronized scope.",
          "Eventstream topology: sources and destinations become lineage, connections join the Connections view.",
          "Dataflow Gen1 to upgrade, with the downstream models and reports.",
          "Fabric app default identity in the Catalog drawer, findings and the departure pack.",
          "Data Agent observability tenant switches in Policies & AI.",
          "Ignite 2026 item types, including PostgreSQL database and Policy set.",
          "Policy set rules (Preview, behind the Fabric policies flag) with activation Unknown.",
          "Production hardening checklist and recommended CSP in About.",
        ],
      },
      {
        title: "Changed",
        items: [
          "Runs on Rayfin 2.0.1 (generally available).",
          "Fabric apps (AppBackend) are marked GA.",
        ],
      },
    ],
  },
  {
    version: "2.9.2",
    date: "2026-11-09",
    title: "Scout answers departure questions",
    sections: [
      {
        title: "Added",
        items: [
          "Atlas Scout example query for the departure profile of a person.",
        ],
      },
      {
        title: "Fixed",
        items: [
          "Atlas Scout no longer answers \"query failed\" to departure questions: it asks one query covering the person's workspace roles, items, the failed runs of those items and the connections they own, instead of one query per aspect.",
        ],
      },
    ],
  },
  {
    version: "2.9.1",
    date: "2026-11-09",
    title: "Scout knows connection owners",
    sections: [
      {
        title: "Added",
        items: [
          "Atlas Scout example query for the Fabric connections a person owns and the synchronized items that use them.",
        ],
      },
      {
        title: "Fixed",
        items: [
          "Atlas Scout no longer answers that a person owns no connection: it resolves connection owners, which Fabric returns as IDs, through the principals of the synchronized workspaces, like the Connections page and the departure pack.",
        ],
      },
    ],
  },
  {
    version: "2.9.0",
    date: "2026-11-09",
    title: "Connections in the departure pack",
    sections: [
      {
        title: "Added",
        items: [
          "The departure pack checks the principal against the owners of every Fabric connection: an Owned connections tile next to Blast radius and a Connections section with the principal's role, the other owners, the items that use the connection and the action to take.",
          "A connection that the departure would leave without an owner while synchronized items use it counts as an urgent orphan risk, in the dialog and in the Markdown departure pack.",
        ],
      },
      {
        title: "Fixed",
        items: [
          "Atlas Scout answers questions about connection owners and reports personal connections separately instead of as connections without an owner.",
        ],
      },
    ],
  },
  {
    version: "2.8.2",
    date: "2026-11-09",
    title: "Connections are stored",
    sections: [
      {
        title: "Fixed",
        items: [
          "The connection inventory is stored again. Every write failed with an internal server error because Data API Builder reads an entity whose name ends in Connection as a pagination type; the entity is renamed ConnectionEntry.",
          "After the update, open Connections and select Collect connections.",
        ],
      },
    ],
  },
  {
    version: "2.8.1",
    date: "2026-11-09",
    title: "Collect connections on demand",
    sections: [
      {
        title: "Added",
        items: [
          "Collect connections on the Connections page: the synchronizer collects the tenant inventory on demand, without synchronizing the workspaces.",
        ],
      },
      {
        title: "Fixed",
        items: [
          "A collection that stores nothing (admin API refused, no delegated Fabric token, Function or database failure) is recorded and explained on the Connections page, even after a reload. The last complete inventory stays visible.",
          "The Connections navigation item no longer shows a New badge.",
        ],
      },
    ],
  },
  {
    version: "2.8.0",
    date: "2026-11-09",
    title: "Connections inventory",
    sections: [
      {
        title: "Added",
        items: [
          "Govern > Connections: every Fabric connection of the tenant from the admin connections API (Preview), with owners, authentication, endpoint, credential recency and the synchronized items that use it in every workspace (OneLake shortcuts and mirroring).",
          "Ownership view, Policy readiness (a personal draft of the data connection policies, evaluated before you turn them on in the admin portal), Changes between the last two inventories and CSV export.",
          "Governance findings for connections used by synchronized items: no active owner, a single user as owner, a gateway connection that is not encrypted.",
          "Atlas MCP tool atlas_get_connection_evidence and Atlas Scout support for the connection tables.",
        ],
      },
      {
        title: "Changed",
        items: [
          "Each synchronization starts with a tenant stage that collects the connection inventory once. It never fails the workspaces: they still synchronize when the admin rights or the entities are missing.",
          "After the update, synchronize as a Fabric administrator: an incremental sync is enough and history is kept. Fabric never returns secrets, and Atlas never changes a connection, an owner or a credential.",
        ],
      },
    ],
  },
  {
    version: "2.7.12",
    date: "2026-11-07",
    title: "Scout waits longer",
    sections: [
      {
        title: "Fixed",
        items: [
          "Atlas Scout waits up to 5 minutes for an answer instead of 3, so item questions (owner, health, impact, access, findings) no longer time out.",
        ],
      },
    ],
  },
  {
    version: "2.7.11",
    date: "2026-11-07",
    title: "Ask Scout and identity sheet",
    sections: [
      {
        title: "Added",
        items: [
          "Catalog item drawer: Ask Scout opens the Scout bubble with a question about that item (owner, health, upstream and downstream impact, access, findings).",
          "Catalog item drawer: Export identity sheet downloads a Markdown one-pager with identity, ownership, trust, lineage, access, findings and recent jobs. Missing evidence shows as Not collected, never as zero.",
        ],
      },
    ],
  },
  {
    version: "2.7.10",
    date: "2026-11-07",
    title: "Sync Brief",
    sections: [
      {
        title: "Added",
        items: [
          "Governance Center > Changes opens with a Sync Brief: items added or removed, new external or elevated access, lineage edges, failed or recovered jobs, changed measures and schema objects, new high-priority findings and the largest downstream impact. Copy it as Markdown or download it. Missing metadata shows as Unavailable, not zero.",
        ],
      },
      {
        title: "Security",
        items: [
          "A non-synchronizer calling a synchronizer-only Function gets an explicit 403 NOT_AUTHORIZED error. A test checks that every Function reading the application token checks the synchronizer first.",
        ],
      },
      {
        title: "Changed",
        items: [
          "Local development docs cover Local Network Access, approved origins and the Edge profile. The installation guide explains how to rotate the synchronizer.",
        ],
      },
    ],
  },
  {
    version: "2.7.9",
    date: "2026-11-07",
    title: "External dataset deletes restricted",
    sections: [
      {
        title: "Security",
        items: [
          "Only the person who first imported an external dataset (or the synchronizer) can delete it. Deleting an import leaves datasets created by others in place instead of failing.",
        ],
      },
    ],
  },
  {
    version: "2.7.8",
    date: "2026-11-06",
    title: "Every Scout starter answers",
    sections: [
      {
        title: "Fixed",
        items: [
          "\"Used most but not endorsed\" ranks semantic models and reports by reach (downstream items and principals with access), since Fabric has no view counts in Atlas.",
          "\"Shared with external users or guests\" runs instead of failing on a reserved SQL keyword.",
        ],
      },
    ],
  },
  {
    version: "2.7.7",
    date: "2026-11-06",
    title: "Atlas Scout reliability",
    sections: [
      {
        title: "Fixed",
        items: [
          "Object-level lineage of a table always shows its columns and flows instead of answering that nothing was found.",
          "Scout continues in a fresh conversation when the previous thread expired, and asks once more when Fabric loses its own tool call.",
        ],
      },
    ],
  },
  {
    version: "2.7.6",
    date: "2026-11-06",
    title: "Atlas Scout queries everything",
    sections: [
      {
        title: "Added",
        items: [
          "Atlas Scout queries the whole object inventory: tables, columns, measures with DAX dependencies, relationships, ontology bindings, object-level lineage, domains, OneLake roles and tenant settings, and draws dependencies as graphs.",
        ],
      },
      {
        title: "Fixed",
        items: [
          "Object-level lineage answers name each object with its item, so tables, notebooks and ontologies no longer collapse into a loop.",
          "The first question of a new conversation no longer fails with 'run is active': Scout cancels the stale run and retries in a fresh thread.",
        ],
      },
    ],
  },
  {
    version: "2.7.5",
    date: "2026-11-06",
    title: "Atlas Scout fixes",
    sections: [
      {
        title: "Fixed",
        items: [
          "Lineage answers draw as a graph even when the agent writes the table without outer pipes.",
          "Asking a new question after Stop no longer fails: the stopped run is cancelled and Scout continues in a fresh thread if needed.",
        ],
      },
    ],
  },
  {
    version: "2.7.4",
    date: "2026-11-06",
    title: "Atlas Scout bubble window",
    sections: [
      {
        title: "Improved",
        items: ["The floating Atlas Scout window has a teal header, a white body and a clearer prompt field."],
      },
    ],
  },
  {
    version: "2.7.3",
    date: "2026-11-06",
    title: "Atlas Scout lineage graph",
    sections: [
      {
        title: "New",
        items: [
          "Atlas Scout draws lineage answers as an animated graph (broken links dashed in red, failing items highlighted), with the edge table one click away.",
        ],
      },
      {
        title: "Fixed",
        items: [
          "Lineage questions no longer fail on recursive SQL: the agent walks up to four hops with chained queries.",
          "The Atlas Scout prompt keeps a light background when focused; the floating bubble is slightly darker.",
        ],
      },
    ],
  },
  {
    version: "2.7.2",
    date: "2026-11-06",
    title: "Atlas Scout polish",
    sections: [
      {
        title: "New",
        items: [
          "A floating Atlas Scout bubble in the bottom-right corner opens a compact chat from any tab; it shares the conversation with the Atlas Scout tab.",
        ],
      },
      {
        title: "Improved",
        items: [
          "Softer Atlas Scout colors in light and dark themes.",
          "Answers render nested and correctly numbered lists, with labels in bold and statuses as pills.",
          "Score columns render as gauges; internal step names such as Audit are no longer shown.",
          "Removed the animated orb next to each answer; the header animation stays.",
        ],
      },
    ],
  },
  {
    version: "2.7.1",
    date: "2026-11-06",
    title: "Atlas Scout",
    sections: [
      {
        title: "New",
        items: [
          "Atlas Scout: ask governance questions in plain language. A Fabric Data Agent reads the Atlas store and answers with tables, health gauges and status pills.",
          "Every answer shows its evidence: the SQL the agent ran and the raw results, with copy.",
          "Live progress, Stop and follow-up questions in the same conversation.",
          "The agent definition and its provisioning script are versioned in fabric/data-agent/atlas-scout.",
        ],
      },
      {
        title: "Security",
        items: [
          "Scout v1 is read-only and sees every synchronized workspace in the Atlas store. First use asks for consent to DataAgent.Execute.All.",
        ],
      },
    ],
  },
  {
    version: "2.7.0",
    date: "2026-10-29",
    title: "External lineage (OpenLineage)",
    sections: [
      {
        title: "New",
        items: [
          "External lineage page: import OpenLineage files (.json or .ndjson) produced outside Fabric, with per-file status, counts and reject reasons.",
          "Link to Fabric: datasets on a OneLake path of the workspace link automatically; administrators link the others to a Fabric item or mark them External.",
          "Map & lineage: External lineage switch shows external datasets and jobs next to the Fabric graph, and impact follows edges across the boundary.",
          "Download OpenLineage: export the workspace or the map selection as NDJSON, optionally with linked external datasets. Importing it back links every item by exact path.",
          "Typed export: each Fabric item carries a fabricAtlas_item facet, Eventstreams are STREAMING jobs and user data functions SERVICE jobs.",
          "Impact report lists the external datasets upstream and downstream of the item; the Map details panel can be collapsed completely.",
        ],
      },
    ],
  },
  {
    version: "2.6.4",
    date: "2026-10-28",
    title: "Reliable incremental sync",
    sections: [
      {
        title: "Improvements",
        items: [
          "Workspace Hub: scan mode and synchronization start only from Selected workspaces; the validated snapshot banner keeps the last run summary.",
          "Governance Center shows the tenant settings baseline captured by the snapshot.",
        ],
      },
      {
        title: "Fixes",
        items: [
          "Incremental runs keep object-level lineage of reused items, so Changes no longer reports false added and removed KQL tables and columns.",
          "Browser snapshots saved by earlier releases are ignored; the next run is a full scan.",
        ],
      },
    ],
  },
  {
    version: "2.6.3",
    date: "2026-10-28",
    title: "Sync mode, MCP page and layout fixes",
    sections: [
      {
        title: "Improvements",
        items: [
          "System → MCP page explains how to build and configure the read-only Atlas MCP server and copies a ready mcp.json.",
          "Full or Incremental is one shared choice for Synchronize now and Sync selected; a notice names the workspaces that must run a full scan and why.",
          "Collection status uses plain section names and explains each missing section, including schema-enabled Lakehouses.",
        ],
      },
      {
        title: "Fixes",
        items: [
          "Run duration covers the whole synchronization instead of the first stage.",
          "Workspace Hub: Selected workspaces full width, Recent runs before Schedule, equal-height cards below.",
          "Header domain chip, sidebar My items alignment and rounded coverage percentages.",
          "Fabric policies explain why enforcement is unknown without a Fabric administrator sign-in.",
        ],
      },
    ],
  },
  {
    version: "2.6.2",
    date: "2026-10-28",
    title: "Domain posture and mockup alignment",
    sections: [
      {
        title: "Improvements",
        items: [
          "Domain posture: Governance Center coverage by domain, domain directory with parent/child rollups and a domain filter showing domain names.",
          "Workspace domain banner, incremental/full scan mode control and snapshot JSON export.",
          "My items view, findings explanations, Fabric policies card, network protection card and OneLake role filters aligned with the v2.5/v2.6 mockups.",
          "Command palette matches descriptions; suggested object descriptions are drafted for findings on undocumented objects.",
          "Posture radar maps Microsoft Health, Protect and Trust pillars to Fabric signal names.",
        ],
      },
    ],
  },
  {
    version: "2.6.1",
    date: "2026-10-28",
    title: "Governance evidence fixes",
    sections: [
      {
        title: "Fixes",
        items: [
          "Admin-only sections (domains, tags, tenant settings) now use the signed-in Fabric administrator's token, so domain names, domain posture and tenant drift are collected.",
          "Synchronization offers an Incremental or Full mode; incremental runs re-enrich only modified items and keep domain names from the previous snapshot.",
          "The Fabric domain filter appears as soon as a workspace belongs to a domain, and unnamed domains no longer show a full GUID.",
          "The posture radar shows the Microsoft Health, Protect and Trust pillars and the Fabric signals behind them.",
          "Catalog search matches item, table, column and measure descriptions and shows the object path.",
          "MCP governance findings return the domain name, path and parent.",
          "Security: UDF URLs are validated, governance tokens are acquired separately and webhook payloads are bounded.",
        ],
      },
      {
        title: "Upgrade",
        items: [
          "Run one synchronization as a Fabric administrator to collect domain names and admin-only sections.",
        ],
      },
    ],
  },
  {
    version: "2.6.0",
    date: "2026-10-28",
    title: "Unified governance gaps",
    sections: [
      {
        title: "Domains and catalog",
        items: [
          "Fabric domain names appear in the overview, catalog and MCP, with per-domain posture, coverage and a global domain filter.",
          "The catalog adds facets, tag scope chips, description snippets in search and a Request access link.",
          "My items scopes the app to items you own; snapshot export downloads the current inventory and findings.",
        ],
      },
      {
        title: "New governance signals",
        items: [
          "New rules: workspace without Admin, unlabeled against the domain default label, inactive items of any type, public workspace network access and sensitive external shares.",
          "Each finding has a Why panel and a deterministic priority score.",
          "Changes shows tenant settings drift; access review filters by principal type and role and lists OneLake data access roles with RLS/CLS.",
          "Policies & AI shows Fabric policies (preview) with enforcement Unknown and lists cataloged policy items.",
        ],
      },
      {
        title: "Operations",
        items: [
          "Incremental sync plans only changed workspaces and reports run mode counters.",
          "Optional Teams webhook (ATLAS_TEAMS_WEBHOOK_URL secret) posts new critical findings.",
          "Optional AI description suggestions (ATLAS_AI_* secrets, off by default) send names and schema only, never data values.",
          "Open in Fabric cards link to Govern and Admin monitoring; the MCP server exposes governance findings.",
        ],
      },
      {
        title: "Upgrade",
        items: [
          "Run one guided synchronization per workspace to collect the new evidence and start a new radar baseline.",
        ],
      },
    ],
  },
  {
    version: "2.2.0",
    date: "2026-10-28",
    title: "OneLake catalog alignment",
    sections: [
      {
        title: "Findings to action",
        items: [
          "Every finding opens the affected item or workspace in Fabric with Fix in Fabric.",
          "My items narrows the action queue to items whose recorded owner email matches your account.",
          "Each finding group shows its OneLake catalog pillar: Health, Protect or Trust.",
          "Export JSON downloads the filtered action queue with severity, pillar, owner and Fabric link.",
          "Teams card downloads an Adaptive Card with the posture and the top findings. Atlas stores no webhook.",
        ],
      },
      {
        title: "New governance rules",
        items: [
          "Certified items without a description or a sensitivity label are reported.",
          "Endorsed items without a run for 90 days and endorsed semantic models with undocumented tables, columns or measures are reported.",
          "Workspaces confirmed without a Fabric domain are reported; the workspace page shows the domain ID, no domain or not collected.",
        ],
      },
      {
        title: "Upgrade",
        items: [
          "Run one guided synchronization per workspace to collect domains and start a new radar baseline.",
          "Certified items without a label now use the certified-missing-sensitivity rule instead of missing-sensitivity.",
        ],
      },
    ],
  },
  {
    version: "2.1.3",
    date: "2026-10-17",
    title: "Notebook lineage fallback",
    sections: [
      {
        title: "Object Lineage",
        items: [
          "Notebooks with resolved literal references keep their detailed object graph.",
          "Notebooks whose object names are built dynamically now show their verified item-level upstream and downstream lineage instead of an empty canvas.",
          "The UI states when direct notebook object references were not resolved and never guesses dynamic objects.",
        ],
      },
    ],
  },
  {
    version: "2.1.2",
    date: "2026-10-17",
    title: "Stable lineage and notebook dependencies",
    sections: [
      {
        title: "Lineage interaction",
        items: [
          "Item-type filters retain matching items with their connected upstream and downstream context.",
          "Impact mode keeps the complete layout as its coordinate source, so the selected node and viewport no longer jump.",
        ],
      },
      {
        title: "Governance posture",
        items: [
          "The six radar pillars always form one closed green polygon.",
          "Unavailable scores remain labelled N/A and are anchored at zero instead of breaking the shape.",
        ],
      },
      {
        title: "Notebook object lineage",
        items: [
          "Rayfin Functions project direct literal notebook table and OneLake table-path references with read and write direction.",
          "Object Lineage displays the verified references while source code, cells, SQL text, secrets and dynamic expressions remain outside the snapshot.",
        ],
      },
    ],
  },
  {
    version: "2.1.1",
    date: "2026-10-17",
    title: "Reliable offboarding and workspace evidence",
    sections: [
      {
        title: "Departure Pack",
        items: [
          "Workspace-wide ownership coverage now separates documented ownership from items that still require manual review.",
          "Owner or Edit access and configured-by or modified-by references appear as distinct review evidence without being relabelled as business ownership.",
          "Markdown, reassignment and access exports retain evidence categories, limitations and downstream consumers.",
        ],
      },
      {
        title: "Ontology metadata",
        items: [
          "Ontology 2.0 TMDL definitions project bounded entity, property, key, time-series and relationship metadata.",
          "The collector recognizes supporting TMDL parts without returning expressions, rules, source rows or secrets.",
        ],
      },
      {
        title: "Workspace operations",
        items: [
          "Workspace Hub derives every scoped workspace status from persisted manifests and SyncRun evidence instead of the latest browser queue alone.",
          "Failed and unfinished runs retain the last valid snapshot, and known status survives workspace switches, later batches and partial refreshes.",
        ],
      },
    ],
  },
  {
    version: "2.1.0",
    date: "2026-10-17",
    title: "Complete Semantic Model object lineage",
    sections: [
      {
        title: "Lineage correctness",
        items: [
          "Semantic Model Object Lineage exposes the complete table inventory through bounded multi-table blocks, whole-model search and stable table-qualified object identities.",
          "Browser and Function DAX parsing now preserve common RETURN and NOT measure references, while X-Ray and impact analysis share one dependency index.",
          "Calculated-column expressions, expression coverage, model relationships and static dependency evidence survive synchronization and snapshot hydration.",
        ],
      },
      {
        title: "Navigation and performance",
        items: [
          "Object Lineage, X-Ray, Asset Catalog and global search cross-link to the same selected measure or column.",
          "The governance radar uses an accessible SVG instead of the Vega runtime, and application views load by route with snapshot-derived result caching.",
          "Local diagnostics report hydration, synchronization and lineage build timings without external telemetry.",
        ],
      },
      {
        title: "Operations and security",
        items: [
          "Snapshot hydration uses larger cursor pages and starts independent marker and SyncRun reads together.",
          "An optional break-glass synchronizer can publish snapshots through the same database-enforced policy boundary.",
          "CSV export neutralizes leading tab and carriage-return cells, and deployment redirect configuration is environment-scoped.",
        ],
      },
    ],
  },
  {
    version: "2.0.0",
    date: "2026-10-03",
    title: "Rayfin-first multi-workspace governance",
    sections: [
      {
        title: "Collection and scope",
        items: [
          "Typed Rayfin Functions collect core inventory, definitions, Power BI structure, Item Relations, KQL structure, SQL catalogs, source provenance and policy evidence.",
          "Python compatibility is limited to the Power BI admin scanner, PBIR-Legacy pages, Kusto live metadata and explicit rollback.",
          "Selected workspaces publish independent manifests and switch through one shared active-workspace control.",
        ],
      },
      {
        title: "Lineage and governance",
        items: [
          "Atlas and Item Relations Preview are separate graph sources with stable source-to-consumer layouts, focused impact and complete reset behavior.",
          "Evidence, Changes and Semantic X-Ray expose relation provenance, historical deltas and resolved DAX consumers.",
          "Coverage and Policies & AI keep collected, unavailable, unsupported and not-applicable evidence distinct.",
        ],
      },
      {
        title: "Access and operations",
        items: [
          "Access Review adds read-only What-if scenarios while keeping restriction layers and evidence limits explicit.",
          "Jobs & health separates observed failures from inferred downstream impact and documents portal-only monitoring sources.",
          "The optional local Atlas MCP provides deterministic read-only tools over validated snapshots.",
        ],
      },
    ],
  },
  {
    version: "1.9.2",
    date: "2026-08-30",
    title: "Audit closure and access transparency",
    sections: [
      {
        title: "Collaboration correctness",
        items: [
          "Team notes preserve the authenticated session email as the author label through persistence and reload.",
          "Client-selected catalog labels cannot replace the authenticated note author.",
          "Comment creation binds both the authenticated email and subject to the stored author identity.",
          "The guided sync gate tells blocked users which configured synchronizer account to contact.",
        ],
      },
      {
        title: "Documented boundaries",
        items: [
          "README, architecture, data-model, installation, security and UDF documentation now state that the synchronized catalog is shared with the complete authenticated app audience.",
          "The append-only note model and user-scoped personal governance records are documented explicitly.",
          "Build documentation records the current bundle tradeoff and confirms that strict TypeScript checking runs without noCheck.",
        ],
      },
    ],
  },
  {
    version: "1.9.1",
    date: "2026-08-30",
    title: "Immediate sync refresh and Radar baseline",
    sections: [
      {
        title: "Synchronization",
        items: [
          "Every successful sync replaces the active catalog and history immediately, then remounts the current view against the new snapshot.",
          "Fresh snapshots retain their deployment identity so Radar no longer resets to a baseline after every synchronization.",
          "Patch releases preserve the existing snapshot contract and do not force an unnecessary deployment sync.",
          "This deployment establishes the explicit snapshot-v1 marker through one guided synchronization without deleting validated history.",
        ],
      },
      {
        title: "Radar & Asset Catalog",
        items: [
          "The first validated snapshot now arms a visible Radar baseline with the monitored target signals.",
          "Non-risky workspace changes remain visible from the clear Radar state and open the exact adjacent comparison.",
          "Schema-capable Fabric items remain listed in Asset Catalog even when Fabric exposes no tables, views, columns or measures yet.",
        ],
      },
    ],
  },
  {
    version: "1.9.0",
    date: "2026-08-30",
    title: "Governance intelligence and DAX object lineage",
    sections: [
      {
        title: "Governance intelligence",
        items: [
          "Governance Radar isolates new high-priority findings and dangerous changes, with personal acknowledge or mute actions and a monitored-goal watermark when the latest delta is clear.",
          "Posture targets score documentation, ownership, sensitivity, access, lineage and operations without treating unavailable evidence as zero.",
          "Departure packs combine ownership, orphan risk, blast radius, reassignment guidance and exportable evidence.",
        ],
      },
      {
        title: "Object lineage & experience",
        items: [
          "DAX references prove measure dependencies to real synchronized columns and measures, with inferred source hops clearly distinguished.",
          "Asset Catalog and impact reports expose Depends on and Used by evidence at object granularity.",
          "First sync uses a live progress donut, Search copy remains readable, and UUID-like workspace capacity IDs stay hidden.",
        ],
      },
    ],
  },
  {
    version: "1.8.0",
    date: "2026-08-30",
    title: "Faster history, lineage and responsive operations",
    sections: [
      {
        title: "Scale & reliability",
        items: [
          "Trusted snapshot retention keeps a configurable history window and retries partial cleanup safely.",
          "Manifest summaries load governance trends immediately while detailed comparisons hydrate only when selected.",
          "Lineage traversal and layout reuse adjacency indexes instead of rescanning the complete graph.",
        ],
      },
      {
        title: "Responsive experience",
        items: [
          "Access Review renders one keyboard-navigable responsive ledger instead of duplicate desktop and mobile trees.",
          "Jobs history becomes a mobile timeline and an aligned desktop grid from the same semantic content.",
          "Large grouped collections use Chromium render containment and active job filters become individually removable.",
        ],
      },
    ],
  },
  {
    version: "1.7.0",
    date: "2026-08-30",
    title: "Shareable and accessible workspace navigation",
    sections: [
      {
        title: "Navigation & productivity",
        items: [
          "Catalog, governance, access, jobs and workspace context now remain in shareable URLs.",
          "Overview signals open pre-filtered evidence, while active searches reveal matching grouped content.",
          "Global search is indexed once per snapshot and debounced without allowing stale selection.",
        ],
      },
      {
        title: "Accessible experience",
        items: [
          "Dialogs and mobile navigation manage focus, Escape dismissal, background inerting and restoration.",
          "Governance, lineage and workspace tabs support full keyboard navigation with linked panels.",
          "Skip navigation, route titles, live sync status, reduced motion and textual lineage evidence improve assistive access.",
        ],
      },
    ],
  },
  {
    version: "1.6.1",
    date: "2026-08-30",
    title: "Authoritative lineage and faster snapshots",
    sections: [
      {
        title: "Lineage",
        items: [
          "Documented Dataflow, Datamart and Semantic Model dependencies are mapped by immutable Fabric IDs.",
          "Authoritative scanner edges preserve source-to-consumer direction across visual stages.",
          "Malformed or cross-workspace lineage references fail closed.",
        ],
      },
      {
        title: "Synchronization",
        items: [
          "Snapshot rows are written in bounded batches of eight requests.",
          "Every in-flight batch is drained before failure, while the sync audit and workspace manifest remain strictly last.",
        ],
      },
    ],
  },
  {
    version: "1.6.0",
    date: "2026-08-30",
    title: "Trusted metadata synchronization",
    sections: [
      {
        title: "Reliability & security",
        items: [
          "The versioned sync contract records required, optional and metadata-capability status for every validated snapshot.",
          "UDF requests, retries, response reads and payload size share bounded execution limits below the Fabric public endpoint ceiling.",
          "Server-side writer filters and Rayfin create policies restrict snapshot publication to the configured synchronizer.",
        ],
      },
      {
        title: "Metadata accuracy",
        items: [
          "Governance views distinguish metadata that was not collected from a real missing value or zero.",
          "Fabric IDs stabilize principal access history, while legacy email and name references remain compatible.",
          "Documented owner provenance, raw endorsement, sensitivity-label IDs and tag IDs are preserved without storing business data.",
        ],
      },
    ],
  },
  {
    version: "1.5.1",
    date: "2026-08-30",
    title: "Fabric UX visual alignment",
    sections: [
      {
        title: "Experience",
        items: [
          "Light mode is now the default, matching the surrounding Fabric portal.",
          "Shell, navigation, cards, dialogs, filters and first sync follow Fluent 2 surface, spacing and elevation patterns.",
          "Fabric interaction colors are paired with a restrained Atlas spectrum for lineage and product identity.",
        ],
      },
    ],
  },
  {
    version: "1.5.0",
    date: "2026-08-29",
    title: "Governance Center and workspace intelligence",
    sections: [
      {
        title: "Governance",
        items: [
          "Governance Center groups actionable findings, snapshot changes, trends and metadata coverage.",
          "Access Review provides additive permission evidence, personal review decisions and CSV export.",
          "Validated snapshot history powers change detection without weakening last-known-good fallback.",
        ],
      },
      {
        title: "Productivity",
        items: [
          "Global Ctrl+K search opens items, schema objects, principals, jobs, configuration and notes.",
          "Impact reports export verified upstream and downstream evidence for items and schema objects.",
          "Personal saved views persist governance, access and job filters through Rayfin.",
        ],
      },
    ],
  },
  {
    version: "1.4.0",
    date: "2026-08-29",
    title: "Reliable snapshots and deep inventory",
    sections: [
      {
        title: "Reliability",
        items: [
          "Validated immutable snapshots preserve the last complete workspace index.",
          "Hydration rejects incomplete or malformed rows instead of emptying the application.",
          "Synchronization identity and token handling were hardened after OWASP review.",
        ],
      },
      {
        title: "Inventory & experience",
        items: [
          "Expanded Lakehouse, Warehouse, SQL Database, Semantic Model and Report metadata coverage.",
          "Lineage supports group selection, group movement, reliable reset and wider paths.",
          "Governance Overview was simplified around one hero and three high-signal sections.",
        ],
      },
    ],
  },
  {
    version: "1.3.1",
    date: "2026-08-29",
    title: "Interactive object lineage",
    sections: [
      {
        title: "Object mode",
        items: [
          "Object nodes can now be dragged and arranged like item nodes.",
          "Clicking an object highlights upstream and downstream paths in place.",
          "Connected object edges use the same animated lineage treatment as item mode.",
        ],
      },
    ],
  },
  {
    version: "1.3.0",
    date: "2026-08-29",
    title: "Workspace Hub and open-source cleanup",
    sections: [
      {
        title: "Experience",
        items: [
          "Configuration and team notes merged into one Workspace Hub.",
          "Impact mode now starts disabled and lineage edges remain visually clean.",
          "Deployment sync details align at the bottom without exposing the workspace ID.",
          "About reduced to the open-source project essentials.",
        ],
      },
      {
        title: "Repository",
        items: [
          "Removed the unused analytics starter, preview assets and Fabric visual dependencies.",
          "Moved community policy files into .github and added focused contributor guidance.",
          "Rebuilt the README as the public open-source project landing page.",
        ],
      },
    ],
  },
  {
    version: "1.2.0",
    date: "2026-08-29",
    title: "Workspace experience refresh",
    sections: [
      {
        title: "Catalog & governance",
        items: [
          "Catalog and Asset Catalog redesigned for faster scanning and clearer master-detail navigation.",
          "Access and Sensitivity rebuilt as focused governance and risk workspaces.",
          "Grouped content remains collapsed until users choose the detail they need.",
        ],
      },
      {
        title: "Operations & project",
        items: [
          "Jobs, Config and Comments redesigned with stronger operational hierarchy.",
          "About simplified into an open-source project page with clone, source and release actions.",
          "Sidebar navigation grouped into Explore, Govern, Operate and System sections.",
        ],
      },
    ],
  },
  {
    version: "1.1.2",
    date: "2026-08-29",
    title: "Animated sync and overview heroes",
    sections: [
      {
        title: "First sync",
        items: [
          "Rebuilt the deployment sync screen as a full-width animated hero.",
          "Added an animated topology preview, live estate metrics and staged synchronization panel.",
          "Added robust workspace-name fallbacks for deployment refreshes.",
        ],
      },
      {
        title: "Overview",
        items: [
          "Enhanced the governance command banner with animated depth and a health dial.",
          "Removed named max-width utility collisions from hero and authentication surfaces.",
        ],
      },
    ],
  },
  {
    version: "1.1.1",
    date: "2026-08-29",
    title: "Deployment sync and stable selection",
    sections: [
      {
        title: "Synchronization",
        items: [
          "Every newly deployed build opens on its synchronization screen once.",
          "Completing the sync records the exact build locally before opening the dashboard.",
        ],
      },
      {
        title: "Lineage",
        items: [
          "Selecting a node highlights it without recalculating or moving the current layout.",
          "Focus selection is now an explicit action when a new centered path is wanted.",
        ],
      },
    ],
  },
  {
    version: "1.1.0",
    date: "2026-08-29",
    title: "Governance command center",
    sections: [
      {
        title: "Experience",
        items: [
          "Dark theme by default with a persistent light-theme preference.",
          "First-sync command screen with staged progress and configuration status.",
          "Live synchronization progress in the application header.",
          "Governance overview redesigned around a workspace command banner.",
        ],
      },
      {
        title: "Navigation",
        items: [
          "Lineage direction normalized from source to consumer.",
          "Focused lineage paths and connected-component layout reduce graph clutter.",
          "Catalog, assets, configuration and sensitivity groups start collapsed.",
        ],
      },
    ],
  },
  {
    version: "1.0.0",
    date: "2026-08-29",
    title: "First public release",
    sections: [
      {
        title: "Lineage",
        items: [
          "Transitive upstream and downstream impact analysis.",
          "Directional arrows, relationship labels, staged layout, minimap, zoom and filters.",
          "Item and object lineage modes with tables, columns, measures and consumers.",
          "Tabbed inspector for summary, schema, access and run history.",
        ],
      },
      {
        title: "Experience",
        items: [
          "Responsive layouts that preserve the existing Fabric Atlas navigation.",
          "Keyboard focus, accessible interactive states and reduced-motion support.",
          "Deep-linkable lineage selection, filters and object context.",
          "Project information page with version, source and release history.",
        ],
      },
    ],
  },
];

export const CURRENT_RELEASE = RELEASES[0];

export function releaseUrl(version = APP_VERSION): string {
  return `${REPOSITORY_URL}/releases/tag/v${version}`;
}
