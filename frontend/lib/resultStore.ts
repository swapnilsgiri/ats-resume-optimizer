import type { AnalysisResponse } from "./api";

const STORAGE_KEY = "ats-resume-optimizer-result";

export type StoredAnalysisResult = AnalysisResponse & {
  unlocked?: boolean;
  optimizedResume?: string;
  downloadToken?: string;
};

export function saveAnalysisResult(result: StoredAnalysisResult): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(result));
}

export function loadAnalysisResult(): StoredAnalysisResult | null {
  if (typeof window === "undefined") return null;

  const raw = window.sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as StoredAnalysisResult;
  } catch {
    window.sessionStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function clearAnalysisResult(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(STORAGE_KEY);
}
