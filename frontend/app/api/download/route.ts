import { createOptimizedResumePdf, verifyDownloadToken } from "@ats/backend";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      optimizedResume?: string;
      downloadToken?: string;
    };

    if (!body.optimizedResume || !body.downloadToken) {
      return NextResponse.json({ error: "optimizedResume and downloadToken are required." }, { status: 400 });
    }

    if (!verifyDownloadToken(body.downloadToken, body.optimizedResume)) {
      return NextResponse.json({ error: "Download token is invalid or expired." }, { status: 403 });
    }

    const pdfBytes = await createOptimizedResumePdf(body.optimizedResume);

    return new Response(Buffer.from(pdfBytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="optimized-resume.pdf"'
      }
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not generate PDF." },
      { status: 500 }
    );
  }
}
