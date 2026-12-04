import { BUSINESS_UNITS, TOTAL_STATEMENT_LINES } from '../data/templates';
import { StatementFormData } from '../types/statement';
import {
  formatIndonesianDate,
  formatNikDanNama,
  sanitizeFilenameSegment,
} from './statementHelpers';

// 200 DPI A4 canvas dimensions (210mm x 297mm)
const CANVAS_W = 1654;
const CANVAS_H = 2339;
const S = CANVAS_W / 794; // Scale factor relative to 96 DPI A4 (794 x 1123)

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Exact canvas word-wrapping using ctx.measureText so printed lines align
 * precisely within the right margin of the A4 ruled lines.
 */
function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  if (!text) return [];
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    if (paragraph.trim() === '') {
      lines.push('');
      continue;
    }

    const words = paragraph.split(' ');
    let currentLine = '';

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        currentLine = candidate;
      } else {
        if (currentLine) {
          lines.push(currentLine);
        }
        // Handle unusually long unbroken tokens
        if (ctx.measureText(word).width > maxWidth) {
          let chunk = '';
          for (const ch of word) {
            if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
              lines.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          currentLine = chunk;
        } else {
          currentLine = word;
        }
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }
  }

  return lines;
}

/**
 * Draws the geometric Kawan Lama Group diamond emblem cleanly at (cx, cy, size)
 */
function drawKawanLamaEmblem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
) {
  ctx.save();
  ctx.translate(x, y);
  const scale = size / 64;
  ctx.scale(scale, scale);

  // Outer white diamond fill
  ctx.beginPath();
  ctx.moveTo(32, 2);
  ctx.lineTo(62, 32);
  ctx.lineTo(32, 62);
  ctx.lineTo(2, 32);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  // Dark bottom-left triangle
  ctx.beginPath();
  ctx.moveTo(2, 32);
  ctx.lineTo(32, 32);
  ctx.lineTo(32, 62);
  ctx.closePath();
  ctx.fillStyle = '#1f2328';
  ctx.fill();

  // Dark bottom-right lower triangle
  ctx.beginPath();
  ctx.moveTo(32, 32);
  ctx.lineTo(62, 32);
  ctx.lineTo(32, 62);
  ctx.closePath();
  ctx.fillStyle = '#2d3239';
  ctx.fill();

  // Stylized white chevron notch on right side forming the "K" silhouette
  ctx.beginPath();
  ctx.moveTo(32, 32);
  ctx.lineTo(52, 22);
  ctx.lineTo(62, 32);
  ctx.lineTo(52, 42);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  // Dark top-right accent wedge
  ctx.beginPath();
  ctx.moveTo(32, 2);
  ctx.lineTo(52, 22);
  ctx.lineTo(32, 32);
  ctx.closePath();
  ctx.fillStyle = '#d1d5db';
  ctx.fill();

  // Crisp geometric inner strokes & outer diamond border
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'miter';

  // Outer diamond
  ctx.beginPath();
  ctx.moveTo(32, 2);
  ctx.lineTo(62, 32);
  ctx.lineTo(32, 62);
  ctx.lineTo(2, 32);
  ctx.closePath();
  ctx.stroke();

  // Vertical center spine
  ctx.beginPath();
  ctx.moveTo(32, 2);
  ctx.lineTo(32, 62);
  ctx.stroke();

  // Horizontal mid-line (left side)
  ctx.beginPath();
  ctx.moveTo(2, 32);
  ctx.lineTo(32, 32);
  ctx.stroke();

  // Upper & lower K-arms
  ctx.beginPath();
  ctx.moveTo(32, 32);
  ctx.lineTo(52, 22);
  ctx.moveTo(32, 32);
  ctx.lineTo(52, 42);
  ctx.moveTo(17, 17);
  ctx.lineTo(32, 32);
  ctx.stroke();

  ctx.restore();
}

export async function renderStatementToCanvas(
  data: StatementFormData
): Promise<HTMLCanvasElement> {
  // Ensure web fonts (including signature script fonts) are loaded before drawing
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Tidak dapat membuat konteks gambar A4.');
  }

  // Pure white A4 background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Outer frame coordinates (matching exact margins of F-SS2.3-03 (00))
  const frameX = 22 * S;
  const frameY = 22 * S;
  const frameW = CANVAS_W - 44 * S;
  const frameH = CANVAS_H - 44 * S;

  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 1.6 * S;
  ctx.strokeRect(frameX, frameY, frameW, frameH);

  // Header dimensions
  const headerH = 112 * S;
  const logoColW = frameW * 0.245;
  const rightAreaX = frameX + logoColW;
  const rightAreaW = frameW - logoColW;
  const topRowH = 44 * S;
  const docColW = rightAreaW * 0.24;
  const titleColW = rightAreaW - docColW;

  // Header dividers
  ctx.beginPath();
  // Bottom of header
  ctx.moveTo(frameX, frameY + headerH);
  ctx.lineTo(frameX + frameW, frameY + headerH);
  // Vertical between logo and right area
  ctx.moveTo(rightAreaX, frameY);
  ctx.lineTo(rightAreaX, frameY + headerH);
  // Horizontal between title row and checkboxes row
  ctx.moveTo(rightAreaX, frameY + topRowH);
  ctx.lineTo(frameX + frameW, frameY + topRowH);
  // Vertical between SURAT PERNYATAAN and Dokumen
  ctx.moveTo(rightAreaX + titleColW, frameY);
  ctx.lineTo(rightAreaX + titleColW, frameY + topRowH);
  ctx.stroke();

  // Logo Cell Content
  drawKawanLamaEmblem(ctx, frameX + 8 * S, frameY + 34 * S, 42 * S);

  ctx.fillStyle = '#111111';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 ${17.5 * S}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.fillText('Kawan Lama', frameX + 54 * S, frameY + 56 * S);

  ctx.font = `700 ${8.8 * S}px "Plus Jakarta Sans", Arial, sans-serif`;
  const groupLetters = 'GROUP'.split('');
  let gx = frameX + 120 * S;
  for (const ch of groupLetters) {
    ctx.fillText(ch, gx, frameY + 69 * S);
    gx += 10.2 * S;
  }

  // Title Cell: SURAT PERNYATAAN
  ctx.font = `700 ${21.5 * S}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SURAT PERNYATAAN', rightAreaX + titleColW / 2, frameY + topRowH / 2 + 1 * S);

  // Document Code Cell
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `500 ${11 * S}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.fillText('Dokumen :', rightAreaX + titleColW + 8 * S, frameY + 18 * S);

  ctx.font = `700 ${11.5 * S}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.fillText(
    data.documentCode || 'F-SS2.3-03 (00)',
    rightAreaX + titleColW + 12 * S,
    frameY + 35 * S
  );

  // Business Unit Checkboxes (3 cols x 3 rows)
  const cbAreaY = frameY + topRowH;
  const colOffsets = [16 * S, rightAreaW * 0.365, rightAreaW * 0.70];
  const rowOffsets = [11 * S, 30 * S, 49 * S];
  const boxSize = 11.5 * S;

  ctx.font = `400 ${10.5 * S}px "Plus Jakarta Sans", Arial, sans-serif`;

  for (const unit of BUSINESS_UNITS) {
    const ux = rightAreaX + colOffsets[unit.column];
    const uy = cbAreaY + rowOffsets[unit.row];
    const checked = data.selectedUnits.includes(unit.id);

    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 1.2 * S;
    ctx.strokeRect(ux, uy, boxSize, boxSize);

    if (checked) {
      ctx.beginPath();
      ctx.lineWidth = 1.8 * S;
      ctx.moveTo(ux + 2.2 * S, uy + boxSize * 0.54);
      ctx.lineTo(ux + boxSize * 0.44, uy + boxSize - 2.4 * S);
      ctx.lineTo(ux + boxSize - 1.8 * S, uy + 2.2 * S);
      ctx.stroke();
    }

    ctx.fillStyle = '#111111';
    ctx.textBaseline = 'top';
    ctx.fillText(unit.label, ux + boxSize + 8 * S, uy + 0.5 * S);

    if (unit.id === 'others') {
      const lineStartX = ux + boxSize + 47 * S;
      const lineEndX = frameX + frameW - 14 * S;
      const lineY = uy + boxSize + 0.5 * S;

      ctx.beginPath();
      ctx.lineWidth = 1.1 * S;
      ctx.moveTo(lineStartX, lineY);
      ctx.lineTo(lineEndX, lineY);
      ctx.stroke();

      if (data.otherUnitName.trim()) {
        ctx.save();
        ctx.font = `500 ${9.5 * S}px "Plus Jakarta Sans", Arial, sans-serif`;
        ctx.fillText(data.otherUnitName.trim(), lineStartX + 3 * S, uy + 0.5 * S, lineEndX - lineStartX - 4 * S);
        ctx.restore();
      }
    }
  }

  // Body margins inside frame
  const bodyX = frameX + 16 * S;
  const bodyRight = frameX + frameW - 16 * S;
  const bodyW = bodyRight - bodyX;
  let cursorY = frameY + headerH + 26 * S;

  // Intro line
  ctx.fillStyle = '#111111';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `400 ${12.5 * S}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.fillText('Yang bertanda tangan di bawah ini :', bodyX, cursorY);

  // Structured identity rows
  const colonX = bodyX + 132 * S;
  const fieldLineX = bodyX + 148 * S;
  const fieldLineW = bodyRight - fieldLineX;

  const drawIdentityRow = (label: string, value: string, y: number, showColon = true) => {
    ctx.fillStyle = '#111111';
    ctx.font = `400 ${12.5 * S}px "Plus Jakarta Sans", Arial, sans-serif`;
    if (label) {
      ctx.fillText(label, bodyX, y);
    }
    if (showColon) {
      ctx.fillText(':', colonX, y);
    }

    ctx.beginPath();
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 1.1 * S;
    ctx.moveTo(fieldLineX, y + 3 * S);
    ctx.lineTo(bodyRight, y + 3 * S);
    ctx.stroke();

    if (value) {
      ctx.font = `500 ${12.2 * S}px "Plus Jakarta Sans", Arial, sans-serif`;
      ctx.fillText(value, fieldLineX + 4 * S, y - 0.5 * S, fieldLineW - 8 * S);
    }
  };

  cursorY += 28 * S;
  drawIdentityRow('NIK dan Nama', formatNikDanNama(data.nik, data.nama), cursorY);

  // Wrap address accurately onto 2 lines
  ctx.font = `500 ${12.2 * S}px "Plus Jakarta Sans", Arial, sans-serif`;
  const addrLines = wrapCanvasText(ctx, data.alamat.trim(), fieldLineW - 10 * S);
  const addrLine1 = addrLines[0] ?? '';
  const addrLine2 = addrLines.length > 1 ? addrLines.slice(1).join(' ') : '';

  cursorY += 23 * S;
  drawIdentityRow('Alamat', addrLine1, cursorY);

  cursorY += 21 * S;
  drawIdentityRow('', addrLine2, cursorY, false);

  cursorY += 23 * S;
  drawIdentityRow('Jabatan', data.jabatan.trim(), cursorY);

  cursorY += 23 * S;
  drawIdentityRow('Nama Site/BU', data.namaSiteBu.trim(), cursorY);

  // Menerangkan bahwa :
  cursorY += 35 * S;
  ctx.fillStyle = '#111111';
  ctx.font = `400 ${12.5 * S}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.fillText('Menerangkan bahwa :', bodyX, cursorY);

  // 20 ruled lines
  cursorY += 24 * S;
  const lineSpacing = 22.5 * S;

  ctx.font = `400 ${12 * S}px "Plus Jakarta Sans", Arial, sans-serif`;
  const wrappedStatement = wrapCanvasText(ctx, data.isiPernyataan, bodyW - 8 * S);

  for (let i = 0; i < TOTAL_STATEMENT_LINES; i++) {
    const y = cursorY + i * lineSpacing;

    ctx.beginPath();
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 1.0 * S;
    ctx.moveTo(bodyX, y);
    ctx.lineTo(bodyRight, y);
    ctx.stroke();

    const textLine = wrappedStatement[i];
    if (textLine) {
      ctx.fillStyle = '#111111';
      ctx.fillText(textLine, bodyX + 3 * S, y - 4.5 * S, bodyW - 6 * S);
    }
  }

  // Closing sentence
  cursorY += (TOTAL_STATEMENT_LINES - 1) * lineSpacing + 38 * S;
  ctx.fillStyle = '#111111';
  ctx.font = `400 ${12.2 * S}px "Plus Jakarta Sans", Arial, sans-serif`;
  const closingLines = wrapCanvasText(
    ctx,
    data.kalimatPenutup.trim() ||
      'Demikian surat ini saya buat sebenar-benarnya untuk dapat digunakan sebagaimana mestinya.',
    bodyW
  );
  closingLines.slice(0, 2).forEach((line, idx) => {
    ctx.fillText(line, bodyX, cursorY + idx * 18 * S);
  });

  // Signature block (aligned cleanly near the bottom matching the scan)
  const sigBaseY = frameY + frameH - 135 * S;

  if (data.showDatePlace && (data.tempat.trim() || data.tanggal)) {
    const dateLabel = [data.tempat.trim(), formatIndonesianDate(data.tanggal)]
      .filter(Boolean)
      .join(', ');
    ctx.fillStyle = '#111111';
    ctx.font = `400 ${12 * S}px "Plus Jakarta Sans", Arial, sans-serif`;
    ctx.fillText(dateLabel, bodyX, sigBaseY - 19 * S);
  }

  ctx.fillStyle = '#111111';
  ctx.font = `400 ${12.5 * S}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.fillText('Dibuat oleh,', bodyX, sigBaseY);

  // Optional Materai Rp 10.000 guide box
  if (data.showMateraiBox) {
    const mx = bodyX + 6 * S;
    const my = sigBaseY + 14 * S;
    const mw = 64 * S;
    const mh = 42 * S;
    ctx.save();
    ctx.setLineDash([4 * S, 3 * S]);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1 * S;
    ctx.strokeRect(mx, my, mw, mh);
    ctx.setLineDash([]);
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'center';
    ctx.font = `500 ${8 * S}px "Plus Jakarta Sans", Arial, sans-serif`;
    ctx.fillText('MATERAI', mx + mw / 2, my + 18 * S);
    ctx.fillText('Rp 10.000', mx + mw / 2, my + 30 * S);
    ctx.restore();
  }

  // Draw signature (hand-drawn, uploaded, or typed)
  const sigBoxX = bodyX + 10 * S;
  const sigBoxY = sigBaseY + 6 * S;
  const sigBoxW = 200 * S;
  const sigBoxH = 66 * S;

  if (data.signature.mode === 'draw' && data.signature.drawDataUrl) {
    try {
      const img = await loadImage(data.signature.drawDataUrl);
      const ratio = Math.min(sigBoxW / img.width, sigBoxH / img.height);
      const dw = img.width * ratio;
      const dh = img.height * ratio;
      ctx.drawImage(img, sigBoxX + (sigBoxW - dw) / 2, sigBoxY + (sigBoxH - dh) / 2, dw, dh);
    } catch {
      // Ignore failed signature image decode
    }
  } else if (data.signature.mode === 'upload' && data.signature.uploadDataUrl) {
    try {
      const img = await loadImage(data.signature.uploadDataUrl);
      const ratio = Math.min(sigBoxW / img.width, sigBoxH / img.height);
      const dw = img.width * ratio;
      const dh = img.height * ratio;
      ctx.drawImage(img, sigBoxX + (sigBoxW - dw) / 2, sigBoxY + (sigBoxH - dh) / 2, dw, dh);
    } catch {
      // Ignore failed signature image decode
    }
  } else if (data.signature.mode === 'type' && data.signature.typedText.trim()) {
    ctx.save();
    ctx.fillStyle = data.signature.inkColor || '#0f172a';
    const fontFamily =
      data.signature.typedStyle === 'elegant'
        ? '"Dancing Script", cursive'
        : '"Caveat", cursive';
    ctx.font = `600 ${32 * S}px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      data.signature.typedText.trim(),
      sigBoxX + sigBoxW / 2,
      sigBoxY + sigBoxH / 2 + 4 * S,
      sigBoxW
    );
    ctx.restore();
  }

  // Printed name and parentheses line: ( ________________________ )
  const nameLineY = sigBaseY + 84 * S;
  const parenLeftX = bodyX;
  const underlineStartX = bodyX + 12 * S;
  const underlineEndX = bodyX + 216 * S;
  const parenRightX = bodyX + 221 * S;

  ctx.fillStyle = '#111111';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `600 ${19 * S}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.fillText('(', parenLeftX, nameLineY);
  ctx.fillText(')', parenRightX, nameLineY);

  ctx.beginPath();
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 1.4 * S;
  ctx.moveTo(underlineStartX, nameLineY + 1 * S);
  ctx.lineTo(underlineEndX, nameLineY + 1 * S);
  ctx.stroke();

  const printedName = data.namaTandaTanganCustom.trim() || data.nama.trim();
  if (printedName) {
    ctx.save();
    ctx.fillStyle = '#111111';
    ctx.textAlign = 'center';
    ctx.font = `600 ${12 * S}px "Plus Jakarta Sans", Arial, sans-serif`;
    ctx.fillText(
      printedName,
      (underlineStartX + underlineEndX) / 2,
      nameLineY - 4 * S,
      underlineEndX - underlineStartX - 8 * S
    );
    ctx.restore();
  }

  return canvas;
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Pure TypeScript PDF 1.4 binary writer embedding a 200-DPI A4 JPEG image
 * at exact ISO 216 A4 dimensions (595.28 x 841.89 pt). Zero external dependencies.
 */
function buildSinglePageA4Pdf(jpegBytes: Uint8Array, imgW: number, imgH: number): Blob {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let offset = 0;

  const pushStr = (str: string) => {
    const bytes = enc.encode(str);
    chunks.push(bytes);
    offset += bytes.length;
  };

  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    offset += bytes.length;
  };

  const objOffsets: number[] = [];

  pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  // Obj 1: Catalog
  objOffsets.push(offset);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // Obj 2: Pages
  objOffsets.push(offset);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // Obj 3: Page (A4 = 595.28 x 841.89 pt)
  objOffsets.push(offset);
  pushStr(
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n'
  );

  // Obj 4: JPEG Image XObject
  objOffsets.push(offset);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  // Obj 5: Content stream placing image full-bleed on A4
  const contentStream = 'q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n';
  objOffsets.push(offset);
  pushStr(
    `5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
  );

  // Cross-reference table
  const xrefStart = offset;
  pushStr(`xref\n0 ${objOffsets.length + 1}\n`);
  pushStr('0000000000 65535 f \n');
  for (const pos of objOffsets) {
    pushStr(`${String(pos).padStart(10, '0')} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${objOffsets.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
  );

  const totalSize = chunks.reduce((sum, c) => sum + c.length, 0);
  const output = new Uint8Array(totalSize);
  let pos = 0;
  for (const c of chunks) {
    output.set(c, pos);
    pos += c.length;
  }

  return new Blob([output], { type: 'application/pdf' });
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportStatementAsPdf(data: StatementFormData): Promise<void> {
  const canvas = await renderStatementToCanvas(data);
  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.96);
  const base64 = jpegDataUrl.split(',')[1];
  const jpegBytes = base64ToUint8Array(base64);
  const pdfBlob = buildSinglePageA4Pdf(jpegBytes, canvas.width, canvas.height);

  const namePart = sanitizeFilenameSegment(data.nama, 'Draft');
  const datePart = data.tanggal || new Date().toISOString().slice(0, 10);
  triggerBlobDownload(pdfBlob, `Surat_Pernyataan_${namePart}_${datePart}.pdf`);
}

export async function exportStatementAsPng(data: StatementFormData): Promise<void> {
  const canvas = await renderStatementToCanvas(data);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png', 1)
  );
  if (!blob) {
    throw new Error('Gagal membuat gambar PNG.');
  }

  const namePart = sanitizeFilenameSegment(data.nama, 'Draft');
  const datePart = data.tanggal || new Date().toISOString().slice(0, 10);
  triggerBlobDownload(blob, `Surat_Pernyataan_${namePart}_${datePart}.png`);
}
