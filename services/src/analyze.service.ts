import { rewriteExperienceSection, type RewriteExperienceInput } from "./aiRewrite.service";
import { calculateAtsScore } from "./scoring.service";
import { buildSuggestions, composeOptimizedResume, createRewritePreview } from "./text.service";

export type AnalyzeResumeInput = {
  resumeText: string;
  jobDescription: string;
};

export type AnalyzeResumeResult = {
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
  optimizedResume: string;
  rewritePreview: string;
};

export async function analyzeResume(
  input: AnalyzeResumeInput,
  options: {
    rewrite?: (input: RewriteExperienceInput) => Promise<string>;
  } = {}
): Promise<AnalyzeResumeResult> {
  const scoreResult = calculateAtsScore(input);
  const rewrite = options.rewrite ?? rewriteExperienceSection;
  const optimizedExperience = await rewrite({
    resumeText: input.resumeText,
    jobDescription: input.jobDescription,
    missingKeywords: scoreResult.missingKeywords.slice(0, 25)
  });
  const optimizedResume = composeOptimizedResume({
    optimizedExperience,
    matchedKeywords: scoreResult.matchedKeywords,
    missingKeywords: scoreResult.missingKeywords
  });

  return {
    score: scoreResult.score,
    matchedKeywords: scoreResult.matchedKeywords,
    missingKeywords: scoreResult.missingKeywords,
    suggestions: buildSuggestions(scoreResult.missingKeywords),
    optimizedResume,
    rewritePreview: createRewritePreview(optimizedResume)
  };
}
