import { normalizeText } from "./text.service";

const STOPWORDS = new Set([
  "about",
  "above",
  "after",
  "again",
  "against",
  "also",
  "although",
  "among",
  "and",
  "any",
  "are",
  "because",
  "been",
  "being",
  "below",
  "between",
  "both",
  "but",
  "can",
  "could",
  "did",
  "does",
  "doing",
  "done",
  "down",
  "during",
  "each",
  "few",
  "for",
  "from",
  "further",
  "had",
  "has",
  "have",
  "having",
  "here",
  "hers",
  "him",
  "his",
  "how",
  "into",
  "its",
  "itself",
  "job",
  "more",
  "most",
  "must",
  "not",
  "off",
  "once",
  "only",
  "other",
  "our",
  "ours",
  "out",
  "over",
  "own",
  "per",
  "role",
  "same",
  "she",
  "should",
  "some",
  "such",
  "than",
  "that",
  "the",
  "their",
  "theirs",
  "them",
  "then",
  "there",
  "these",
  "they",
  "this",
  "those",
  "through",
  "too",
  "under",
  "until",
  "very",
  "was",
  "were",
  "what",
  "when",
  "where",
  "which",
  "while",
  "who",
  "whom",
  "why",
  "will",
  "with",
  "within",
  "would",
  "your",
  "you"
]);

export function extractKeywords(text: string, limit = 80): string[] {
  const frequency = new Map<string, number>();
  const normalized = normalizeText(text);
  const tokens = normalized.match(/\b[a-z][a-z0-9+#.-]{3,}\b/g) ?? [];

  for (const token of tokens) {
    const cleaned = token.replace(/^[^a-z0-9]+|[^a-z0-9+#]+$/g, "");

    if (cleaned.length <= 3 || STOPWORDS.has(cleaned)) {
      continue;
    }

    frequency.set(cleaned, (frequency.get(cleaned) ?? 0) + 1);
  }

  return [...frequency.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([keyword]) => keyword);
}

export function compareKeywords(input: {
  resumeText: string;
  jobDescription: string;
  jdKeywordLimit?: number;
}): {
  jdKeywords: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
} {
  const jdKeywords = extractKeywords(input.jobDescription, input.jdKeywordLimit ?? 60);
  const resumeKeywords = new Set(extractKeywords(input.resumeText, 250));
  const matchedKeywords = jdKeywords.filter((keyword) => resumeKeywords.has(keyword));
  const missingKeywords = jdKeywords.filter((keyword) => !resumeKeywords.has(keyword));

  return {
    jdKeywords,
    matchedKeywords,
    missingKeywords
  };
}
