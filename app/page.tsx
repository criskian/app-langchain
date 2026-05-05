"use client";

import { FormEvent, useState } from "react";

type JobAnalysis = {
  summary: string;
  skills: string[];
  cvRecommendations: string[];
  applicationMessage: string;
};

const exampleJob =
  "Buscamos Frontend Developer con experiencia en React, TypeScript y consumo de APIs REST. La persona trabajara con equipos de producto, aplicara buenas practicas de UI, escribira pruebas y colaborara en el despliegue continuo. Se valora experiencia con Next.js, Tailwind CSS, accesibilidad y comunicacion clara con stakeholders.";

export default function Home() {
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState<JobAnalysis | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const analyzeJob = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ jobDescription }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "No se pudo analizar la vacante");
      }

      setAnalysis(data.analysis);
    } catch (currentError) {
      setError(
        currentError instanceof Error
          ? currentError.message
          : "No se pudo analizar la vacante",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f6f3ee] text-neutral-950">
      <section className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-5 py-8 sm:px-8 lg:px-10">
        <header className="flex flex-col gap-3 border-b border-neutral-300 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
              LangChain + OpenAI
            </p>
            <h1 className="mt-2 text-4xl font-bold leading-tight sm:text-5xl">
              Mini Job Coach IA
            </h1>
          </div>
          <p className="max-w-md text-base leading-7 text-neutral-700">
            Pega una vacante y recibe un analisis rapido para ajustar tu CV y aplicar con mas foco.
          </p>
        </header>

        <div className="grid flex-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.85fr)]">
          <form onSubmit={analyzeJob} className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="job-description" className="text-lg font-semibold">
                Descripcion de la vacante
              </label>
              <button
                type="button"
                onClick={() => setJobDescription(exampleJob)}
                className="rounded-md border border-neutral-400 px-3 py-2 text-sm font-semibold text-neutral-800 transition hover:border-neutral-950 hover:bg-white"
              >
                Usar ejemplo
              </button>
            </div>

            <textarea
              id="job-description"
              className="min-h-[420px] w-full resize-y rounded-lg border border-neutral-300 bg-white p-4 text-base leading-7 text-neutral-950 outline-none transition placeholder:text-neutral-400 focus:border-emerald-700 focus:ring-4 focus:ring-emerald-100"
              placeholder="Pega aqui la descripcion completa de la vacante..."
              value={jobDescription}
              onChange={(event) => setJobDescription(event.target.value)}
            />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="submit"
                disabled={loading || jobDescription.trim().length < 40}
                className="rounded-md bg-neutral-950 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-neutral-400"
              >
                {loading ? "Analizando..." : "Analizar vacante"}
              </button>
              <span className="text-sm text-neutral-600">
                {jobDescription.trim().length} caracteres
              </span>
            </div>
          </form>

          <aside className="rounded-lg border border-neutral-300 bg-white p-5 shadow-sm">
            <h2 className="text-xl font-bold">Resultado</h2>

            {loading && (
              <div className="mt-5 space-y-3">
                <div className="h-4 w-3/4 animate-pulse rounded bg-neutral-200" />
                <div className="h-4 w-full animate-pulse rounded bg-neutral-200" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-neutral-200" />
              </div>
            )}

            {error && (
              <p className="mt-5 rounded-md border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">
                {error}
              </p>
            )}

            {!loading && !error && !analysis && (
              <p className="mt-5 text-neutral-600">
                El analisis aparecera aqui separado en resumen, skills, recomendaciones y mensaje.
              </p>
            )}

            {analysis && (
              <div className="mt-5 space-y-6">
                <ResultSection title="Resumen">
                  <p className="leading-7 text-neutral-800">{analysis.summary}</p>
                </ResultSection>

                <ResultSection title="Skills clave">
                  <TagList items={analysis.skills} />
                </ResultSection>

                <ResultSection title="Recomendaciones para CV">
                  <ul className="space-y-2">
                    {analysis.cvRecommendations.map((item) => (
                      <li key={item} className="rounded-md bg-neutral-100 p-3 leading-6">
                        {item}
                      </li>
                    ))}
                  </ul>
                </ResultSection>

                <ResultSection title="Mensaje para aplicar">
                  <p className="rounded-md border border-emerald-200 bg-emerald-50 p-4 leading-7 text-emerald-950">
                    {analysis.applicationMessage}
                  </p>
                </ResultSection>
              </div>
            )}
          </aside>
        </div>
      </section>
    </main>
  );
}

function ResultSection({
  title,
  children,
}: Readonly<{
  title: string;
  children: React.ReactNode;
}>) {
  return (
    <section>
      <h3 className="mb-3 text-sm font-bold uppercase tracking-[0.14em] text-neutral-500">
        {title}
      </h3>
      {children}
    </section>
  );
}

function TagList({ items }: Readonly<{ items: string[] }>) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item}
          className="rounded-md border border-neutral-300 bg-neutral-50 px-3 py-2 text-sm font-semibold"
        >
          {item}
        </span>
      ))}
    </div>
  );
}
