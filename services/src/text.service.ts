const EXPERIENCE_HEADINGS = [
  "experience",
  "professional experience",
  "work experience",
  "employment history",
  "work history"
];

const SECTION_BOUNDARIES = [
  "education",
  "skills",
  "technical skills",
  "projects",
  "certifications",
  "awards",
  "publications",
  "languages"
];

export function normalizeText(input: string): string {
  return input
    .normalize("NFKC")
    .replace(/\r/g, "\n")
    .replace(/[•●▪◦]/g, "\n- ")
    .replace(/[^\S\n]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .toLowerCase();
}

export function compactWhitespace(input: string): string {
  return input
    .normalize("NFKC")
    .replace(/\r/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function truncateForModel(input: string, maxChars = 8000): string {
  const compact = compactWhitespace(input);

  if (compact.length <= maxChars) {
    return compact;
  }

  return `${compact.slice(0, maxChars).trim()}\n\n[Truncated for cost and speed]`;
}

export function extractExperienceSection(resumeText: string): string {
  const text = compactWhitespace(resumeText);
  const lower = text.toLowerCase();

  const headingMatch = EXPERIENCE_HEADINGS
    .map((heading) => {
      const index = lower.search(new RegExp(`(^|\\n)\\s*${heading}\\s*:?\\s*(\\n|$)`, "i"));
      return index >= 0 ? { heading, index } : null;
    })
    .filter((match): match is { heading: string; index: number } => Boolean(match))
    .sort((a, b) => a.index - b.index)[0];

  if (!headingMatch) {
    return truncateForModel(text, 6000);
  }

  const sectionStart = headingMatch.index;
  const tail = lower.slice(sectionStart + headingMatch.heading.length);
  const boundaryIndexes = SECTION_BOUNDARIES
    .map((heading) => tail.search(new RegExp(`\\n\\s*${heading}\\s*:?\\s*(\\n|$)`, "i")))
    .filter((index) => index > 0)
    .sort((a, b) => a - b);

  const sectionEnd = boundaryIndexes.length
    ? sectionStart + headingMatch.heading.length + boundaryIndexes[0]
    : text.length;

  return truncateForModel(text.slice(sectionStart, sectionEnd), 6000);
}

export function createRewritePreview(optimizedResume: string, ratio = 0.35): string {
  const clean = compactWhitespace(optimizedResume);
  const targetLength = Math.max(500, Math.floor(clean.length * ratio));

  if (clean.length <= targetLength) {
    return clean;
  }

  const cutoff = clean.indexOf("\n", targetLength);
  const end = cutoff > 0 ? cutoff : targetLength;
  return `${clean.slice(0, end).trim()}\n\n...`;
}

export function buildSuggestions(missingKeywords: string[]): string[] {
  return missingKeywords.slice(0, 8).map((keyword) => {
    return `Add "${keyword}" where it truthfully fits your experience or skills.`;
  });
}

export function composeOptimizedResume(input: {
  optimizedExperience: string;
  matchedKeywords: string[];
  missingKeywords: string[];
}): string {
  const skills = [...new Set([...input.matchedKeywords, ...input.missingKeywords])]
    .slice(0, 24)
    .join(", ");

  return compactWhitespace(`
Summary
ATS-focused resume draft tailored to the target job description, emphasizing relevant experience, measurable outcomes, and role-aligned skills.

Experience
${input.optimizedExperience}

Skills
${skills || "Role-relevant skills to be refined from the final resume draft."}
`);
}
