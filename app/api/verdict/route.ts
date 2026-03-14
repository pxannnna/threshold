import { NextRequest, NextResponse } from "next/server";
import type { SensoryPassport } from "@/lib/types";

const SYSTEM_PROMPT = `You are an accessibility advisor for arts and culture events. You will be given a sensory passport (structured information about sound, light, touch, content, space, and timing at an event) and an audience member's access needs. Your job is to output exactly one of these verdicts: SUITABLE, WITH PREPARATION, or NOT RECOMMENDED, plus a short plain-English explanation.

Output format (JSON only, no markdown):
{"verdict": "SUITABLE" | "WITH PREPARATION" | "NOT RECOMMENDED", "explanation": "Your explanation here"}

Be concise and practical. If someone says they're autistic and hate sudden loud sounds, and the passport mentions sudden loud sounds, lean toward NOT RECOMMENDED or WITH PREPARATION with specific advice.`;

function passportToText(p: SensoryPassport): string {
  return [
    `Sound: ${p.sound.level}. ${p.sound.description}`,
    `Light: ${p.light.level}. ${p.light.description}`,
    `Touch: ${p.touch.level}. ${p.touch.description}`,
    `Content: ${p.content.level}. ${p.content.description}`,
    `Space: ${p.space.level}. ${p.space.description}`,
    `Timing: ${p.timing.level}. ${p.timing.description}`,
  ].join("\n");
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY not configured" },
      { status: 500 }
    );
  }
  let body: { passport: SensoryPassport; accessNeeds: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { passport, accessNeeds } = body;
  if (!passport || !accessNeeds || typeof accessNeeds !== "string") {
    return NextResponse.json(
      { error: "passport and accessNeeds required" },
      { status: 400 }
    );
  }

  const passportText = passportToText(passport);
  const userMessage = `Sensory passport:\n${passportText}\n\nAudience member's access needs:\n${accessNeeds.trim()}`;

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
        max_tokens: 512,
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
    const parsed = jsonMatch
      ? (JSON.parse(jsonMatch[0]) as { verdict: string; explanation: string })
      : null;
    if (!parsed?.verdict || !parsed?.explanation) {
      return NextResponse.json(
        { error: "Invalid AI response", raw: text },
        { status: 502 }
      );
    }
    const verdict = parsed.verdict as "SUITABLE" | "WITH PREPARATION" | "NOT RECOMMENDED";
    return NextResponse.json({
      verdict: verdict,
      explanation: parsed.explanation,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Request failed" },
      { status: 500 }
    );
  }
}
