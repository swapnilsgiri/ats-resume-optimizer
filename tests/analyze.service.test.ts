import { describe, expect, it } from "vitest";
import { analyzeResume } from "../services/src/analyze.service";

describe("analyze service", () => {
  it("returns score, suggestions, preview, and optimized resume", async () => {
    const result = await analyzeResume(
      {
        resumeText: `
Summary
Product-minded engineer.

Experience
- Built React dashboards and Node APIs.
- Shipped tests and API integrations.

Skills
React, Node, TypeScript
`,
        jobDescription:
          "Hiring a TypeScript engineer with React, Node, GraphQL, Kubernetes, analytics, and monitoring experience."
      },
      {
        rewrite: async ({ missingKeywords }) => {
          return `Professional Experience
- Built React and Node products while adding ${missingKeywords.slice(0, 3).join(", ")} naturally.
- Quantified delivery outcomes and improved monitoring coverage.`;
        }
      }
    );

    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.missingKeywords).toContain("graphql");
    expect(result.suggestions.length).toBeGreaterThan(0);
    expect(result.rewritePreview).toContain("Summary");
    expect(result.optimizedResume).toContain("Experience");
  });
});
