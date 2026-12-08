import { NextResponse } from "next/server";

export const runtime = "nodejs";

const DEFAULT_MODEL = "gemini-2.5-flash";

export async function GET() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;

  if (!apiKey) {
    return NextResponse.json(
      {
        status: "unconfigured",
        provider: "gemini",
        model,
        error: "GEMINI_API_KEY no está configurada en las variables de entorno del servidor.",
      },
      { status: 503 }
    );
  }

  return NextResponse.json({
    status: "healthy",
    provider: "gemini",
    model,
  });
}
