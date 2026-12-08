import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createPollToken, getPollSecret } from "@/lib/poll-token";
import { analyzeSchema, type AnalysisStyle } from "@/lib/validation";
import { buildAnalysisPrompt } from "@/lib/analysis-prompt";
import { checkRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 30;

const MODEL = "gemini-3.8-flash";
const API = "https://generativelanguage.googleapis.com/v1beta/interactions";
const MAX_BODY_BYTES = 130_000;
const MAX_CLOCK_SKEW_SECONDS = 300;

type Submission = {
  bodyHash: string;
  expiresAt: number;
  result: { interactionId: string; pollToken: string; status: string };
};

// RM also deduplicates Meet events in its durable SQLite queue. This short-lived
// cache makes retries idempotent when they reach the same serverless instance.
const acceptedEvents = new Map<string, Submission>();

function noStore() {
  return { "Cache-Control": "no-store, max-age=0", Pragma: "no-cache" };
}

function unauthorized() {
  return NextResponse.json({ error: "Invalid or expired STABLOCITY signature." }, {
    status: 401,
    headers: noStore(),
  });
}

function verifySignature(timestamp: string, eventId: string, signature: string, rawBody: string, secret: string) {
  if (!/^\d{10}$/.test(timestamp)) return false;
  if (!/^[A-Za-z0-9:_-]{8,200}$/.test(eventId)) return false;
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(signature)) return false;
  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (!Number.isSafeInteger(age) || age > MAX_CLOCK_SKEW_SECONDS) return false;
  const expected = createHmac("sha256", secret)
    .update(timestamp + "." + eventId + "." + rawBody, "utf8")
    .digest("base64url");
  const suppliedBytes = Buffer.from(signature);
  const expectedBytes = Buffer.from(expected);
  return suppliedBytes.length === expectedBytes.length && timingSafeEqual(suppliedBytes, expectedBytes);
}

export async function POST(request: Request) {
  const integrationSecret = process.env.GHOST_WEBHOOK_SECRET?.trim() || "";
  if (Buffer.byteLength(integrationSecret, "utf8") < 32) {
    return NextResponse.json({ error: "G.H.O.S.T. internal integration is not configured." }, {
      status: 503,
      headers: noStore(),
    });
  }

  const timestamp = request.headers.get("x-stablocity-timestamp") || "";
  const eventId = request.headers.get("x-stablocity-event-id") || "";
  const signature = request.headers.get("x-stablocity-signature") || "";
  const rawBody = await request.text();

  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Meeting payload exceeds the size limit." }, {
      status: 413,
      headers: noStore(),
    });
  }
  if (!verifySignature(timestamp, eventId, signature, rawBody, integrationSecret)) {
    return unauthorized();
  }

  const limit = checkRateLimit(request, "internal-meet-analysis", 12, 15 * 60);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many internal meeting submissions. Retry later." }, {
      status: 429,
      headers: { ...noStore(), "Retry-After": String(limit.retryAfter) },
    });
  }

  const bodyHash = createHash("sha256").update(rawBody, "utf8").digest("hex");
  const now = Date.now();
  for (const [key, item] of acceptedEvents) {
    if (item.expiresAt <= now) acceptedEvents.delete(key);
  }
  const cached = acceptedEvents.get(eventId);
  if (cached) {
    if (cached.bodyHash !== bodyHash) {
      return NextResponse.json({ error: "This event ID was already used for a different payload." }, {
        status: 409,
        headers: noStore(),
      });
    }
    return NextResponse.json(cached.result, { headers: noStore() });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "The meeting payload must be valid JSON." }, {
      status: 400,
      headers: noStore(),
    });
  }

  const parsed = analyzeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({
      error: parsed.error.issues[0]?.message || "The meeting transcript is invalid.",
    }, {
      status: 400,
      headers: noStore(),
    });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const pollSecret = getPollSecret();
  if (!apiKey || !pollSecret) {
    return NextResponse.json({ error: "G.H.O.S.T. is not configured. Gemini and poll-signing secrets are required." }, {
      status: 503,
      headers: noStore(),
    });
  }

  const { transcript, title, style, outputLanguage } = parsed.data;
  const prompt = buildAnalysisPrompt({
    transcript,
    title,
    style: style as AnalysisStyle,
    outputLanguage,
  });

  try {
    const response = await fetch(API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
        "Api-Revision": "2026-05-20",
      },
      body: JSON.stringify({
        model: MODEL,
        input: prompt,
        background: true,
        store: true,
      }),
      signal: AbortSignal.timeout(25_000),
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("G.H.O.S.T. internal Meet analysis provider failure", {
        providerStatus: response.status,
        eventId,
      });
      return NextResponse.json({ error: "Gemini could not start the meeting analysis." }, {
        status: 502,
        headers: noStore(),
      });
    }

    const interaction = await response.json() as { id?: string; status?: string };
    if (typeof interaction.id !== "string" || !/^[A-Za-z0-9_-]{6,200}$/.test(interaction.id)) {
      return NextResponse.json({ error: "Gemini returned an invalid analysis task ID." }, {
        status: 502,
        headers: noStore(),
      });
    }

    const result = {
      interactionId: interaction.id,
      pollToken: createPollToken(interaction.id, pollSecret),
      status: interaction.status || "in_progress",
    };
    acceptedEvents.set(eventId, {
      bodyHash,
      expiresAt: now + 30 * 60 * 1000,
      result,
    });
    if (acceptedEvents.size > 500) {
      const oldest = acceptedEvents.keys().next().value;
      if (oldest) acceptedEvents.delete(oldest);
    }
    return NextResponse.json(result, { headers: noStore() });
  } catch {
    console.error("G.H.O.S.T. internal Meet analysis request failed", { eventId });
    return NextResponse.json({ error: "G.H.O.S.T. could not start the meeting analysis." }, {
      status: 502,
      headers: noStore(),
    });
  }
}
