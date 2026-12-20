// Client for the Atlas Scout Fabric Data Agent through its MCP endpoint (JSON-RPC
// over streamable HTTP). Fabric retired the OpenAI Assistants-compatible endpoint
// in 2026. v1 calls the agent with the signed-in user's delegated token and no
// row-level filtering: every synchronized workspace is visible.

import { APP_VERSION } from "./release";

const PROTOCOL_VERSION = "2025-06-18";
const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FABRIC_PORTAL_HOST = /(^|\.)(fabric\.microsoft\.com|powerbi\.com)$/i;
const TASK_TTL_MS = 600_000;
const MIN_POLL_MS = 1_000;
const MAX_POLL_MS = 5_000;
// The endpoint keeps no conversation: a follow-up carries the previous exchange.
const CONTEXT_QUESTION_CHARS = 400;
const CONTEXT_ANSWER_CHARS = 1_500;

export type ScoutPhase = "connecting" | "thinking" | "querying" | "writing";

const PHASE_ORDER: readonly ScoutPhase[] = ["connecting", "thinking", "querying", "writing"];

export interface ScoutEndpoint {
  workspaceId: string;
  agentId: string;
}

export interface ScoutAnswer {
  text: string;
  /** This answer in the Fabric portal. */
  fabricUrl?: string;
}

/** Previous question and answer, sent with a follow-up question. */
export interface ScoutExchange {
  question: string;
  answer: string;
}

export class ScoutError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ScoutError";
  }
}

type Json = Record<string, unknown>;

function record(value: unknown): Json {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? (value as Json) : {};
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function clip(value: string, max: number): string {
  const flat = value.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

export function isScoutConfigured(endpoint: Partial<ScoutEndpoint>): endpoint is ScoutEndpoint {
  return GUID.test(endpoint.workspaceId ?? "") && GUID.test(endpoint.agentId ?? "");
}

export function scoutMcpUrl(endpoint: ScoutEndpoint): string {
  if (!isScoutConfigured(endpoint)) {
    throw new ScoutError("Atlas Scout is not configured.");
  }
  return `https://api.fabric.microsoft.com/v1/mcp/workspaces/${endpoint.workspaceId}/dataagents/${endpoint.agentId}/agent`;
}

/** Question sent to the agent; a follow-up carries the previous exchange. */
export function scoutQuestion(question: string, previous?: ScoutExchange): string {
  if (!previous) return question;
  return [
    "Context from the previous exchange in this conversation:",
    `Question: ${clip(previous.question, CONTEXT_QUESTION_CHARS)}`,
    `Answer: ${clip(previous.answer, CONTEXT_ANSWER_CHARS)}`,
    "",
    `Follow-up question: ${question}`,
  ].join("\n");
}

/** Link to an answer in the Fabric portal; any other host is dropped. */
export function scoutFabricUrl(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && FABRIC_PORTAL_HOST.test(url.hostname) ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

/** The tool that answers questions, and the name of its question argument. */
export function scoutTool(tools: unknown): { tool: string; argument: string } | undefined {
  for (const entry of Array.isArray(tools) ? tools : []) {
    const tool = record(entry);
    const schema = record(tool.inputSchema);
    const properties = record(schema.properties);
    const required = Array.isArray(schema.required)
      ? schema.required.filter((name): name is string => typeof name === "string")
      : [];
    const argument = [...required, ...Object.keys(properties)].find((name) => record(properties[name]).type === "string");
    if (typeof tool.name === "string" && tool.name && argument) return { tool: tool.name, argument };
  }
  return undefined;
}

/** Answer of a tools/call result. */
export function scoutAnswer(result: unknown): ScoutAnswer {
  const value = record(result);
  const answer = (Array.isArray(value.content) ? value.content : [])
    .map(record)
    .filter((part) => part.type === "text" && typeof part.text === "string")
    .map((part) => String(part.text))
    .join("\n\n")
    .trim();
  if (value.isError === true) {
    throw new ScoutError(answer ? `Atlas Scout could not answer: ${clip(answer, 300)}` : "Atlas Scout could not answer.");
  }
  const fabricUrl = scoutFabricUrl(record(value.structuredContent).deepLinkUrl);
  return { text: answer || "Atlas Scout returned no answer.", ...(fabricUrl ? { fabricUrl } : {}) };
}

/** Progress phase suggested by a task status message. */
export function scoutPhase(statusMessage: string | undefined, polls: number): ScoutPhase {
  if (statusMessage && /writ|summar|compos|format/i.test(statusMessage)) return "writing";
  if (statusMessage && /quer|sql|execut|retriev|fetch/i.test(statusMessage)) return "querying";
  return polls >= 2 ? "querying" : "thinking";
}

interface RpcReply {
  result?: unknown;
  error?: { message?: unknown };
}

/** JSON-RPC response with the given id, from a JSON body or a server-sent event stream. */
export function parseRpcResponse(body: string, id: number): RpcReply | undefined {
  const trimmed = body.trim();
  if (!trimmed) return undefined;
  const payloads =
    trimmed.startsWith("{") || trimmed.startsWith("[")
      ? [trimmed]
      : trimmed
          .replace(/\r\n?/g, "\n")
          .split("\n\n")
          .map((event) =>
            event
              .split("\n")
              .filter((line) => line.startsWith("data:"))
              .map((line) => line.slice("data:".length).trimStart())
              .join("\n"),
          )
          .filter(Boolean);
  for (const payload of payloads.reverse()) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(payload);
    } catch {
      continue;
    }
    for (const message of Array.isArray(parsed) ? parsed : [parsed]) {
      const reply = record(message);
      if (reply.id === id) return reply as RpcReply;
    }
  }
  return undefined;
}

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export interface ScoutClientOptions {
  endpoint: ScoutEndpoint;
  getToken: (signal?: AbortSignal) => Promise<string>;
  fetch?: FetchLike;
  wait?: (milliseconds: number, signal?: AbortSignal) => Promise<void>;
  /** Poll interval when the server suggests none. */
  pollIntervalMs?: number;
  timeoutMs?: number;
}

function abortableWait(milliseconds: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", cancel);
      resolve();
    }, milliseconds);
    const cancel = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal?.addEventListener("abort", cancel, { once: true });
  });
}

export function scoutErrorMessage(status: number, body: string): string {
  if (status === 401) return "Your session cannot call Atlas Scout. Sign in again and consent to DataAgent.Execute.All.";
  if (status === 403) return "You do not have access to the Atlas Scout Data Agent. Ask a workspace admin to share it with you.";
  if (status === 404) return "The Atlas Scout Data Agent was not found. Check that it is published in the configured workspace.";
  if (status === 429) return "Atlas Scout is throttled by Fabric capacity. Retry in a minute.";
  const detail = body.replace(/\s+/g, " ").trim().slice(0, 200);
  return `Atlas Scout request failed (${status})${detail ? `: ${detail}` : "."}`;
}

function taskFailure(task: Json): string {
  if (task.status === "cancelled") return "Atlas Scout cancelled the question.";
  if (task.status === "input_required") return "Atlas Scout needs more detail. Rephrase the question.";
  const message = text(task.statusMessage);
  return `Atlas Scout could not answer${message ? `: ${clip(message, 200)}` : "."}`;
}

interface Session {
  protocolVersion: string;
  sessionId?: string;
  tool: string;
  argument: string;
}

type Connection = Pick<Session, "protocolVersion" | "sessionId">;

export function createScoutClient(options: ScoutClientOptions) {
  const url = scoutMcpUrl(options.endpoint);
  const doFetch: FetchLike = options.fetch ?? ((input, init) => fetch(input, init));
  const wait = options.wait ?? abortableWait;
  const pollIntervalMs = options.pollIntervalMs ?? 2_000;
  // An item question (owner, health, impact, access, findings) runs 4-5 SQL steps of ~30 s each.
  const timeoutMs = options.timeoutMs ?? 300_000;
  let session: Promise<Session> | undefined;
  let nextId = 1;

  async function post(
    message: Json,
    connection: Partial<Connection>,
    signal?: AbortSignal,
  ): Promise<{ body: string; sessionId?: string }> {
    const token = await options.getToken(signal);
    const response = await doFetch(url, {
      method: "POST",
      signal,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "MCP-Protocol-Version": connection.protocolVersion ?? PROTOCOL_VERSION,
        ...(connection.sessionId ? { "Mcp-Session-Id": connection.sessionId } : {}),
      },
      body: JSON.stringify(message),
    });
    const body = await response.text().catch(() => "");
    if (!response.ok) {
      // A server that ended the session answers 404: the next question opens a new one.
      if (connection.sessionId && response.status === 404) session = undefined;
      throw new ScoutError(scoutErrorMessage(response.status, body), response.status);
    }
    return { body, sessionId: response.headers.get("mcp-session-id") ?? undefined };
  }

  async function request(
    method: string,
    params: Json,
    connection: Partial<Connection>,
    signal?: AbortSignal,
  ): Promise<{ result: Json; sessionId?: string }> {
    const id = nextId++;
    const { body, sessionId } = await post({ jsonrpc: "2.0", id, method, params }, connection, signal);
    const reply = parseRpcResponse(body, id);
    if (!reply) throw new ScoutError("Atlas Scout returned an unreadable response.");
    if (reply.error) {
      throw new ScoutError(`Atlas Scout request failed: ${clip(String(reply.error.message ?? "unknown error"), 200)}`);
    }
    return { result: record(reply.result), sessionId };
  }

  function connect(signal?: AbortSignal): Promise<Session> {
    session ??= (async () => {
      const initialized = await request(
        "initialize",
        {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: {},
          clientInfo: { name: "fabric-atlas-scout", version: APP_VERSION },
        },
        {},
        signal,
      );
      const connection: Connection = {
        protocolVersion: text(initialized.result.protocolVersion) ?? PROTOCOL_VERSION,
        ...(initialized.sessionId ? { sessionId: initialized.sessionId } : {}),
      };
      await post({ jsonrpc: "2.0", method: "notifications/initialized" }, connection, signal);
      const target = scoutTool((await request("tools/list", {}, connection, signal)).result.tools);
      if (!target) throw new ScoutError("The Atlas Scout Data Agent offers no question tool.");
      return { ...connection, ...target };
    })().catch((error: unknown) => {
      session = undefined;
      throw error;
    });
    return session;
  }

  async function ask(
    question: string,
    previous?: ScoutExchange,
    signal?: AbortSignal,
    onPhase?: (phase: ScoutPhase) => void,
  ): Promise<ScoutAnswer> {
    const content = question.trim();
    if (!content) throw new ScoutError("Ask Atlas Scout a question.");
    let reached = -1;
    const advance = (phase: ScoutPhase) => {
      const index = PHASE_ORDER.indexOf(phase);
      if (index > reached) {
        reached = index;
        onPhase?.(phase);
      }
    };
    advance("connecting");
    const current = await connect(signal);
    const created = await request(
      "tools/call",
      {
        name: current.tool,
        arguments: { [current.argument]: scoutQuestion(content, previous) },
        // Run as an MCP task: an answer can take minutes, and Stop cancels it.
        task: { ttl: TASK_TTL_MS },
      },
      current,
      signal,
    );
    const task = record(created.result.task);
    const taskId = text(task.taskId);
    if (!taskId) {
      // A server without task support answers the call directly.
      advance("writing");
      return scoutAnswer(created.result);
    }
    const cancel = () => {
      void request("tasks/cancel", { taskId }, current).catch(() => undefined);
    };
    signal?.addEventListener("abort", cancel, { once: true });
    try {
      advance("thinking");
      const deadline = Date.now() + timeoutMs;
      let state = task;
      for (let polls = 1; state.status === "working"; polls += 1) {
        if (Date.now() > deadline) {
          cancel();
          throw new ScoutError("Atlas Scout did not answer in time. Try a narrower question.");
        }
        const suggested = typeof state.pollInterval === "number" && state.pollInterval > 0 ? state.pollInterval : pollIntervalMs;
        await wait(Math.min(MAX_POLL_MS, Math.max(MIN_POLL_MS, suggested)), signal);
        state = (await request("tasks/get", { taskId }, current, signal)).result;
        advance(scoutPhase(text(state.statusMessage), polls));
      }
      if (state.status !== "completed") throw new ScoutError(taskFailure(state));
      advance("writing");
      const inline = record(state.result);
      return scoutAnswer(
        Array.isArray(inline.content) ? inline : (await request("tasks/result", { taskId }, current, signal)).result,
      );
    } finally {
      signal?.removeEventListener("abort", cancel);
    }
  }

  return { ask };
}

export type ScoutClient = ReturnType<typeof createScoutClient>;
