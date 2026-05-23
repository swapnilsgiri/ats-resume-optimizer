export default function ScoreCard({ score }: { score: number }) {
  const scoreLabel = score >= 80 ? "Strong match" : score >= 60 ? "Good base" : "Needs focus";

  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">ATS score</h2>
          <p className="mt-1 text-sm text-ink/55">{scoreLabel}</p>
        </div>
        <div className="text-5xl font-semibold text-moss">{score}</div>
      </div>
      <div className="mt-5 h-3 overflow-hidden rounded-full bg-field">
        <div className="h-full rounded-full bg-moss" style={{ width: `${Math.max(4, Math.min(score, 100))}%` }} />
      </div>
    </section>
  );
}
