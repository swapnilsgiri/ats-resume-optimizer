"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import KeywordList from "../../components/KeywordList";
import PaywallModal from "../../components/PaywallModal";
import RewritePreview from "../../components/RewritePreview";
import ScoreCard from "../../components/ScoreCard";
import { downloadOptimizedResume } from "../../lib/api";
import { loadAnalysisResult, saveAnalysisResult, type StoredAnalysisResult } from "../../lib/resultStore";

export default function ResultsPage() {
  const [result, setResult] = useState<StoredAnalysisResult | null>(null);
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  useEffect(() => {
    setResult(loadAnalysisResult());
  }, []);

  function handleUnlocked(optimizedResume: string, downloadToken: string) {
    if (!result) return;

    const nextResult = {
      ...result,
      optimizedResume,
      downloadToken,
      unlocked: true
    };

    setResult(nextResult);
    saveAnalysisResult(nextResult);
  }

  async function handleDownload() {
    if (!result?.optimizedResume || !result.downloadToken) return;
    setDownloadError("");

    try {
      await downloadOptimizedResume(result.optimizedResume, result.downloadToken);
    } catch (error) {
      setDownloadError(error instanceof Error ? error.message : "Could not download the PDF.");
    }
  }

  if (!result) {
    return (
      <main className="grid min-h-screen place-items-center bg-field px-5">
        <div className="max-w-md rounded-lg border border-line bg-white p-6 text-center shadow-panel">
          <h1 className="text-2xl font-semibold text-ink">No analysis found</h1>
          <p className="mt-3 text-sm leading-6 text-ink/65">
            Run a resume analysis first, then your score and rewrite preview will appear here.
          </p>
          <Link
            href="/analyzer"
            className="mt-5 inline-flex h-11 items-center justify-center rounded-md bg-ink px-5 text-sm font-semibold text-white"
          >
            Start analysis
          </Link>
        </div>
      </main>
    );
  }

  const isUnlocked = Boolean(result.unlocked && result.optimizedResume && result.downloadToken);

  return (
    <main className="min-h-screen bg-field/60">
      <div className="mx-auto max-w-6xl px-5 py-8 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
          <div>
            <Link href="/analyzer" className="text-sm font-medium text-moss hover:text-ink">
              Run another analysis
            </Link>
            <h1 className="mt-3 text-3xl font-semibold text-ink">ATS match report</h1>
          </div>
          <button
            type="button"
            onClick={isUnlocked ? handleDownload : () => setIsPaywallOpen(true)}
            className="inline-flex h-11 items-center justify-center rounded-md bg-ink px-5 text-sm font-semibold text-white transition hover:bg-moss"
          >
            {isUnlocked ? "Download PDF" : "Unlock full resume"}
          </button>
        </div>

        {downloadError ? (
          <div className="mt-5 rounded-md border border-ember/30 bg-ember/10 px-4 py-3 text-sm text-ember">
            {downloadError}
          </div>
        ) : null}

        <div className="mt-8 grid gap-6 lg:grid-cols-[340px_1fr]">
          <aside className="grid content-start gap-5">
            <ScoreCard score={result.score} />
            <KeywordList title="Matched keywords" keywords={result.matchedKeywords} tone="match" />
            <KeywordList title="Missing keywords" keywords={result.missingKeywords} tone="missing" />
            <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
              <h2 className="text-sm font-semibold text-ink">Suggestions</h2>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-ink/70">
                {result.suggestions.map((suggestion) => (
                  <li key={suggestion}>{suggestion}</li>
                ))}
              </ul>
            </section>
          </aside>

          <RewritePreview
            preview={isUnlocked ? result.optimizedResume ?? result.rewritePreview : result.rewritePreview}
            locked={!isUnlocked}
            onUnlock={() => setIsPaywallOpen(true)}
          />
        </div>
      </div>

      <PaywallModal
        isOpen={isPaywallOpen}
        resultId={result.resultId}
        lockedPayload={result.lockedPayload}
        onClose={() => setIsPaywallOpen(false)}
        onUnlocked={handleUnlocked}
      />
    </main>
  );
}
