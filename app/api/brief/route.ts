import { NextRequest, NextResponse } from "next/server";

type BriefInput = {
  idea?: string;
  duration?: number;
  style?: string;
};

export async function POST(request: NextRequest) {
  let body: BriefInput;

  try {
    body = (await request.json()) as BriefInput;
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const idea = body.idea?.trim();
  if (!idea || idea.length < 4) {
    return NextResponse.json({ error: "Please provide an idea with at least 4 characters." }, { status: 400 });
  }
  if (idea.length > 500) {
    return NextResponse.json({ error: "Idea must be 500 characters or fewer." }, { status: 400 });
  }

  const duration = Math.min(60, Math.max(15, Number(body.duration) || 25));
  const style = (body.style || "Animated").slice(0, 40);

  return NextResponse.json({
    ok: true,
    mode: "starter-template",
    brief: {
      title: idea.length > 64 ? idea.slice(0, 61) + "..." : idea,
      idea,
      format: "YouTube Short · 9:16",
      targetDurationSeconds: duration,
      visualStyle: style,
      stages: [
        { id: "research", label: "Research topic and angle", status: "planned" },
        { id: "script", label: "Write hook, script and CTA", status: "planned" },
        { id: "storyboard", label: "Create scene-by-scene storyboard", status: "planned" },
        { id: "assets", label: "Generate visual and audio assets", status: "blocked", note: "Provider integration required" },
        { id: "edit", label: "Assemble video and captions", status: "blocked", note: "Rendering worker required" },
        { id: "review", label: "Human review and approval", status: "approval-required" },
        { id: "publish", label: "Publish to YouTube", status: "approval-required" }
      ],
      notice: "This is a planning template, not an AI-generated script or finished video."
    }
  });
}
