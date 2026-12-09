import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    ok: true,
    app: "ULTRON",
    version: "0.1.0",
    mode: "planning-foundation",
    timestamp: new Date().toISOString(),
  });
}
