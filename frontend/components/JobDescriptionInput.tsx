"use client";

export default function JobDescriptionInput({
  value,
  onChange
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">Job description</h2>
          <p className="mt-1 text-sm text-ink/60">Paste the role requirements and responsibilities.</p>
        </div>
        <span className="text-xs text-ink/50">{value.trim().length} characters</span>
      </div>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={12}
        placeholder="Paste job description here..."
        className="min-h-72 w-full resize-y rounded-md border border-line bg-field px-4 py-3 text-sm leading-6 text-ink placeholder:text-ink/35"
      />
    </section>
  );
}
