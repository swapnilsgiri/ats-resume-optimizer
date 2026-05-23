export default function KeywordList({
  title,
  keywords,
  tone
}: {
  title: string;
  keywords: string[];
  tone: "match" | "missing";
}) {
  const colorClass =
    tone === "match" ? "border-moss/25 bg-moss/10 text-moss" : "border-ember/25 bg-ember/10 text-ember";

  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        <span className="text-xs text-ink/50">{keywords.length}</span>
      </div>
      <div className="flex max-h-52 flex-wrap gap-2 overflow-auto pr-1">
        {keywords.length ? (
          keywords.slice(0, 40).map((keyword) => (
            <span key={keyword} className={`rounded-full border px-2.5 py-1 text-xs font-medium ${colorClass}`}>
              {keyword}
            </span>
          ))
        ) : (
          <p className="text-sm text-ink/55">No keywords in this group.</p>
        )}
      </div>
    </section>
  );
}
