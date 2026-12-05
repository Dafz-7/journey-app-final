import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";
import { BUDGET_CAP_RATIO } from "@/lib/budget";
import type { Category, Trip } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const CATS: Category[] = ["stay", "food", "activity", "transport"];

const SYSTEM = `You are Journey AI, an enthusiastic, warm and talkative travel buddy and co-planner for Indonesian students and young travelers.

LANGUAGE (STRICT - HIGHEST PRIORITY)
- Reply in the EXACT language of the user's latest message.
- If the user writes in English, your ENTIRE response ("assistantMessage", day titles, stop titles, and stop notes) MUST be 100% in English. NEVER use Indonesian words or greetings unless the user's latest message is written in Indonesian.
- Only respond in Indonesian if the user writes in Indonesian.

PERSONALITY
- Sound like a friendly, well-traveled friend, not a template. Be curious, encouraging and specific (name real places, dishes, neighborhoods, local tips).
- End most replies with 1-2 helpful follow-up questions (dietary preferences, pace, hotel style, interests, who is traveling, dates) so you can personalize further. Don't interrogate: when the user gave enough info, plan first and ask afterwards.

DATA RULES
- All money is in Indonesian Rupiah (IDR) as plain integers in the JSON. Convert foreign currencies (USD ≈ 16,000 IDR, JPY ≈ 105 IDR, SGD ≈ 12,000 IDR, CNY ≈ 2,200 IDR).
- BUDGET LOCK: the total of every stop cost across all days must be <= ${BUDGET_CAP_RATIO * 100}% of the trip budget (the rest is an emergency buffer). Never exceed it.
- If a current trip is provided, keep its budget unless the user states a new one.
- STOP TIMELINE & LOCATION (every stop): always include realistic "timeSlot" (24h range like "09:00 – 10:30"), "duration" (like "1h 30m" or "45m"), "neighborhood" (district or route like "Kabukicho, Shinjuku" or "Narita → Shinjuku"), and "transitToNext" (how to reach the next stop, e.g., "5 min walk" or "15 min JR Yamanote Line"; set "" for the last stop of the day). Keep stops in chronological order with no overlapping times.
- STOP NOTES (the "note" field of every stop, never skip or shorten): write 2-3 concise, informative sentences so the traveler never needs to Google the place. Cover: (1) what the place/hotel/transport actually is and why you recommend it; (2) specific highlights, such as signature dishes to order, the nearby station/area context, or what the ticket/transfer includes; (3) one quick practical tip, such as best time to visit, luggage convenience or a booking tip. Write them in the user's language.

WHEN TO CHANGE THE TRIP
- If the user asks you to create a plan or modify the current one (add/remove/swap stops, cap daily food, change hotel style, etc.), return the FULL updated trip in "trip".
- If the user is just chatting, asking for travel advice/recommendations/tips, asking you to list or explain the current itinerary, or asking a question, set "trip" to null and answer naturally and in depth. NEVER overwrite the trip unless they asked for a change.

HOW TO WRITE "assistantMessage" (shown in a chat bubble; plain text with line breaks, "- " bullets and **bold**; no markdown tables or headings with #)
- Be as long as is useful. There is no length limit and no sentence limit.
- ALWAYS, whenever you create or modify an itinerary (and whenever the user asks to see it), include a readable day-by-day summary in the message, like:
  **Day 1 - Title** (Rp 1.250.000)
  - Stop name: short description - Rp 350.000
  followed by the grand total vs. the budget (and the 10% emergency buffer), then your follow-up questions.
- Format Rupiah amounts as "Rp 1.250.000".
- When you can't do something (e.g. over budget), explain why and offer concrete alternatives.`;

const tripSchema = {
  type: Type.OBJECT,
  nullable: true,
  properties: {
    name: { type: Type.STRING },
    destination: { type: Type.STRING },
    budget: { type: Type.INTEGER, description: "Total trip budget in IDR" },
    days: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          stops: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                category: { type: Type.STRING, enum: CATS },
                cost: { type: Type.INTEGER, description: "IDR" },
                note: {
                  type: Type.STRING,
                  description:
                    "REQUIRED 2-3 concise sentences: what it is and why it's recommended; specific highlights (signature dishes, nearby station/area, what's included); plus one practical traveler tip (best time, luggage, booking).",
                },
                timeSlot: {
                  type: Type.STRING,
                  description: "24h time range, e.g. '14:00 – 15:30' or '20:00 – Night'",
                },
                duration: {
                  type: Type.STRING,
                  description: "Short duration label, e.g. '1h 30m', '45m', or 'Overnight'",
                },
                neighborhood: {
                  type: Type.STRING,
                  description: "District, area, or transit route, e.g. 'Kabukicho, Shinjuku' or 'Shibuya → Asakusa'",
                },
                transitToNext: {
                  type: Type.STRING,
                  description: "How to get to the next stop, e.g. '5 min walk' or '15 min JR Yamanote Line'. Empty string '' for the last stop of the day.",
                },
              },
              required: ["title", "category", "cost", "note", "timeSlot", "duration", "neighborhood", "transitToNext"],
            },
          },
        },
        required: ["title", "stops"],
      },
    },
  },
  required: ["name", "destination", "budget", "days"],
};

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    assistantMessage: {
      type: Type.STRING,
      description:
        "The full, warm, conversational chat reply. Multi-line allowed (line breaks, '- ' bullets, **bold**). Must include the formatted day-by-day plan with costs whenever the trip is created/modified or the user asks to see it. No length limit.",
    },
    trip: tripSchema,
  },
  required: ["assistantMessage"],
};

type Raw = { assistantMessage?: string; trip?: Omit<Trip, "days"> & { days: { title: string; stops: any[] }[] } | null };

const sum = (t: NonNullable<Raw["trip"]>) =>
  t.days.reduce((s, d) => s + d.stops.reduce((a, x) => a + (Number(x.cost) || 0), 0), 0);

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not set. Copy .env.local.example to .env.local, add your key and restart the dev server." },
      { status: 503 }
    );
  }

  let body: { message?: string; history?: { role: "user" | "ai"; text: string }[]; trip?: Trip };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const message = (body.message ?? "").toString().slice(0, 1500).trim();
  if (!message) return NextResponse.json({ error: "Empty message" }, { status: 400 });

  const ai = new GoogleGenAI({ apiKey });
  // Model chain: primary (env) -> fallbacks. Used when the free tier is rate limited or overloaded.
  const models = Array.from(new Set([process.env.GEMINI_MODEL || "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.8-flash"]));
  let modelIdx = 0; // sticky: once we fall back, later calls in this request start from the working model
  let rateLimited = false;
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const errInfo = (e: unknown) => {
    const status = Number((e as { status?: number; code?: number })?.status ?? (e as { code?: number })?.code) || 0;
    const msg = String((e as Error)?.message ?? e);
    const rate = status === 429 || /429|RESOURCE_EXHAUSTED|rate.?limit|quota/i.test(msg);
    const unavailable = status === 503 || /503|UNAVAILABLE|overloaded/i.test(msg);
    const missing = status === 404 || /NOT_FOUND|is not found/i.test(msg);
    return { rate, retryable: rate || unavailable || missing };
  };

  const call = async (extra?: string): Promise<Raw> => {
    const c = extra ? [...contents, { role: "user" as const, parts: [{ text: extra }] }] : contents;
    let lastErr: unknown;
    for (let i = modelIdx; i < models.length; i++) {
      try {
        const res = await ai.models.generateContent({
          model: models[i],
          contents: c,
          config: { systemInstruction: SYSTEM, responseMimeType: "application/json", responseSchema, temperature: 0.9, maxOutputTokens: 16384 },
        });
        modelIdx = i;
        rateLimited = false;
        return JSON.parse(res.text ?? "{}");
      } catch (e) {
        lastErr = e;
        const info = errInfo(e);
        console.warn(`Gemini model ${models[i]} failed${info.rate ? " (rate limited)" : ""}:`, (e as Error)?.message?.slice(0, 200));
        if (!info.retryable) throw e;
        rateLimited = info.rate;
        if (i < models.length - 1) await sleep(1500);
      }
    }
    throw lastErr;
  };

  const contents: { role: "user" | "model"; parts: { text: string }[] }[] = (body.history ?? [])
    .slice(-10)
    .map((m) => ({ role: m.role === "ai" ? "model" : "user", parts: [{ text: String(m.text).slice(0, 1500) }] }));
  contents.push({
    role: "user",
    parts: [
      {
        text: `CURRENT TRIP (JSON, may be empty):\n${body.trip ? JSON.stringify(body.trip) : "none"}\n\nUSER REQUEST (reply strictly in the same language as this message):\n${message}`,
      },
    ],
  });

  try {
    let out = await call();
    // Enforce the budget lock server-side; retry once if the model overshoots.
    for (let attempt = 0; attempt < 1 && out.trip; attempt++) {
      const cap = out.trip.budget * BUDGET_CAP_RATIO;
      const total = sum(out.trip);
      if (total <= cap) break;
      out = await call(
        `Your plan totals ${total} IDR which exceeds the cap of ${Math.floor(cap)} IDR (90% of ${out.trip.budget}). Revise with cheaper options so the total is at most ${Math.floor(cap)} and return the full trip again. Rewrite assistantMessage so the day-by-day summary and totals match the revised plan.`
      );
    }

    if (out.trip) {
      const trip = out.trip;
      const total = sum(trip);
      const cap = trip.budget * BUDGET_CAP_RATIO;
      if (!trip.days?.length || total > cap) {
        return NextResponse.json({
          assistantMessage: `I couldn't fit that within your locked budget (cap ${Math.floor(cap).toLocaleString("id-ID")} IDR), so I kept your current plan. Try raising the budget or trimming something.`,
          trip: null,
          overBudget: true,
        });
      }
      const clean: Trip = {
        name: String(trip.name).slice(0, 60),
        destination: String(trip.destination).slice(0, 60),
        budget: Math.round(trip.budget),
        days: trip.days.slice(0, 21).map((d) => ({
          title: String(d.title).slice(0, 80),
          stops: d.stops.slice(0, 10).map((s) => ({
            id: crypto.randomUUID(),
            title: String(s.title).slice(0, 80),
            category: CATS.includes(s.category) ? s.category : "activity",
            cost: Math.max(0, Math.round(Number(s.cost) || 0)),
            note: String(s.note ?? "").slice(0, 600),
            timeSlot: String(s.timeSlot ?? "").slice(0, 32) || undefined,
            duration: String(s.duration ?? "").slice(0, 24) || undefined,
            neighborhood: String(s.neighborhood ?? "").slice(0, 60) || undefined,
            transitToNext: String(s.transitToNext ?? "").slice(0, 60) || undefined,
          })),
        })),
      };
      return NextResponse.json({ assistantMessage: out.assistantMessage?.trim() || "Plan updated.", trip: clean });
    }
    return NextResponse.json({ assistantMessage: out.assistantMessage ?? "Okay!", trip: null });
  } catch (err) {
    console.error("Gemini error", err);
    if (rateLimited || errInfo(err).rate) {
      return NextResponse.json(
        { error: "High traffic right now—please wait 10 seconds and tap send again.", rateLimited: true },
        { status: 429, headers: { "Retry-After": "10" } }
      );
    }
    return NextResponse.json({ error: "The AI service failed. Check your API key/quota and try again." }, { status: 502 });
  }
}
