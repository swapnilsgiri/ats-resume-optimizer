"use client";

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024;

export default function ResumeUpload({
  file,
  onFileChange
}: {
  file: File | null;
  onFileChange: (file: File | null) => void;
}) {
  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0] ?? null;

    if (!selectedFile) {
      onFileChange(null);
      return;
    }

    const isSupported =
      selectedFile.type.includes("pdf") ||
      selectedFile.type.includes("wordprocessingml") ||
      selectedFile.name.toLowerCase().endsWith(".pdf") ||
      selectedFile.name.toLowerCase().endsWith(".docx");

    if (!isSupported || selectedFile.size > MAX_FILE_SIZE_BYTES) {
      event.target.value = "";
      onFileChange(null);
      return;
    }

    onFileChange(selectedFile);
  }

  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-ink">Resume file</h2>
          <p className="mt-1 text-sm text-ink/60">PDF or DOCX, up to 2MB.</p>
        </div>
        <label className="inline-flex h-10 cursor-pointer items-center justify-center rounded-md border border-line bg-field px-4 text-sm font-semibold text-ink transition hover:border-moss hover:text-moss">
          Choose file
          <input type="file" accept=".pdf,.docx" className="sr-only" onChange={handleChange} />
        </label>
      </div>

      <div className="mt-4 rounded-md border border-dashed border-line bg-field/80 p-4">
        {file ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink">{file.name}</p>
              <p className="mt-1 text-xs text-ink/55">{Math.ceil(file.size / 1024)} KB selected</p>
            </div>
            <button
              type="button"
              onClick={() => onFileChange(null)}
              className="h-9 rounded-md border border-line px-3 text-sm font-medium text-ink/70 hover:text-ember"
            >
              Remove
            </button>
          </div>
        ) : (
          <p className="text-sm text-ink/55">
            Select a resume. Unsupported or oversized files are ignored before upload.
          </p>
        )}
      </div>
    </section>
  );
}
