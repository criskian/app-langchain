import { ChatPromptTemplate } from "@langchain/core/prompts";
import { ChatOpenAI } from "@langchain/openai";
import { NextResponse } from "next/server";
import { z } from "zod";

const requestSchema = z.object({
  jobDescription: z.string().trim().min(40, "La vacante debe tener al menos 40 caracteres."),
});

const analysisSchema = z.object({
  summary: z.string().describe("Resumen breve de la vacante en 2 o 3 frases."),
  skills: z.array(z.string()).describe("Skills principales requeridas por la vacante."),
  cvRecommendations: z
    .array(z.string())
    .describe("Recomendaciones concretas para adaptar el CV a esta vacante."),
  applicationMessage: z
    .string()
    .describe("Mensaje corto y profesional para aplicar a la vacante."),
});

export type JobAnalysis = z.infer<typeof analysisSchema>;

export async function POST(req: Request) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "Falta configurar OPENAI_API_KEY en .env.local" },
        { status: 500 },
      );
    }

    const body = await req.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Falta la descripción de la vacante" },
        { status: 400 },
      );
    }

    const model = new ChatOpenAI({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      temperature: 0.4,
    }).withStructuredOutput(analysisSchema, {
      name: "job_analysis",
    });

    const prompt = ChatPromptTemplate.fromMessages([
      [
        "system",
        "Eres un coach laboral experto en tecnología. Responde en español claro, accionable y específico.",
      ],
      [
        "human",
        `Analiza la siguiente vacante y devuelve:
- un resumen breve
- skills clave
- recomendaciones para mejorar o adaptar el CV
- un mensaje corto para aplicar

Vacante:
{jobDescription}`,
      ],
    ]);

    const chain = prompt.pipe(model);
    const analysis = await chain.invoke({
      jobDescription: parsed.data.jobDescription,
    });

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Error analizando la vacante. Revisa la API key o intenta de nuevo." },
      { status: 500 },
    );
  }
}
