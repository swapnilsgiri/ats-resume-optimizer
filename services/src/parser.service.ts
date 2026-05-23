import { compactWhitespace, normalizeText } from "./text.service";

export const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024;

export type ResumeFileKind = "pdf" | "docx";

export type ParseResumeInput = {
  buffer: Buffer;
  mimeType?: string;
  fileName?: string;
};

export type ParsedResume = {
  text: string;
  normalizedText: string;
  fileType: ResumeFileKind;
};

export function detectResumeFileKind(input: Pick<ParseResumeInput, "mimeType" | "fileName">): ResumeFileKind | null {
  const mimeType = input.mimeType?.toLowerCase() ?? "";
  const fileName = input.fileName?.toLowerCase() ?? "";

  if (mimeType.includes("pdf") || fileName.endsWith(".pdf")) {
    return "pdf";
  }

  if (
    mimeType.includes("wordprocessingml") ||
    fileName.endsWith(".docx")
  ) {
    return "docx";
  }

  return null;
}

export async function parseResumeFile(input: ParseResumeInput): Promise<ParsedResume> {
  if (input.buffer.byteLength > MAX_FILE_SIZE_BYTES) {
    throw new Error("Resume file must be 2MB or smaller.");
  }

  const fileType = detectResumeFileKind(input);

  if (!fileType) {
    throw new Error("Upload a PDF or DOCX resume.");
  }

  let rawText = "";

  if (fileType === "pdf") {
    const pdfParseModule = await import("pdf-parse");
    const pdfParse = pdfParseModule.default;
    const parsed = await pdfParse(input.buffer);
    rawText = parsed.text;
  } else {
    const mammoth = await import("mammoth");
    const parsed = await mammoth.extractRawText({ buffer: input.buffer });
    rawText = parsed.value;
  }

  const text = compactWhitespace(rawText);

  if (text.length < 80) {
    throw new Error("Could not extract enough resume text. Try a text-based PDF or DOCX file.");
  }

  return {
    text,
    normalizedText: normalizeText(text),
    fileType
  };
}
