/**
 * Client for the resume RAG API (FastAPI, rag_resume_llm).
 *
 * POST {API_URL}/ with {"question": "..."} streams Server-Sent Events:
 *   event: delta   data: <JSON string: next chunk of the Answer JSON text>
 *   event: usage   data: {"prompt_tokens": n, "completion_tokens": n, "total_tokens": n}
 *   event: answer  data: <complete, validated Answer JSON>
 *   event: error   data: {"error": "...", "detail": "..."}
 *
 * POST {API_URL}/match with multipart field "file" (PDF, TXT or MD job description) streams:
 *   event: usage   data: <Usage JSON>
 *   event: match   data: <JobMatch JSON>
 *   event: error   data: {"error": "...", "detail": "..."}
 */

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  /** Tokens the LLM used to produce this assistant message. */
  usage?: Usage;
  /** A job description the user attached; `file` is kept so the match can be retried. */
  attachment?: { name: string; size: number; file?: File };
  /** Result of matching the resume against the attached job description. */
  match?: JobMatch;
}

/** One JD requirement assessed against the resume (mirrors models/job_match.py). */
export interface Requirement {
  requirement: string;
  importance: "must_have" | "nice_to_have";
  required_years: number | null;
  evidence: string;
  status: "met" | "partial" | "missing";
}

/** Resume vs job description result (mirrors models/job_match.py JobMatch). */
export interface JobMatch {
  document_type: "job_description" | "resume" | "other";
  job_title: string | null;
  company: string | null;
  requirements: Requirement[];
  positives: string[];
  summary: string;
  negatives: string[];
  match_percentage: number;
}

export const JD_ACCEPT = ".pdf,.txt,.md";
export const JD_MAX_BYTES = 5 * 1024 * 1024;

/** Tokens used by one LLM call (mirrors models/usage.py). */
export interface Usage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

/** The Answer JSON the API returns (mirrors models/answer.py). */
export interface Answer {
  role: "assistant";
  answer: string;
}

export type ReplyEvent =
  | { type: "text"; text: string } // full answer text so far
  | { type: "usage"; usage: Usage }
  | { type: "done"; answer: Answer };

const API_URL = process.env.NEXT_PUBLIC_RESUME_API_URL ?? "http://localhost:8000";

export async function* streamReply(
  history: ChatMessage[],
  signal?: AbortSignal,
): AsyncGenerator<ReplyEvent> {
  const question = history.filter((m) => m.role === "user").at(-1)?.content ?? "";

  const res = await fetch(`${API_URL}/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
    signal,
  });
  await checkResponse(res);

  let json = ""; // Answer JSON received so far
  let shown = "";

  for await (const { event, data } of readEvents(res)) {
    if (event === "delta") {
      json += JSON.parse(data) as string;
      const text = partialAnswer(json);
      if (text !== shown) {
        shown = text;
        yield { type: "text", text };
      }
    } else if (event === "usage") {
      yield { type: "usage", usage: JSON.parse(data) as Usage };
    } else if (event === "answer") {
      yield { type: "done", answer: JSON.parse(data) as Answer };
      return;
    } else if (event === "error") {
      throw new Error((JSON.parse(data) as { error: string }).error);
    }
  }
  throw new Error("The connection closed before the answer was complete.");
}

export type MatchEvent = { type: "usage"; usage: Usage } | { type: "done"; match: JobMatch };

/** Upload a job description and stream the resume-vs-JD match result. */
export async function* streamMatch(file: File, signal?: AbortSignal): AsyncGenerator<MatchEvent> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_URL}/match`, { method: "POST", body: form, signal });
  await checkResponse(res);

  for await (const { event, data } of readEvents(res)) {
    if (event === "usage") {
      yield { type: "usage", usage: JSON.parse(data) as Usage };
    } else if (event === "match") {
      yield { type: "done", match: JSON.parse(data) as JobMatch };
      return;
    } else if (event === "error") {
      throw new Error((JSON.parse(data) as { error: string }).error);
    }
  }
  throw new Error("The connection closed before the match was complete.");
}

/** Plain-text version of a match result, used for Copy. */
export function matchToText(m: JobMatch): string {
  const role = [m.job_title, m.company].filter(Boolean).join(" at ") || "this role";
  return [
    `Resume match for ${role}: ${m.match_percentage}%`,
    m.summary,
    "Positives:",
    ...m.positives.map((p) => `- ${p}`),
    "Negatives:",
    ...(m.negatives.length ? m.negatives.map((n) => `- ${n}`) : ["- None found"]),
  ].join("\n");
}

/** Throw a readable error for a failed request, using the API's {"detail": "..."} if present. */
async function checkResponse(res: Response): Promise<void> {
  if (res.ok && res.body) return;
  let detail = "";
  try {
    const body = (await res.json()) as { detail?: unknown };
    if (typeof body.detail === "string") detail = body.detail;
  } catch {
    // not JSON
  }
  throw new Error(detail || `The resume API answered with HTTP ${res.status}.`);
}

/** Yield each Server-Sent Event in a streaming response. */
async function* readEvents(res: Response): AsyncGenerator<{ event: string; data: string }> {
  const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) return;
    buffer += value;
    // SSE events are separated by a blank line.
    let end: number;
    while ((end = buffer.indexOf("\n\n")) >= 0) {
      yield parseEvent(buffer.slice(0, end));
      buffer = buffer.slice(end + 2);
    }
  }
}

function parseEvent(raw: string): { event: string; data: string } {
  let event = "message";
  const data: string[] = [];
  for (const line of raw.split("\n")) {
    if (line.startsWith("event:")) event = line.slice(6).trim();
    else if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
  }
  return { event, data: data.join("\n") };
}

/**
 * Read the value of "answer" from Answer JSON that may still be incomplete,
 * e.g. `{"role":"assistant","answer":"He worked at Net` -> `He worked at Net`.
 */
function partialAnswer(json: string): string {
  const start = json.match(/"answer"\s*:\s*"/);
  if (!start || start.index === undefined) return "";

  let out = "";
  for (let i = start.index + start[0].length; i < json.length; i++) {
    const ch = json[i];
    if (ch === '"') break; // end of the string value
    if (ch !== "\\") {
      out += ch;
      continue;
    }
    const next = json[i + 1];
    if (next === undefined) break; // escape not fully received yet
    if (next === "u") {
      const hex = json.slice(i + 2, i + 6);
      if (hex.length < 4) break;
      out += String.fromCharCode(parseInt(hex, 16));
      i += 5;
    } else {
      out += ({ n: "\n", t: "\t", r: "\r", b: "\b", f: "\f" } as Record<string, string>)[next] ?? next;
      i += 1;
    }
  }
  return out;
}
