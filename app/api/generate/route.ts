import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

type Input = { idea?: string; duration?: number; style?: string };

export async function POST(request: NextRequest) {
  let body: Input;
  try {
    body = (await request.json()) as Input;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const idea = body.idea?.trim();
  if (!idea || idea.length < 4 || idea.length > 500) {
    return NextResponse.json({ error: "Idea must be between 4 and 500 characters." }, { status: 400 });
  }

  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;
  const baseUrl = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  if (!apiKey || !model) {
    return NextResponse.json({
      error: "AI is not configured yet. Add AI_API_KEY and AI_MODEL in Codespaces Secrets or your hosting environment. No key is stored in the browser."
    }, { status: 503 });
  }

  const duration = Math.min(30, Math.max(15, Number(body.duration) || 25));
  const style = (body.style || "Animated").slice(0, 40);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(50_000),
      body: JSON.stringify({
        model,
        temperature: 0.8,
        messages: [
          {
            role: "system",
            content: "You are ULTRON, an expert YouTube Shorts showrunner. Create production-ready, original short-form video scripts. Keep pacing visual, engaging, family-safe, and feasible for a small creator. Never claim assets have been generated."
          },
          {
            role: "user",
            content: `Create a complete YouTube Short production script for this idea: "${idea}".
Target duration: ${duration} seconds. Visual style: ${style}. Format: vertical 9:16.
Return these sections in Markdown:
1. Title and one-line concept
2. Strong first-2-second hook
3. Voiceover/dialogue with timestamps that fit the target duration
4. Scene-by-scene storyboard (timestamp, visual/action, camera, on-screen text, sound)
5. Asset checklist (images/video, voice, music, SFX)
6. Caption, 3-5 relevant hashtags, and CTA
7. Final quality checklist.
Make the timing add up to ${duration} seconds. Be specific, avoid filler, and do not invent factual claims.`
          }
        ]
      })
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = payload?.error?.message || `AI provider returned HTTP ${response.status}.`;
      return NextResponse.json({ error: detail }, { status: response.status === 429 ? 429 : 502 });
    }
    const script = payload?.choices?.[0]?.message?.content;
    if (typeof script !== "string" || !script.trim()) {
      return NextResponse.json({ error: "The AI provider returned an empty response." }, { status: 502 });
    }
    return NextResponse.json({ ok: true, script: script.trim(), model });
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI request failed.";
    return NextResponse.json({ error: message.includes("timeout") ? "AI request timed out. Try again." : "Could not reach the AI provider. Check your endpoint and try again." }, { status: 502 });
  }
}
