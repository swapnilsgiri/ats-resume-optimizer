import Link from "next/link";

const steps = [
  "Upload a PDF or DOCX resume",
  "Paste the job description",
  "Review score, gaps, and rewrite preview",
  "Pay once to unlock and download"
];

export default function LandingPage() {
  return (
    <main className="min-h-screen">
      <section className="border-b border-line bg-field/70">
        <div className="mx-auto grid min-h-[86vh] max-w-6xl gap-10 px-5 py-10 md:grid-cols-[1fr_0.9fr] md:items-center md:px-8">
          <div>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-moss">
              JD matching SaaS
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-ink md:text-6xl">
              ATS Resume Optimizer
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-ink/72">
              Upload your resume, paste a job description, and get an ATS score, missing keywords,
              focused suggestions, and a professionally rewritten resume preview.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/analyzer"
                className="inline-flex h-12 items-center justify-center rounded-md bg-ink px-6 text-sm font-semibold text-white transition hover:bg-moss"
              >
                Analyze resume
              </Link>
              <span className="text-sm text-ink/62">No login. PDF/DOCX under 2MB.</span>
            </div>
          </div>

          <div className="rounded-lg border border-line bg-white p-5 shadow-panel">
            <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
              <span className="text-sm font-semibold text-ink">Match report preview</span>
              <span className="rounded-full bg-ember/10 px-3 py-1 text-xs font-semibold text-ember">
                Rs. 149 unlock
              </span>
            </div>
            <div className="grid gap-4">
              <div className="rounded-md border border-line bg-field p-4">
                <div className="mb-3 h-2 w-28 rounded bg-moss/70" />
                <div className="h-24 rounded bg-white p-3">
                  <div className="mb-2 h-2 w-11/12 rounded bg-line" />
                  <div className="mb-2 h-2 w-9/12 rounded bg-line" />
                  <div className="h-2 w-10/12 rounded bg-line" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-md border border-line p-3">
                  <div className="text-2xl font-semibold text-moss">82</div>
                  <div className="text-xs text-ink/55">ATS score</div>
                </div>
                <div className="rounded-md border border-line p-3">
                  <div className="text-2xl font-semibold text-sky">18</div>
                  <div className="text-xs text-ink/55">Matched</div>
                </div>
                <div className="rounded-md border border-line p-3">
                  <div className="text-2xl font-semibold text-ember">7</div>
                  <div className="text-xs text-ink/55">Missing</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
        <div className="grid gap-3 md:grid-cols-4">
          {steps.map((step, index) => (
            <div key={step} className="rounded-md border border-line bg-white p-4">
              <div className="mb-3 text-sm font-semibold text-moss">0{index + 1}</div>
              <p className="text-sm leading-6 text-ink/72">{step}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
