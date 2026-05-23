import { encryptResultPayload } from "@ats/backend";
import { analyzeResume, MAX_FILE_SIZE_BYTES, parseResumeFile } from "@ats/services";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

function isFile(value: FormDataEntryValue | null): value is File {
  return Boolean(value && typeof value === "object" && "arrayBuffer" in value && "name" in value);
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const resume = formData.get("resume");
    const jobDescription = String(formData.get("jobDescription") ?? "").trim();

    if (!isFile(resume)) {
      return NextResponse.json({ error: "Resume file is required." }, { status: 400 });
    }

    if (resume.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json({ error: "Resume file must be 2MB or smaller." }, { status: 400 });
    }

    if (jobDescription.length < 80) {
      return NextResponse.json({ error: "Paste a job description with at least 80 characters." }, { status: 400 });
    }

    const parsedResume = await parseResumeFile({
      buffer: Buffer.from(await resume.arrayBuffer()),
      mimeType: resume.type,
      fileName: resume.name
    });
    const analysis = await analyzeResume({
      resumeText: parsedResume.text,
      jobDescription
    });
    const resultId = randomUUID();
    const lockedPayload = encryptResultPayload({
      resultId,
      optimizedResume: analysis.optimizedResume
    });

    return NextResponse.json({
      resultId,
      score: analysis.score,
      matchedKeywords: analysis.matchedKeywords,
      missingKeywords: analysis.missingKeywords,
      suggestions: analysis.suggestions,
      rewritePreview: analysis.rewritePreview,
      lockedPayload
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Resume analysis failed.";
    const isClientError = /2MB|PDF|DOCX|extract|description|resume/i.test(message);

    return NextResponse.json({ error: message }, { status: isClientError ? 400 : 500 });
  }
}
