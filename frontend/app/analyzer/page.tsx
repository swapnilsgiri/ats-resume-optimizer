"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import JobDescriptionInput from "../../components/JobDescriptionInput";
import ResumeUpload from "../../components/ResumeUpload";
import { analyzeResume } from "../../lib/api";
import { saveAnalysisResult } from "../../lib/resultStore";

export default function AnalyzerPage() {
  const router = useRouter();
  const [resume, setResume] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const canAnalyze = Boolean(resume && jobDescription.trim().length >= 80 && !isLoading);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!resume) {
      setError("Upload a PDF or DOCX resume first.");
      return;
    }

    if (jobDescription.trim().length < 80) {
      setError("Paste a fuller job description so keyword matching is useful.");
      return;
    }

    setIsLoading(true);

    try {
      const result = await analyzeResume(resume, jobDescription);
      saveAnalysisResult(result);
      router.push("/results");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not analyze this resume.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-field/60">
      <div className="mx-auto max-w-5xl px-5 py-8 md:px-8">
        <a href="/" className="text-sm font-medium text-moss hover:text-ink">
          Back to home
        </a>
        <div className="mt-8 border-b border-line pb-6">
          <h1 className="text-3xl font-semibold text-ink">Analyze your resume</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-ink/65">
            Upload a text-based PDF or DOCX resume under 2MB, then paste the full job description.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 grid gap-6">
          <ResumeUpload file={resume} onFileChange={setResume} />
          <JobDescriptionInput value={jobDescription} onChange={setJobDescription} />

          {error ? (
            <div className="rounded-md border border-ember/30 bg-ember/10 px-4 py-3 text-sm text-ember">
              {error}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={!canAnalyze}
              className="inline-flex h-12 items-center justify-center rounded-md bg-ink px-6 text-sm font-semibold text-white transition hover:bg-moss disabled:cursor-not-allowed disabled:bg-ink/35"
            >
              {isLoading ? "Analyzing..." : "Analyze"}
            </button>
            <span className="text-sm text-ink/55">
              AI rewrite input is trimmed to the relevant resume section for speed.
            </span>
          </div>
        </form>
      </div>
    </main>
  );
}
