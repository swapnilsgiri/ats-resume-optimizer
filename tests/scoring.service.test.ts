import { describe, expect, it } from "vitest";
import { calculateAtsScore } from "../services/src/scoring.service";

const resume = `
Alex Candidate
alex@example.com
+91 98765 43210

Summary
Full-stack engineer building React and Node applications for B2B SaaS teams.

Experience
- Built React dashboards and Node APIs for analytics workflows.
- Improved deployment reliability and partnered with product managers on requirements.
- Delivered REST integrations, automated tests, and production monitoring improvements.

Skills
React, Node, TypeScript, REST, testing, analytics

Education
Bachelor of Technology
`;

const jobDescription = `
We need a full-stack engineer with React, Node, TypeScript, analytics, monitoring,
Kubernetes, GraphQL, API design, testing, and stakeholder communication experience.
`;

describe("scoring service", () => {
  it("returns an ATS score with matched and missing keywords", () => {
    const result = calculateAtsScore({ resumeText: resume, jobDescription });

    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
    expect(result.matchedKeywords).toEqual(expect.arrayContaining(["react", "node", "typescript"]));
    expect(result.missingKeywords).toEqual(expect.arrayContaining(["kubernetes", "graphql"]));
    expect(result.components.keywordMatch).toBeGreaterThan(0);
  });
});
