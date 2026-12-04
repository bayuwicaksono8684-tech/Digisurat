import { ArchivedStatement, BusinessUnitId, StatementFormData } from '../types/statement';
import { BUSINESS_UNITS, TOTAL_STATEMENT_LINES } from '../data/templates';

const DRAFT_STORAGE_KEY = 'klg_surat_pernyataan_draft_v1';
const ARCHIVE_STORAGE_KEY = 'klg_surat_pernyataan_archive_v1';

const MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function formatIndonesianDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (Number.isNaN(year) || Number.isNaN(day) || monthIdx < 0 || monthIdx > 11) {
    return isoDate;
  }
  return `${day} ${MONTHS_ID[monthIdx]} ${year}`;
}

export function formatDateTimeId(isoTimestamp: string): string {
  try {
    const date = new Date(isoTimestamp);
    const day = String(date.getDate()).padStart(2, '0');
    const month = MONTHS_ID[date.getMonth()]?.slice(0, 3) ?? '';
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const mins = String(date.getMinutes()).padStart(2, '0');
    return `${day} ${month} ${year}, ${hours}:${mins}`;
  } catch {
    return isoTimestamp;
  }
}

export function formatNikDanNama(nik: string, nama: string): string {
  const cleanNik = nik.trim();
  const cleanNama = nama.trim();
  if (cleanNik && cleanNama) {
    return `${cleanNik} / ${cleanNama}`;
  }
  return cleanNik || cleanNama;
}

export function getSelectedUnitLabels(units: BusinessUnitId[], otherUnitName: string): string[] {
  return units.map((id) => {
    if (id === 'others') {
      return otherUnitName.trim() ? `Others: ${otherUnitName.trim()}` : 'Others';
    }
    return BUSINESS_UNITS.find((u) => u.id === id)?.label ?? id;
  });
}

/**
 * Deterministic word-wrapper that breaks text into visual lines matching
 * the horizontal width of the A4 ruled lines (~92 chars per line for statement body,
 * ~72 chars per line for address).
 */
export function wrapTextToLines(text: string, maxCharsPerLine: number): string[] {
  if (!text) return [];
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    if (paragraph.trim() === '') {
      lines.push('');
      continue;
    }

    const words = paragraph.split(/(\s+)/);
    let currentLine = '';

    for (const token of words) {
      if (token === '') continue;

      if (currentLine.length + token.length <= maxCharsPerLine) {
        currentLine += token;
      } else {
        if (currentLine.trim().length > 0) {
          lines.push(currentLine.trimEnd());
          currentLine = token.trimStart();
        } else {
          // Single very long word — break cleanly
          let remaining = token;
          while (remaining.length > maxCharsPerLine) {
            lines.push(remaining.slice(0, maxCharsPerLine));
            remaining = remaining.slice(maxCharsPerLine);
          }
          currentLine = remaining;
        }
      }
    }

    if (currentLine.length > 0) {
      lines.push(currentLine.trimEnd());
    }
  }

  return lines;
}

export function splitAddressIntoTwoLines(alamat: string): [string, string] {
  const wrapped = wrapTextToLines(alamat.trim(), 76);
  if (wrapped.length === 0) return ['', ''];
  if (wrapped.length === 1) return [wrapped[0], ''];
  return [wrapped[0], wrapped.slice(1).join(' ').slice(0, 82)];
}

export function getStatementRuledLines(isiPernyataan: string): {
  lines: string[];
  usedCount: number;
  overflowCount: number;
} {
  const wrapped = wrapTextToLines(isiPernyataan, 94);
  const overflowCount = Math.max(0, wrapped.length - TOTAL_STATEMENT_LINES);
  const padded: string[] = [];
  for (let i = 0; i < TOTAL_STATEMENT_LINES; i++) {
    padded.push(wrapped[i] ?? '');
  }
  return {
    lines: padded,
    usedCount: wrapped.length,
    overflowCount,
  };
}

export function loadDraftFromStorage(): StatementFormData | null {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StatementFormData;
  } catch {
    return null;
  }
}

export function saveDraftToStorage(data: StatementFormData): void {
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadArchiveFromStorage(): ArchivedStatement[] {
  try {
    const raw = localStorage.getItem(ARCHIVE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ArchivedStatement[]) : [];
  } catch {
    return [];
  }
}

export function saveArchiveToStorage(items: ArchivedStatement[]): void {
  try {
    localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota issues
  }
}

export function sanitizeFilenameSegment(value: string, fallback: string): string {
  const clean = value
    .trim()
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 40);
  return clean || fallback;
}
