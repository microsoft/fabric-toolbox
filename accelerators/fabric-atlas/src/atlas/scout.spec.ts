import { describe, expect, it, vi } from "vitest";
import {
  createScoutClient,
  isScoutConfigured,
  parseRpcResponse,
  scoutAnswer,
  ScoutError,
  scoutFabricUrl,
  scoutMcpUrl,
  scoutPhase,
  scoutQuestion,
  scoutTool,
} from "./scout";
import { classifyScoutCell, parseScoutInline, parseScoutMarkdown, scoutLineage, splitScoutLabel, tokenizeSql } from "./scout-markdown";

const endpoint = {
  workspaceId: "00000000-0000-4000-8000-000000000001",
  agentId: "00000000-0000-4000-8000-000000000002",
};

const DEEP_LINK = "https://app.fabric.microsoft.com/groups/w/aiskills/a/stage/published/responses/resp_1/source/mcp";

const TOOLS = [
  {
    name: "DataAgent_Atlas_Scout",
    inputSchema: { type: "object", properties: { userQuestion: { type: "string" } }, required: ["userQuestion"] },
  },
];

const ANSWER = {
  content: [{ type: "text", text: "**208** items" }],
  structuredContent: { deepLinkUrl: DEEP_LINK },
  isError: false,
};

interface Sent {
  method: string;
  params: Record<string, unknown>;
  headers: Record<string, string>;
}

type Handler = (params: Record<string, unknown>) => unknown;

/** Fake Data Agent MCP endpoint that answers each JSON-RPC method with a handler. */
function fakeServer(handlers: Record<string, Handler>, sent: Sent[] = []) {
  return async (url: string, init?: RequestInit): Promise<Response> => {
    expect(url).toBe(scoutMcpUrl(endpoint));
    const message = JSON.parse(String(init?.body)) as { id?: number; method: string; params?: Record<string, unknown> };
    sent.push({ method: message.method, params: message.params ?? {}, headers: init?.headers as Record<string, string> });
    if (message.id === undefined) return new Response(null, { status: 202 });
    const handler = handlers[message.method];
    if (!handler) throw new Error(`unexpected ${message.method}`);
    return new Response(JSON.stringify({ jsonrpc: "2.0", id: message.id, result: handler(message.params ?? {}) }), {
      headers: { "content-type": "application/json" },
    });
  };
}

const handshake: Record<string, Handler> = {
  initialize: () => ({ protocolVersion: "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "DataAgent MCP Server" } }),
  "tools/list": () => ({ tools: TOOLS }),
};

describe("Atlas Scout configuration", () => {
  it("requires GUID workspace and agent ids and targets the agent MCP endpoint", () => {
    expect(isScoutConfigured(endpoint)).toBe(true);
    expect(isScoutConfigured({ workspaceId: endpoint.workspaceId, agentId: "" })).toBe(false);
    expect(() => scoutMcpUrl({ workspaceId: "x", agentId: "y" })).toThrow(ScoutError);
    expect(scoutMcpUrl(endpoint)).toBe(
      `https://api.fabric.microsoft.com/v1/mcp/workspaces/${endpoint.workspaceId}/dataagents/${endpoint.agentId}/agent`,
    );
  });
});

describe("Atlas Scout MCP messages", () => {
  it("reads JSON-RPC replies from JSON bodies and event streams", () => {
    expect(parseRpcResponse('{"jsonrpc":"2.0","id":3,"result":{"ok":true}}', 3)?.result).toEqual({ ok: true });
    const stream =
      'event: message\ndata: {"jsonrpc":"2.0","method":"notifications/progress","params":{}}\n\n' +
      'event: message\ndata: {"jsonrpc":"2.0","id":4,"result":{"done":1}}\n\n';
    expect(parseRpcResponse(stream, 4)?.result).toEqual({ done: 1 });
    expect(parseRpcResponse(stream, 5)).toBeUndefined();
    expect(parseRpcResponse("", 1)).toBeUndefined();
  });

  it("finds the question tool and its argument", () => {
    expect(scoutTool(TOOLS)).toEqual({ tool: "DataAgent_Atlas_Scout", argument: "userQuestion" });
    expect(scoutTool([{ name: "noop", inputSchema: { properties: { limit: { type: "number" } } } }])).toBeUndefined();
  });

  it("joins the answer text and keeps only Fabric portal links", () => {
    expect(scoutAnswer(ANSWER)).toEqual({ text: "**208** items", fabricUrl: DEEP_LINK });
    expect(scoutAnswer({ content: [] })).toEqual({ text: "Atlas Scout returned no answer." });
    expect(scoutFabricUrl("https://msit.powerbi.com/groups/x")).toBe("https://msit.powerbi.com/groups/x");
    expect(scoutFabricUrl("https://example.com/app.fabric.microsoft.com")).toBeUndefined();
    expect(scoutFabricUrl("http://app.fabric.microsoft.com/x")).toBeUndefined();
    expect(() => scoutAnswer({ isError: true, content: [{ type: "text", text: "Query failed" }] })).toThrow(
      "Atlas Scout could not answer: Query failed",
    );
  });

  it("carries a bounded copy of the previous exchange with a follow-up question", () => {
    expect(scoutQuestion("Who owns it?")).toBe("Who owns it?");
    const followUp = scoutQuestion("Who owns it?", { question: "Lineage of asmdb?", answer: `asmdb feeds ${"x".repeat(3000)}` });
    expect(followUp).toMatch(/^Context from the previous exchange/);
    expect(followUp).toContain("Question: Lineage of asmdb?");
    expect(followUp.endsWith("Follow-up question: Who owns it?")).toBe(true);
    expect(followUp.length).toBeLessThan(2200);
  });

  it("maps task status messages to progress phases", () => {
    expect(scoutPhase("Analyzing your question...", 1)).toBe("thinking");
    expect(scoutPhase("Analyzing your question...", 2)).toBe("querying");
    expect(scoutPhase("Running the SQL query", 1)).toBe("querying");
    expect(scoutPhase("Writing the answer", 1)).toBe("writing");
  });
});

describe("Atlas Scout client", () => {
  it("opens one MCP session, runs each question as a task and reads the answer", async () => {
    const sent: Sent[] = [];
    let polls = 0;
    const client = createScoutClient({
      endpoint,
      getToken: async () => "token",
      wait: async () => undefined,
      fetch: fakeServer(
        {
          ...handshake,
          "tools/call": () => ({ task: { taskId: "resp_1", status: "working", pollInterval: 5000 } }),
          "tasks/get": () =>
            ++polls < 3
              ? { taskId: "resp_1", status: "working", statusMessage: "Analyzing your question..." }
              : { taskId: "resp_1", status: "completed", result: ANSWER },
        },
        sent,
      ),
    });

    const phases: string[] = [];
    const first = await client.ask("How many items?", undefined, undefined, (phase) => phases.push(phase));
    expect(phases).toEqual(["connecting", "thinking", "querying", "writing"]);
    expect(first).toEqual({ text: "**208** items", fabricUrl: DEEP_LINK });
    expect(sent.map((message) => message.method)).toEqual([
      "initialize",
      "notifications/initialized",
      "tools/list",
      "tools/call",
      "tasks/get",
      "tasks/get",
      "tasks/get",
    ]);
    expect(sent[3].params).toMatchObject({
      name: "DataAgent_Atlas_Scout",
      arguments: { userQuestion: "How many items?" },
      task: { ttl: 600_000 },
    });
    expect(sent[3].headers).toMatchObject({ Authorization: "Bearer token", "MCP-Protocol-Version": "2025-06-18" });

    polls = 2;
    await client.ask("And for MSFlix?", { question: "How many items?", answer: first.text });
    expect(sent.filter((message) => message.method === "initialize")).toHaveLength(1);
    const followUp = sent.at(-2);
    expect(followUp?.method).toBe("tools/call");
    expect(String((followUp?.params.arguments as Record<string, unknown>).userQuestion)).toContain(
      "Follow-up question: And for MSFlix?",
    );
  });

  it("reads the result with tasks/result, and accepts direct answers from servers without tasks", async () => {
    const sent: Sent[] = [];
    const viaResult = createScoutClient({
      endpoint,
      getToken: async () => "token",
      wait: async () => undefined,
      fetch: fakeServer(
        {
          ...handshake,
          "tools/call": () => ({ task: { taskId: "resp_2", status: "working" } }),
          "tasks/get": () => ({ taskId: "resp_2", status: "completed" }),
          "tasks/result": () => ANSWER,
        },
        sent,
      ),
    });
    await expect(viaResult.ask("Q")).resolves.toEqual({ text: "**208** items", fabricUrl: DEEP_LINK });
    expect(sent.at(-1)?.method).toBe("tasks/result");

    const direct = createScoutClient({
      endpoint,
      getToken: async () => "token",
      fetch: fakeServer({ ...handshake, "tools/call": () => ANSWER }),
    });
    await expect(direct.ask("Q")).resolves.toMatchObject({ text: "**208** items" });
  });

  it("surfaces failed tasks, protocol errors and access errors clearly", async () => {
    const failing = createScoutClient({
      endpoint,
      getToken: async () => "token",
      wait: async () => undefined,
      fetch: fakeServer({
        ...handshake,
        "tools/call": () => ({ task: { taskId: "resp_3", status: "working" } }),
        "tasks/get": () => ({ taskId: "resp_3", status: "failed", statusMessage: "The data source is unavailable." }),
      }),
    });
    await expect(failing.ask("Q")).rejects.toThrow("Atlas Scout could not answer: The data source is unavailable.");

    const protocolError = createScoutClient({
      endpoint,
      getToken: async () => "token",
      fetch: async (_url, init) => {
        const { id } = JSON.parse(String(init?.body)) as { id: number };
        return new Response(JSON.stringify({ jsonrpc: "2.0", id, error: { code: -32603, message: "Agent unavailable" } }));
      },
    });
    await expect(protocolError.ask("Q")).rejects.toThrow("Atlas Scout request failed: Agent unavailable");

    const forbidden = createScoutClient({
      endpoint,
      getToken: async () => "token",
      fetch: async () => new Response("denied", { status: 403 }),
    });
    await expect(forbidden.ask("Q")).rejects.toMatchObject({ status: 403, message: expect.stringMatching(/access/) });
  });

  it("opens a new session after a failed handshake", async () => {
    let attempts = 0;
    const server = fakeServer({ ...handshake, "tools/call": () => ANSWER });
    const client = createScoutClient({
      endpoint,
      getToken: async () => "token",
      fetch: async (url, init) => {
        const { method } = JSON.parse(String(init?.body)) as { method: string };
        if (method === "initialize" && ++attempts === 1) return new Response("busy", { status: 503 });
        return server(url, init);
      },
    });
    await expect(client.ask("Q")).rejects.toMatchObject({ status: 503 });
    await expect(client.ask("Q")).resolves.toMatchObject({ text: "**208** items" });
    expect(attempts).toBe(2);
  });
});

describe("Atlas Scout stop and timeout", () => {
  it("cancels the task when the user stops", async () => {
    const sent: Sent[] = [];
    const controller = new AbortController();
    const client = createScoutClient({
      endpoint,
      getToken: async () => "token",
      wait: async (_milliseconds, signal) => {
        controller.abort();
        if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      },
      fetch: fakeServer(
        {
          ...handshake,
          "tools/call": () => ({ task: { taskId: "resp_4", status: "working" } }),
          "tasks/cancel": () => ({ taskId: "resp_4", status: "cancelled" }),
        },
        sent,
      ),
    });
    await expect(client.ask("Q", undefined, controller.signal)).rejects.toMatchObject({ name: "AbortError" });
    await vi.waitFor(() =>
      expect(sent.some((message) => message.method === "tasks/cancel" && message.params.taskId === "resp_4")).toBe(true),
    );
  });

  it("cancels a task that runs past the timeout", async () => {
    const sent: Sent[] = [];
    const client = createScoutClient({
      endpoint,
      getToken: async () => "token",
      wait: async () => undefined,
      timeoutMs: -1,
      fetch: fakeServer(
        {
          ...handshake,
          "tools/call": () => ({ task: { taskId: "resp_5", status: "working" } }),
          "tasks/cancel": () => ({ taskId: "resp_5", status: "cancelled" }),
        },
        sent,
      ),
    });
    await expect(client.ask("Q")).rejects.toThrow("did not answer in time");
    await vi.waitFor(() => expect(sent.some((message) => message.method === "tasks/cancel")).toBe(true));
  });
});

describe("Atlas Scout markdown", () => {
  it("parses headings, lists, tables and code blocks", () => {
    const blocks = parseScoutMarkdown(
      "## Scorecard\nTwo workspaces.\n\n| Workspace | Score |\n|---|---:|\n| Sales | 82 |\n\n1. Fix labels\n2. Add owners\n\n```sql\nSELECT 1\n```",
    );
    expect(blocks).toEqual([
      { kind: "heading", level: 2, text: "Scorecard" },
      { kind: "paragraph", text: "Two workspaces." },
      { kind: "table", header: ["Workspace", "Score"], rows: [["Sales", "82"]] },
      {
        kind: "list",
        ordered: true,
        items: [
          { text: "Fix labels", ordered: true, number: 1, children: [] },
          { text: "Add owners", ordered: true, number: 2, children: [] },
        ],
      },
      { kind: "code", language: "sql", text: "SELECT 1" },
    ]);
  });

  it("nests indented lists, renumbers items split by blank lines and drops step labels", () => {
    const blocks = parseScoutMarkdown(
      "Audit\n\n1. Missing labels\n   - Evidence: 12 items\n   - Priority: High\n\n1. Orphan items\n   - Action: assign owners\n\n**Recommend:**\nDone.",
    );
    expect(blocks).toEqual([
      {
        kind: "list",
        ordered: true,
        items: [
          {
            text: "Missing labels",
            ordered: true,
            number: 1,
            children: [
              { text: "Evidence: 12 items", ordered: false, children: [] },
              { text: "Priority: High", ordered: false, children: [] },
            ],
          },
          {
            text: "Orphan items",
            ordered: true,
            number: 2,
            children: [{ text: "Action: assign owners", ordered: false, children: [] }],
          },
        ],
      },
      { kind: "paragraph", text: "Done." },
    ]);
  });

  it("splits label/value list items", () => {
    expect(splitScoutLabel("**Priority:** High")).toEqual({ label: "Priority", value: "High" });
    expect(splitScoutLabel("Evidence: 2 / 83 endorsed")).toEqual({ label: "Evidence", value: "2 / 83 endorsed" });
    expect(splitScoutLabel("Fix labels on Sales")).toBeNull();
  });

  it("keeps markup as plain text segments", () => {
    expect(parseScoutInline("<b>x</b> **bold** and `code`")).toEqual([
      { kind: "text", text: "<b>x</b> " },
      { kind: "strong", text: "bold" },
      { kind: "text", text: " and " },
      { kind: "code", text: "code" },
    ]);
  });
});

describe("Atlas Scout rich rendering helpers", () => {
  it("classifies percentages, statuses and numbers", () => {
    expect(classifyScoutCell("82%")).toEqual({ kind: "percent", value: 82, text: "82%" });
    expect(classifyScoutCell("140 %")).toMatchObject({ kind: "percent", value: 100 });
    expect(classifyScoutCell("**Failed**")).toEqual({ kind: "status", tone: "failing", text: "Failed" });
    expect(classifyScoutCell("Certified")).toMatchObject({ kind: "status", tone: "healthy" });
    expect(classifyScoutCell("1,204")).toEqual({ kind: "number", text: "1,204" });
    expect(classifyScoutCell("Sales Lakehouse")).toEqual({ kind: "text", text: "Sales Lakehouse" });
  });

  it("renders 0-100 scores as gauges only under score-like headers", () => {
    expect(classifyScoutCell("72", "Health score")).toEqual({ kind: "percent", value: 72, text: "72" });
    expect(classifyScoutCell("72", "Items")).toEqual({ kind: "number", text: "72" });
    expect(classifyScoutCell("640", "Score")).toEqual({ kind: "number", text: "640" });
  });

  it("tokenizes SQL keywords, strings and numbers", () => {
    expect(tokenizeSql("SELECT TOP 5 name FROM items WHERE state = 'Failed'")).toEqual([
      { kind: "keyword", text: "SELECT" },
      { kind: "text", text: " " },
      { kind: "keyword", text: "TOP" },
      { kind: "text", text: " " },
      { kind: "number", text: "5" },
      { kind: "text", text: " name " },
      { kind: "keyword", text: "FROM" },
      { kind: "text", text: " items " },
      { kind: "keyword", text: "WHERE" },
      { kind: "text", text: " state = " },
      { kind: "string", text: "'Failed'" },
    ]);
  });
});

describe("scoutLineage", () => {
  const header = ["Source", "Source type", "Relation", "Target", "Target type", "Broken", "Target health", "Failed runs (14d)"];

  it("ignores tables without source and target columns", () => {
    expect(scoutLineage(["Workspace", "Score"], [["Sales", "80"]])).toBeNull();
  });

  it("lays out edges in layers and keeps items with the same name but different types apart", () => {
    const graph = scoutLineage(header, [
      ["LH_Sales", "Lakehouse", "SQL endpoint", "LH_Sales", "SQLEndpoint", "0", "unknown", "0"],
      ["LH_Sales", "SQLEndpoint", "Direct Lake", "**Sales Model**", "SemanticModel", "1", "failing", "3"],
    ])!;
    expect(graph.nodes.map((node) => [node.label, node.type, node.layer])).toEqual([
      ["LH_Sales", "Lakehouse", 0],
      ["LH_Sales", "SQLEndpoint", 1],
      ["Sales Model", "SemanticModel", 2],
    ]);
    expect(graph.edges[1].broken).toBe(true);
    expect(graph.nodes[2].tone).toBe("failing");
    expect(graph.layers).toBe(3);
  });

  it("survives cycles and deduplicates repeated edges", () => {
    const graph = scoutLineage(header, [
      ["LH", "Lakehouse", "notebook reads", "NB", "Notebook", "0", "unknown", "0"],
      ["NB", "Notebook", "writes", "LH", "Lakehouse", "0", "unknown", "0"],
      ["NB", "Notebook", "writes", "LH", "Lakehouse", "0", "unknown", "0"],
    ])!;
    expect(graph.edges).toHaveLength(2);
    expect(graph.nodes.map((node) => node.layer)).toEqual([0, 1]);
  });
});

describe("Scout markdown tables", () => {
  it("parses tables written without leading and trailing pipes", () => {
    const blocks = parseScoutMarkdown("Lineage:\nSource | Relation | Target\n--- | --- | ---\nLH | writes | SM\nSM | binds | RP\n\nDone.");
    expect(blocks[1]).toEqual({ kind: "table", header: ["Source", "Relation", "Target"], rows: [["LH", "writes", "SM"], ["SM", "binds", "RP"]] });
    expect(blocks[2]).toEqual({ kind: "paragraph", text: "Done." });
  });
});
