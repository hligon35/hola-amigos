import {
  approvedLines,
  characters,
  events,
  localDialogue,
  type Cue,
  type Dialogue,
} from "../src/game/dialogue.ts";
import { missions } from "../src/game/content.ts";
export type Env = {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  AI?: {
    run: (
      model: string,
      input: Record<string, unknown>,
    ) => Promise<{ response?: string }>;
  };
  DIALOGUE_LIMITER?: {
    limit: (options: { key: string }) => Promise<{ success: boolean }>;
  };
  AI_ENABLED?: string;
  AI_MODEL?: string;
  APP_ORIGIN?: string;
};
const headers = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(self), geolocation=()",
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' blob:; media-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
};
function secure(response: Response) {
  const r = new Response(response.body, response);
  for (const [k, v] of Object.entries(headers)) r.headers.set(k, v);
  return r;
}
function json(data: unknown, status = 200) {
  return secure(
    Response.json(data, { status, headers: { "Cache-Control": "no-store" } }),
  );
}
function validCue(v: unknown): v is Cue {
  if (!v || typeof v !== "object") return false;
  const cue = v as Cue;
  return (
    Object.keys(cue).length === 4 &&
    events.includes(cue.event) &&
    characters.includes(cue.character) &&
    missions.some((m) => m.id === cue.mission) &&
    ["new", "learning", "confident"].includes(cue.streakBand)
  );
}
async function boundedJSON(request: Request): Promise<unknown> {
  if (!request.body) throw new Error("Empty");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > 512) throw new Error("Too large");
      chunks.push(value);
    }
  } finally {
    await reader.cancel();
  }
  const all = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    all.set(chunk, offset);
    offset += chunk.length;
  }
  return JSON.parse(new TextDecoder().decode(all));
}
export async function directDialogue(cue: Cue, env: Env): Promise<Dialogue> {
  const fallback = localDialogue(cue.event,undefined,cue.character);
  if (env.AI_ENABLED !== "true" || !env.AI) return fallback;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const choices = approvedLines(cue.event,cue.character);
    const result = await Promise.race([
      env.AI.run(env.AI_MODEL ?? "@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
        messages: [
          {
            role: "system",
            content:
              'You direct friendly characters in a beginner Spanish pet rescue game. Select exactly one approved line index (0, 1, or 2) and a natural pause in milliseconds (250 to 1800). Return JSON only: {"index":0,"delayMs":600}. Do not write dialogue, request information, or add fields.',
          },
          {
            role: "user",
            content: JSON.stringify({
              event: cue.event,
              character: cue.character,
              place: cue.mission,
              confidence: cue.streakBand,
              choices,
            }),
          },
        ],
        max_tokens: 60,
        temperature: 0.7,
      }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("Timeout")), 1600);
      }),
    ]);
    const data = JSON.parse(result.response ?? "{}");
    if (
      !Number.isInteger(data.index) ||
      data.index < 0 ||
      data.index >= choices.length ||
      !Number.isInteger(data.delayMs) ||
      data.delayMs < 250 ||
      data.delayMs > 1800
    )
      return fallback;
    return { line: choices[data.index], delayMs: data.delayMs, source: "ai" };
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/health")
      return request.method === "GET"
        ? json({
            ok: true,
            dialogue:
              env.AI_ENABLED === "true" && !!env.AI ? "ai-configured" : "local",
            version: "0.2.0",
          })
        : json({ error: "Method not allowed" }, 405);
    if (url.pathname === "/api/dialogue") {
      if (request.method !== "POST")
        return json({ error: "Method not allowed" }, 405);
      const origin = request.headers.get("Origin");
      if (origin && origin !== (env.APP_ORIGIN ?? url.origin))
        return json({ error: "Origin not allowed" }, 403);
      if (request.headers.get("Sec-Fetch-Site") === "cross-site")
        return json({ error: "Cross-site request not allowed" }, 403);
      if (!request.headers.get("Content-Type")?.startsWith("application/json"))
        return json({ error: "JSON required" }, 415);
      if (Number(request.headers.get("Content-Length") ?? 0) > 512)
        return json({ error: "Request too large" }, 413);
      let cue: unknown;
      try {
        cue = await boundedJSON(request);
      } catch {
        return json({ error: "Invalid request" }, 400);
      }
      if (!validCue(cue)) return json({ error: "Unsupported game event" }, 400);
      // The binding is mandatory for paid AI. Fail closed to local responses if absent.
      if (!env.DIALOGUE_LIMITER) return json(localDialogue(cue.event,undefined,cue.character));
      try {
        const limit = await env.DIALOGUE_LIMITER.limit({
          key: request.headers.get("CF-Connecting-IP") ?? "unknown",
        });
        if (!limit.success)
          return json({ error: "Please pause and try again" }, 429);
      } catch {
        return json(localDialogue(cue.event,undefined,cue.character));
      }
      return json(await directDialogue(cue, env));
    }
    if (url.pathname.startsWith("/api/"))
      return json({ error: "Not found" }, 404);
    if (!["GET", "HEAD"].includes(request.method))
      return json({ error: "Method not allowed" }, 405);
    const response = await env.ASSETS.fetch(request);
    const secured = secure(response);
    if (
      url.pathname === "/sw.js" ||
      url.pathname === "/index.html" ||
      !url.pathname.includes(".")
    )
      secured.headers.set("Cache-Control", "no-cache");
    return secured;
  },
};
