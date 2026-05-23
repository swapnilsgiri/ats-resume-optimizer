import { compareKeywords } from "./keyword.service";
import { normalizeText } from "./text.service";

export type AtsScoreResult = {
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  components: {
    keywordMatch: number;
    formatScore: number;
    structureScore: number;
  };
};

function calculateFormatScore(resumeText: string): number {
  const text = resumeText.trim();
  let score = 0;

  if (text.length >= 500) score += 25;
  if (/\S+@\S+\.\S+/.test(text)) score += 25;
  if (/(\+\d{1,3}[-.\s]?)?\(?\d{3,4}\)?[-.\s]?\d{3}[-.\s]?\d{4}/.test(text)) score += 20;
  if (/(\n\s*[-*]|\n\s*\d+\.)/.test(text)) score += 20;
  if (!/<table|<\/td>|<\/tr>/i.test(text)) score += 10;

  return Math.min(score, 100);
}

function calculateStructureScore(resumeText: string): number {
  const text = normalizeText(resumeText);
  let score = 0;

  if (/\b(summary|profile|objective)\b/.test(text)) score += 25;
  if (/\b(experience|employment|work history|professional experience)\b/.test(text)) score += 30;
  if (/\b(skills|technical skills|technologies)\b/.test(text)) score += 25;
  if (/\b(education|degree|university|college)\b/.test(text)) score += 20;

  return Math.min(score, 100);
}

export function calculateAtsScore(input: {
  resumeText: string;
  jobDescription: string;
}): AtsScoreResult {
  const keywordComparison = compareKeywords(input);
  const totalKeywords = keywordComparison.jdKeywords.length;
  const keywordMatch = totalKeywords
    ? Math.round((keywordComparison.matchedKeywords.length / totalKeywords) * 100)
    : 0;
  const formatScore = calculateFormatScore(input.resumeText);
  const structureScore = calculateStructureScore(input.resumeText);
  const score = Math.round(keywordMatch * 0.6 + formatScore * 0.2 + structureScore * 0.2);

  return {
    score,
    matchedKeywords: keywordComparison.matchedKeywords,
    missingKeywords: keywordComparison.missingKeywords,
    components: {
      keywordMatch,
      formatScore,
      structureScore
    }
  };
}
