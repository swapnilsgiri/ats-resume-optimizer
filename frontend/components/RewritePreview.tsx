"use client";

const blurredLines = [
  "- Spearheaded measurable delivery improvements across product and business teams.",
  "- Integrated role-specific keywords naturally across concise achievement bullets.",
  "- Quantified impact with cleaner action verbs, clearer scope, and ATS-friendly phrasing.",
  "- Reduced vague responsibility language and emphasized results aligned to the JD.",
  "- Strengthened technical and collaboration signals without changing factual details."
];

export default function RewritePreview({
  preview,
  locked,
  onUnlock
}: {
  preview: string;
  locked: boolean;
  onUnlock: () => void;
}) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <h2 className="text-base font-semibold text-ink">AI rewrite preview</h2>
          <p className="mt-1 text-sm text-ink/58">
            {locked ? "Preview is partially visible until payment." : "Full optimized resume is unlocked."}
          </p>
        </div>
        {locked ? (
          <button
            type="button"
            onClick={onUnlock}
            className="inline-flex h-10 items-center justify-center rounded-md bg-ink px-4 text-sm font-semibold text-white hover:bg-moss"
          >
            Unlock Rs. 149
          </button>
        ) : null}
      </div>

      <pre className="whitespace-pre-wrap rounded-md bg-field p-4 text-sm leading-7 text-ink">{preview}</pre>

      {locked ? (
        <div className="relative mt-4 overflow-hidden rounded-md border border-line bg-field p-4">
          <div className="select-none space-y-3 blur-[3px]">
            {blurredLines.map((line) => (
              <p key={line} className="text-sm leading-6 text-ink/55">
                {line}
              </p>
            ))}
          </div>
          <div className="absolute inset-0 grid place-items-center bg-white/42 px-4 text-center">
            <div>
              <p className="text-sm font-semibold text-ink">Full rewrite locked</p>
              <p className="mt-1 text-xs text-ink/60">Complete payment to reveal and download the PDF.</p>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
