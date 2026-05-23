export type AnalysisResponse = {
  resultId: string;
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
  rewritePreview: string;
  lockedPayload: string;
};

export type PaymentOrderResponse = {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
};

export type PaymentVerifyResponse = {
  unlocked: true;
  resultId: string;
  optimizedResume: string;
  downloadToken: string;
};

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.error ?? "Request failed.");
  }

  return body as T;
}

export async function analyzeResume(file: File, jobDescription: string): Promise<AnalysisResponse> {
  const formData = new FormData();
  formData.append("resume", file);
  formData.append("jobDescription", jobDescription);

  const response = await fetch("/api/analyze", {
    method: "POST",
    body: formData
  });

  return parseJsonResponse<AnalysisResponse>(response);
}

export async function createPaymentOrder(resultId: string): Promise<PaymentOrderResponse> {
  const response = await fetch("/api/payments/create-order", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ resultId })
  });

  return parseJsonResponse<PaymentOrderResponse>(response);
}

export async function verifyPayment(input: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  lockedPayload: string;
}): Promise<PaymentVerifyResponse> {
  const response = await fetch("/api/payments/verify", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(input)
  });

  return parseJsonResponse<PaymentVerifyResponse>(response);
}

export async function downloadOptimizedResume(optimizedResume: string, downloadToken: string): Promise<void> {
  const response = await fetch("/api/download", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      optimizedResume,
      downloadToken
    })
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error ?? "Could not download optimized resume.");
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "optimized-resume.pdf";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
