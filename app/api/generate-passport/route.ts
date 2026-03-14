import { NextRequest, NextResponse } from "next/server";
import type { SensoryPassport, SensoryLevel } from "@/lib/types";
import { savePassport } from "@/lib/store";

const SYSTEM_PROMPT = `You are an accessibility consultant for arts and culture. You will be given text about an event (script, description, or similar). Your job is to produce a sensory passport: a structured assessment of the event across six categories.

Categories and levels:
- Sound: LOW / MEDIUM / HIGH / EXTREME (consider sudden noises, volume, silence, music, dialogue)
- Light: LOW / MEDIUM / HIGH / EXTREME (consider strobe, dimming, bright lights, natural light)
- Touch: LOW / MEDIUM / HIGH / EXTREME (consider audience participation, tactile elements, immersive elements)
- Content: LOW / MEDIUM / HIGH / EXTREME (consider themes: violence, grief, strong language, etc.)
- Space: LOW / MEDIUM / HIGH / EXTREME (consider crowd density, seating, ease of exit, accessibility)
- Timing: LOW / MEDIUM / HIGH / EXTREME (consider interval, duration, pace)

Output ONLY valid JSON in this exact shape (no markdown, no code block):
{
  "sound": { "level": "LOW"|"MEDIUM"|"HIGH"|"EXTREME", "description": "Plain English, 1-2 sentences" },
  "light": { "level": "...", "description": "..." },
  "touch": { "level": "...", "description": "..." },
  "content": { "level": "...", "description": "..." },
  "space": { "level": "...", "description": "..." },
  "timing": { "level": "...", "description": "..." }
}

Be specific and practical. If the text doesn't mention something, infer reasonably (e.g. "unknown" or "typical for venue type") and say so in the description.`;

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "event";
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY not configured" },
      { status: 500 }
    );
  }
  let body: { title: string; venue: string; content: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { title, venue, content } = body;
  if (!title?.trim() || !venue?.trim() || !content?.trim()) {
    return NextResponse.json(
      { error: "title, venue, and content are required" },
      { status: 400 }
    );
  }

  const userMessage = `Event: ${title}\nVenue: ${venue}\n\nContent to analyse:\n${content.trim().slice(0, 80000)}`;

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-5",
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: userMessage }],
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("Anthropic API error", res.status, err);
      return NextResponse.json(
        { error: "AI service error", details: err },
        { status: 502 }
      );
    }

    const data = (await res.json()) as {
      content?: Array<{ type: string; text?: string }>;
    };
    const text =
      data.content?.find((c) => c.type === "text")?.text?.trim() || "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: "Invalid AI response", raw: text },
        { status: 502 }
      );
    }
    const parsed = JSON.parse(jsonMatch[0]) as Record<
      keyof SensoryPassport,
      { level: string; description: string }
    >;
    const levels: SensoryLevel[] = ["LOW", "MEDIUM", "HIGH", "EXTREME"];
    const toLevel = (s: string | undefined, fallback: SensoryLevel): SensoryLevel =>
      s && levels.includes(s as SensoryLevel) ? (s as SensoryLevel) : fallback;
    const passport: SensoryPassport = {
      sound: {
        level: toLevel(parsed.sound?.level, "MEDIUM"),
        description: parsed.sound?.description ?? "See event details.",
      },
      light: {
        level: toLevel(parsed.light?.level, "MEDIUM"),
        description: parsed.light?.description ?? "See event details.",
      },
      touch: {
        level: toLevel(parsed.touch?.level, "LOW"),
        description: parsed.touch?.description ?? "See event details.",
      },
      content: {
        level: toLevel(parsed.content?.level, "MEDIUM"),
        description: parsed.content?.description ?? "See event details.",
      },
      space: {
        level: toLevel(parsed.space?.level, "MEDIUM"),
        description: parsed.space?.description ?? "See event details.",
      },
      timing: {
        level: toLevel(parsed.timing?.level, "MEDIUM"),
        description: parsed.timing?.description ?? "See event details.",
      },
    };

    const id = slugify(title) + "-" + Date.now().toString(36);
    const date = new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    savePassport(id, title.trim(), venue.trim(), date, passport);

    return NextResponse.json({
      id,
      title: title.trim(),
      venue: venue.trim(),
      date,
      passport,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Request failed" },
      { status: 500 }
    );
  }
}
