import { describe, expect, it } from "vitest";
import { compareKeywords, extractKeywords } from "../services/src/keyword.service";

describe("keyword service", () => {
  it("removes stopwords, ignores short words, and returns unique keywords", () => {
    const keywords = extractKeywords("The React team ships React UI and API work in AI.", 10);

    expect(keywords).toContain("react");
    expect(keywords).toContain("ships");
    expect(keywords).not.toContain("the");
    expect(keywords).not.toContain("and");
    expect(keywords).not.toContain("api");
    expect(keywords.filter((keyword) => keyword === "react")).toHaveLength(1);
  });

  it("detects matched and missing JD keywords", () => {
    const result = compareKeywords({
      resumeText: "Built React and Node services with REST integrations.",
      jobDescription: "Need React Node Python Kubernetes and GraphQL experience."
    });

    expect(result.matchedKeywords).toEqual(expect.arrayContaining(["react", "node"]));
    expect(result.missingKeywords).toEqual(expect.arrayContaining(["python", "kubernetes", "graphql"]));
  });
});
