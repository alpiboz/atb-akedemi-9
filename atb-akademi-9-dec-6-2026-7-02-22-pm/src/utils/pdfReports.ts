import { jsPDF } from 'jspdf';

export interface PdfSection {
  heading: string;
  paragraphs?: string[];
  table?: {
    headers: string[];
    rows: string[][];
    colWidths?: number[];
  };
  metrics?: { label: string; value: string }[];
}

export interface PdfReportPayload {
  fileName: string;
  title: string;
  subtitle: string;
  metaLine: string;
  sections: PdfSection[];
}

const PAGE_W = 1240; // ~150 DPI A4 width (210mm)
const PAGE_H = 1754; // ~150 DPI A4 height (297mm)
const MARGIN_X = 76;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const TOP_BODY_Y = 178;
const BOTTOM_LIMIT_Y = PAGE_H - 110;

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

function createPageCanvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  return { canvas, ctx };
}

function drawHeaderAndFooter(
  ctx: CanvasRenderingContext2D,
  pageNum: number,
  totalPages: number,
  reportTitle: string,
  generatedAt: string
) {
  // Top thin accent bar
  ctx.fillStyle = '#0B4F8A';
  ctx.fillRect(0, 0, PAGE_W, 12);

  // Header brand
  ctx.fillStyle = '#0B4F8A';
  ctx.font = '700 26px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('ATB AKADEMİ 9', MARGIN_X, 66);

  ctx.fillStyle = '#64748B';
  ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Türkiye Yüzyılı Maarif Modeli · 2026–2027 · MADE BY ATB', MARGIN_X, 94);

  // Right date
  ctx.textAlign = 'right';
  ctx.fillStyle = '#475569';
  ctx.font = '500 16px "IBM Plex Mono", monospace';
  ctx.fillText(generatedAt, PAGE_W - MARGIN_X, 66);
  ctx.fillStyle = '#64748B';
  ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(reportTitle.slice(0, 46), PAGE_W - MARGIN_X, 94);
  ctx.textAlign = 'left';

  // Header hairline
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(MARGIN_X, 118);
  ctx.lineTo(PAGE_W - MARGIN_X, 118);
  ctx.stroke();

  // Footer hairline
  ctx.beginPath();
  ctx.moveTo(MARGIN_X, PAGE_H - 80);
  ctx.lineTo(PAGE_W - MARGIN_X, PAGE_H - 80);
  ctx.stroke();

  // Footer signature
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('ATB AKADEMİ 9  ·  MADE BY ATB', MARGIN_X, PAGE_H - 44);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748B';
  ctx.font = '500 16px "IBM Plex Mono", monospace';
  ctx.fillText(`Sayfa ${pageNum} / ${totalPages}`, PAGE_W - MARGIN_X, PAGE_H - 44);
  ctx.textAlign = 'left';
}

/**
 * Generates a real downloadable multi-page A4 PDF with full Turkish Unicode support
 * (ç, ğ, ı, İ, ö, ş, ü) rendered via high-DPI browser typography and stamped with MADE BY ATB.
 */
export function downloadTurkishPdf(payload: PdfReportPayload): void {
  const generatedAt = new Date().toLocaleDateString('tr-TR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const pages: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D }[] = [];
  let current = createPageCanvas();
  pages.push(current);
  let y = TOP_BODY_Y;

  const ensureSpace = (needed: number) => {
    if (y + needed > BOTTOM_LIMIT_Y) {
      current = createPageCanvas();
      pages.push(current);
      y = TOP_BODY_Y;
    }
  };

  // Title Block on page 1
  const { ctx } = current;
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 40px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif';
  const titleLines = wrapText(ctx, payload.title, CONTENT_W);
  for (const line of titleLines) {
    ctx.fillText(line, MARGIN_X, y);
    y += 48;
  }

  ctx.fillStyle = '#334155';
  ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
  const subLines = wrapText(ctx, payload.subtitle, CONTENT_W);
  for (const line of subLines) {
    ctx.fillText(line, MARGIN_X, y);
    y += 30;
  }

  y += 6;
  ctx.fillStyle = '#64748B';
  ctx.font = '500 16px "IBM Plex Mono", monospace';
  ctx.fillText(payload.metaLine, MARGIN_X, y);
  y += 34;

  // Sections
  for (const section of payload.sections) {
    ensureSpace(88);
    const c = current.ctx;
    c.fillStyle = '#0B4F8A';
    c.font = '700 24px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif';
    c.fillText(section.heading, MARGIN_X, y);
    y += 12;

    c.strokeStyle = '#CBD5E1';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(MARGIN_X, y);
    c.lineTo(PAGE_W - MARGIN_X, y);
    c.stroke();
    y += 28;

    // Metric strip
    if (section.metrics && section.metrics.length > 0) {
      ensureSpace(105);
      const mc = current.ctx;
      const gap = 16;
      const count = section.metrics.length;
      const cardW = (CONTENT_W - gap * (count - 1)) / count;
      section.metrics.forEach((m, idx) => {
        const x = MARGIN_X + idx * (cardW + gap);
        mc.fillStyle = '#F6F8FB';
        mc.strokeStyle = '#E2E8F0';
        mc.lineWidth = 1.5;
        mc.fillRect(x, y, cardW, 82);
        mc.strokeRect(x, y, cardW, 82);

        mc.fillStyle = '#64748B';
        mc.font = '500 15px "Plus Jakarta Sans", sans-serif';
        mc.fillText(m.label, x + 18, y + 28);

        mc.fillStyle = '#0F172A';
        mc.font = '700 28px "IBM Plex Mono", monospace';
        mc.fillText(m.value, x + 18, y + 64);
      });
      y += 108;
    }

    // Paragraphs
    if (section.paragraphs) {
      for (const p of section.paragraphs) {
        current.ctx.font = '400 19px "Plus Jakarta Sans", sans-serif';
        const lines = wrapText(current.ctx, p, CONTENT_W);
        for (const line of lines) {
          ensureSpace(30);
          current.ctx.fillStyle = '#1E293B';
          current.ctx.font = '400 19px "Plus Jakarta Sans", sans-serif';
          current.ctx.fillText(line, MARGIN_X, y);
          y += 28;
        }
        y += 8;
      }
    }

    // Table
    if (section.table && section.table.headers.length > 0) {
      const { headers, rows, colWidths } = section.table;
      const weights = colWidths ?? headers.map(() => 1 / headers.length);
      const widths = weights.map((w) => w * CONTENT_W);

      const drawTableHeader = () => {
        ensureSpace(46);
        const tc = current.ctx;
        tc.fillStyle = '#0F172A';
        tc.fillRect(MARGIN_X, y, CONTENT_W, 38);
        let cx = MARGIN_X;
        tc.fillStyle = '#FFFFFF';
        tc.font = '600 15px "Plus Jakarta Sans", sans-serif';
        headers.forEach((h, i) => {
          tc.fillText(h, cx + 10, y + 24, widths[i] - 18);
          cx += widths[i];
        });
        y += 38;
      };

      drawTableHeader();

      rows.forEach((row, rIdx) => {
        current.ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
        const wrappedCols = row.map((cell, i) => wrapText(current.ctx, String(cell ?? ''), Math.max(40, widths[i] - 20)));
        const maxLines = Math.max(...wrappedCols.map((l) => l.length), 1);
        const rowH = maxLines * 21 + 16;

        if (y + rowH > BOTTOM_LIMIT_Y) {
          current = createPageCanvas();
          pages.push(current);
          y = TOP_BODY_Y;
          drawTableHeader();
        }

        const rc = current.ctx;
        rc.fillStyle = rIdx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
        rc.fillRect(MARGIN_X, y, CONTENT_W, rowH);
        rc.strokeStyle = '#E2E8F0';
        rc.lineWidth = 1;
        rc.strokeRect(MARGIN_X, y, CONTENT_W, rowH);

        let cx = MARGIN_X;
        rc.fillStyle = '#1E293B';
        rc.font = '400 15px "Plus Jakarta Sans", sans-serif';
        wrappedCols.forEach((lines, i) => {
          lines.forEach((line, lIdx) => {
            rc.fillText(line, cx + 10, y + 22 + lIdx * 21);
          });
          cx += widths[i];
        });
        y += rowH;
      });
      y += 22;
    }

    y += 14;
  }

  // Stamp header & footer on every page and assemble PDF
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const totalPages = pages.length;

  pages.forEach((p, idx) => {
    drawHeaderAndFooter(p.ctx, idx + 1, totalPages, payload.title, generatedAt);
    const imgData = p.canvas.toDataURL('image/jpeg', 0.92);
    if (idx > 0) pdf.addPage();
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
  });

  pdf.save(payload.fileName.endsWith('.pdf') ? payload.fileName : `${payload.fileName}.pdf`);
}
