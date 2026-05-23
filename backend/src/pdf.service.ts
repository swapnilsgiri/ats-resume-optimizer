import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 54;
const BODY_SIZE = 10.5;
const HEADING_SIZE = 14;
const LINE_HEIGHT = 16;

function wrapText(text: string, maxWidth: number, font: Awaited<ReturnType<PDFDocument["embedFont"]>>, size: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;

    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
      continue;
    }

    if (current) {
      lines.push(current);
    }

    current = word;
  }

  if (current) {
    lines.push(current);
  }

  return lines.length ? lines : [""];
}

export async function createOptimizedResumePdf(optimizedResume: string): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  let page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;

  const addPageIfNeeded = (requiredSpace = LINE_HEIGHT) => {
    if (y - requiredSpace >= MARGIN) {
      return;
    }

    page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    y = PAGE_HEIGHT - MARGIN;
  };

  page.drawText("Optimized Resume", {
    x: MARGIN,
    y,
    size: 18,
    font: boldFont,
    color: rgb(0.09, 0.13, 0.1)
  });
  y -= 28;

  for (const rawLine of optimizedResume.split(/\n+/)) {
    const line = rawLine.trim();

    if (!line) {
      y -= 6;
      continue;
    }

    const isHeading = /^(summary|experience|professional experience|skills|education|projects)$/i.test(line);
    const font = isHeading ? boldFont : regularFont;
    const size = isHeading ? HEADING_SIZE : BODY_SIZE;
    const color = isHeading ? rgb(0.18, 0.31, 0.22) : rgb(0.11, 0.13, 0.12);
    const lines = wrapText(line, PAGE_WIDTH - MARGIN * 2, font, size);

    addPageIfNeeded(lines.length * LINE_HEIGHT + (isHeading ? 8 : 0));

    if (isHeading) {
      y -= 6;
    }

    for (const wrappedLine of lines) {
      addPageIfNeeded();
      page.drawText(wrappedLine, {
        x: MARGIN,
        y,
        size,
        font,
        color
      });
      y -= LINE_HEIGHT;
    }

    if (isHeading) {
      y -= 4;
    }
  }

  return pdfDoc.save();
}
