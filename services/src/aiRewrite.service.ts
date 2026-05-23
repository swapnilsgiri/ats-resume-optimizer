import { extractExperienceSection, truncateForModel } from "./text.service";

export type RewriteExperienceInput = {
  resumeText: string;
  jobDescription: string;
  missingKeywords: string[];
  model?: string;
};

export function buildRewritePrompt(input: RewriteExperienceInput): string {
  const resumeSection = truncateForModel(extractExperienceSection(input.resumeText), 6000);
  const jobDescription = truncateForModel(input.jobDescription, 5000);
  const keywords = input.missingKeywords.slice(0, 25).join(", ") || "None";

  return `You are a professional resume writer.

Job Description:
${jobDescription}

Missing Keywords:
${keywords}

Rewrite the EXPERIENCE section:

* Add missing keywords naturally
* Use strong action verbs
* Quantify achievements
* Keep bullet format
* Keep concise and ATS-friendly

Resume:
${resumeSection}`;
}

function mockRewrite(input: RewriteExperienceInput): string {
  const keywords = input.missingKeywords.slice(0, 8);
  const keywordPhrase = keywords.length ? ` using ${keywords.join(", ")}` : "";

  return `Professional Experience

- Led cross-functional initiatives${keywordPhrase}, improving delivery quality and aligning outcomes with target role requirements.
- Built measurable operating improvements by translating business needs into prioritized execution plans, reducing manual effort and improving stakeholder visibility.
- Collaborated with product, engineering, and business partners to document requirements, resolve blockers, and deliver concise ATS-friendly achievements.`;
}

export async function rewriteExperienceSection(input: RewriteExperienceInput): Promise<string> {
  if (process.env.MOCK_AI_REWRITE === "true") {
    return mockRewrite(input);
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is required unless MOCK_AI_REWRITE=true.");
  }

  const model = input.model ?? process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  const prompt = buildRewritePrompt(input);
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      temperature: 0.35,
      max_tokens: 900,
      messages: [
        {
          role: "system",
          content:
            "You rewrite resumes for ATS compatibility. Never invent employers, degrees, certifications, or dates. Keep output concise."
        },
        {
          role: "user",
          content: prompt
        }
      ]
    })
  });

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const message = body?.error?.message ?? "OpenAI rewrite failed.";
    throw new Error(message);
  }

  const content = body?.choices?.[0]?.message?.content?.trim();

  if (!content) {
    throw new Error("OpenAI returned an empty rewrite.");
  }

  return content;
}
