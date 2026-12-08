import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import classesData from "@/classes.json";

export const runtime = "nodejs";

const DEFAULT_MODEL = "gemini-2.5-flash";
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const PLANT_CLASSES: string[] = classesData;
const CLASS_SET = new Set<string>(PLANT_CLASSES);

interface PredictionResult {
  label: string;
  score: number;
}

interface PredictionResponse {
  prediction: string;
  confidence: number;
  all_results: PredictionResult[];
}

function clampScore(value: unknown): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return 0;
  // Si el modelo devuelve porcentaje (ej. 85 en vez de 0.85), normalizar
  const normalized = num > 1 && num <= 100 ? num / 100 : num;
  return Math.max(0, Math.min(1, Number(normalized.toFixed(4))));
}

function sanitizeResponse(raw: unknown): PredictionResponse {
  if (!raw || typeof raw !== "object") {
    throw new Error("La respuesta de Gemini no tiene el formato JSON esperado.");
  }

  const data = raw as {
    prediction?: unknown;
    confidence?: unknown;
    all_results?: unknown;
  };

  const seen = new Set<string>();
  const cleanedResults: PredictionResult[] = [];

  if (Array.isArray(data.all_results)) {
    for (const item of data.all_results) {
      if (!item || typeof item !== "object") continue;
      const { label, score } = item as { label?: unknown; score?: unknown };
      if (typeof label !== "string" || !CLASS_SET.has(label) || seen.has(label)) {
        continue;
      }
      seen.add(label);
      cleanedResults.push({
        label,
        score: clampScore(score),
      });
    }
  }

  let prediction =
    typeof data.prediction === "string" && CLASS_SET.has(data.prediction)
      ? data.prediction
      : cleanedResults[0]?.label;

  if (!prediction) {
    throw new Error("Gemini no devolvió una clase válida de classes.json.");
  }

  const primaryConfidence = clampScore(
    data.confidence ??
      cleanedResults.find((r) => r.label === prediction)?.score ??
      0.5
  );

  if (!seen.has(prediction)) {
    cleanedResults.unshift({ label: prediction, score: primaryConfidence });
  } else {
    const idx = cleanedResults.findIndex((r) => r.label === prediction);
    if (idx !== -1) {
      cleanedResults[idx].score = Math.max(
        cleanedResults[idx].score,
        primaryConfidence
      );
    }
  }

  cleanedResults.sort((a, b) => b.score - a.score);
  const top5 = cleanedResults.slice(0, 5);

  prediction = top5[0].label;
  const confidence = top5[0].score;

  return {
    prediction,
    confidence,
    all_results: top5,
  };
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Falta configurar GEMINI_API_KEY en el servidor (.env.local o variables de entorno).",
      },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "La solicitud debe enviarse como multipart/form-data con el campo 'file'." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "No se proporcionó ningún archivo de imagen en el campo 'file'." },
      { status: 400 }
    );
  }

  if (!file.type || !file.type.startsWith("image/")) {
    return NextResponse.json(
      { error: "El archivo debe ser una imagen válida (JPG, PNG o WEBP)." },
      { status: 400 }
    );
  }

  if (file.size === 0) {
    return NextResponse.json(
      { error: "El archivo de imagen está vacío." },
      { status: 400 }
    );
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json(
      { error: "La imagen excede el tamaño máximo permitido de 10 MB." },
      { status: 400 }
    );
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const base64Image = Buffer.from(arrayBuffer).toString("base64");
    const mimeType = file.type === "image/jpg" ? "image/jpeg" : file.type;

    const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
    const ai = new GoogleGenAI({ apiKey });

    const prompt = [
      "Eres un experto en fitopatología y visión por computadora especializado en el dataset PlantVillage.",
      "Analiza cuidadosamente la imagen de la hoja de planta proporcionada y clasifícala utilizando EXCLUSIVAMENTE una de las 38 clases permitidas en el esquema JSON.",
      "Observa características visuales como forma de la hoja, nervaduras, coloración, manchas necróticas, lesiones concéntricas, polvo blanco (oídio), pústulas (roya), amarillamiento o enrollamiento.",
      "Devuelve:",
      "- 'prediction': la etiqueta exacta más probable entre las 38 clases.",
      "- 'confidence': probabilidad estimada entre 0 y 1 (por ejemplo 0.87).",
      "- 'all_results': las 5 clases más probables ordenadas de mayor a menor probabilidad, con 'label' y 'score' (entre 0 y 1, donde la suma sea aproximadamente 1.0 y el primer elemento coincida con 'prediction').",
      "Si la imagen tiene baja calidad o es ambigua, asigna un valor de confianza más bajo y realista.",
    ].join("\n");

    const response = await ai.models.generateContent({
      model,
      contents: [
        {
          inlineData: {
            mimeType,
            data: base64Image,
          },
        },
        prompt,
      ],
      config: {
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            prediction: {
              type: Type.STRING,
              enum: PLANT_CLASSES,
            },
            confidence: {
              type: Type.NUMBER,
            },
            all_results: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: {
                    type: Type.STRING,
                    enum: PLANT_CLASSES,
                  },
                  score: {
                    type: Type.NUMBER,
                  },
                },
                required: ["label", "score"],
              },
            },
          },
          required: ["prediction", "confidence", "all_results"],
        },
      },
    });

    const responseText = response.text;
    if (!responseText) {
      return NextResponse.json(
        { error: "Gemini devolvió una respuesta vacía. Intenta con otra imagen." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(responseText);
    const result = sanitizeResponse(parsed);

    return NextResponse.json(result);
  } catch (error: unknown) {
    console.error("Error al analizar imagen con Gemini:", error);

    const errObj = error as { status?: number; message?: string };
    const status = typeof errObj?.status === "number" ? errObj.status : 500;
    const message = errObj?.message || "Error interno al procesar la imagen con Gemini.";

    if (status === 401 || status === 403) {
      return NextResponse.json(
        { error: "API Key de Gemini inválida o sin permisos. Verifica GEMINI_API_KEY." },
        { status: 401 }
      );
    }

    if (status === 429) {
      return NextResponse.json(
        { error: "Se alcanzó el límite de solicitudes de la API de Gemini. Espera unos segundos e intenta de nuevo." },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: `Error al analizar la imagen con Gemini: ${message}` },
      { status: status >= 400 && status < 600 ? status : 500 }
    );
  }
}
