import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return NextResponse.json(
      { status: "disconnected" },
      { status: 503 }
    );
  }

  return NextResponse.json({
    status: "healthy",
  });
}
