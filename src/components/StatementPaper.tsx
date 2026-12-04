import { BUSINESS_UNITS, DEFAULT_CLOSING_SENTENCE } from '../data/templates';
import { BusinessUnitId, StatementFormData } from '../types/statement';
import {
  formatIndonesianDate,
  formatNikDanNama,
  getStatementRuledLines,
  splitAddressIntoTwoLines,
} from '../utils/statementHelpers';
import { KawanLamaLogo } from './KawanLamaLogo';

interface StatementPaperProps {
  data: StatementFormData;
  onToggleUnit?: (unitId: BusinessUnitId) => void;
  interactive?: boolean;
}

export function StatementPaper({
  data,
  onToggleUnit,
  interactive = true,
}: StatementPaperProps) {
  const [addressLine1, addressLine2] = splitAddressIntoTwoLines(data.alamat);
  const { lines: statementLines } = getStatementRuledLines(data.isiPernyataan);
  const nikDanNama = formatNikDanNama(data.nik, data.nama);
  const printedName = data.namaTandaTanganCustom.trim() || data.nama.trim();
  const formattedDatePlace = [data.tempat.trim(), formatIndonesianDate(data.tanggal)]
    .filter(Boolean)
    .join(', ');

  const col0 = BUSINESS_UNITS.filter((u) => u.column === 0);
  const col1 = BUSINESS_UNITS.filter((u) => u.column === 1);
  const col2 = BUSINESS_UNITS.filter((u) => u.column === 2);

  const renderCheckboxItem = (unitId: BusinessUnitId, label: string) => {
    const isChecked = data.selectedUnits.includes(unitId);
    const isOthers = unitId === 'others';

    return (
      <div
        key={unitId}
        onClick={interactive && onToggleUnit ? () => onToggleUnit(unitId) : undefined}
        role={interactive && onToggleUnit ? 'checkbox' : undefined}
        aria-checked={interactive && onToggleUnit ? isChecked : undefined}
        tabIndex={interactive && onToggleUnit ? 0 : undefined}
        onKeyDown={
          interactive && onToggleUnit
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleUnit(unitId);
                }
              }
            : undefined
        }
        className={`flex items-center gap-[7px] text-[10.5px] leading-[15px] text-[#111111] ${
          interactive && onToggleUnit
            ? 'cursor-pointer rounded-[2px] hover:bg-slate-100/80 transition-colors'
            : ''
        }`}
      >
        <span className="relative flex h-[11.5px] w-[11.5px] shrink-0 items-center justify-center border-[1.2px] border-[#111111] bg-white">
          {isChecked && (
            <svg
              viewBox="0 0 12 12"
              className="h-[10px] w-[10px] text-[#111111]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 6.5 L4.8 9.3 L10.2 2.8" />
            </svg>
          )}
        </span>
        {isOthers ? (
          <div className="flex min-w-0 flex-1 items-baseline gap-1">
            <span className="shrink-0">{label}</span>
            <span className="min-w-0 flex-1 truncate border-b border-[#111111] px-0.5 text-[10px] font-medium leading-[13px]">
              {data.otherUnitName.trim() || '\u00A0'}
            </span>
          </div>
        ) : (
          <span className="whitespace-nowrap">{label}</span>
        )}
      </div>
    );
  };

  return (
    <div
      className="print-paper relative bg-white text-[#111111] shadow-[0_12px_40px_rgba(15,23,42,0.12)] ring-1 ring-slate-900/5"
      style={{
        width: '794px',
        height: '1123px',
        padding: '22px',
        boxSizing: 'border-box',
      }}
    >
      {/* Main Outer Corporate Frame */}
      <div className="flex h-full w-full flex-col border-[1.6px] border-[#111111] bg-white">
        {/* Header Section */}
        <div className="grid grid-cols-[24.5%_75.5%] border-b-[1.5px] border-[#111111]">
          {/* Left: Kawan Lama Group Logo */}
          <div className="flex items-center justify-center border-r-[1.5px] border-[#111111] px-2 py-3">
            <KawanLamaLogo />
          </div>

          {/* Right: Title + Doc Code + Business Unit Checkboxes */}
          <div className="flex flex-col">
            {/* Top Row: SURAT PERNYATAAN & Dokumen Code */}
            <div className="grid grid-cols-[76%_24%] border-b-[1.5px] border-[#111111]">
              <div className="flex h-[44px] items-center justify-center border-r-[1.5px] border-[#111111] px-2">
                <h1 className="text-[21.5px] font-bold tracking-[0.02em] text-[#111111]">
                  SURAT PERNYATAAN
                </h1>
              </div>
              <div className="flex h-[44px] flex-col justify-center px-2 py-1 leading-tight">
                <span className="text-[11px] font-medium text-[#111111]">Dokumen :</span>
                <span className="pl-1 text-[11.5px] font-bold tracking-[-0.01em] text-[#111111] tabular-nums">
                  {data.documentCode || 'F-SS2.3-03 (00)'}
                </span>
              </div>
            </div>

            {/* Bottom Row: 3x3 Business Unit Checkboxes */}
            <div className="grid h-[68px] grid-cols-[36%_33.5%_30.5%] items-center px-3.5 py-1.5">
              <div className="flex flex-col gap-[5px]">
                {col0.map((u) => renderCheckboxItem(u.id, u.label))}
              </div>
              <div className="flex flex-col gap-[5px]">
                {col1.map((u) => renderCheckboxItem(u.id, u.label))}
              </div>
              <div className="flex flex-col gap-[5px]">
                {col2.map((u) => renderCheckboxItem(u.id, u.label))}
              </div>
            </div>
          </div>
        </div>

        {/* Body Content Area */}
        <div className="flex flex-1 flex-col px-[16px] pt-[18px] pb-[24px]">
          <p className="text-[12.5px] leading-[18px] text-[#111111]">
            Yang bertanda tangan di bawah ini :
          </p>

          {/* Identity Fields Block */}
          <div className="mt-[12px] flex flex-col gap-[5px] text-[12.5px] leading-[18px]">
            {/* NIK dan Nama */}
            <div className="flex items-end">
              <span className="w-[132px] shrink-0">NIK dan Nama</span>
              <span className="w-[16px] shrink-0">:</span>
              <div className="min-h-[18px] flex-1 truncate border-b-[1.1px] border-[#111111] px-1 pb-[1px] text-[12.2px] font-medium">
                {nikDanNama || '\u00A0'}
              </div>
            </div>

            {/* Alamat Line 1 */}
            <div className="flex items-end">
              <span className="w-[132px] shrink-0">Alamat</span>
              <span className="w-[16px] shrink-0">:</span>
              <div className="min-h-[18px] flex-1 truncate border-b-[1.1px] border-[#111111] px-1 pb-[1px] text-[12.2px] font-medium">
                {addressLine1 || '\u00A0'}
              </div>
            </div>

            {/* Alamat Line 2 */}
            <div className="flex items-end">
              <span className="w-[132px] shrink-0">&nbsp;</span>
              <span className="w-[16px] shrink-0">&nbsp;</span>
              <div className="min-h-[18px] flex-1 truncate border-b-[1.1px] border-[#111111] px-1 pb-[1px] text-[12.2px] font-medium">
                {addressLine2 || '\u00A0'}
              </div>
            </div>

            {/* Jabatan */}
            <div className="mt-[2px] flex items-end">
              <span className="w-[132px] shrink-0">Jabatan</span>
              <span className="w-[16px] shrink-0">:</span>
              <div className="min-h-[18px] flex-1 truncate border-b-[1.1px] border-[#111111] px-1 pb-[1px] text-[12.2px] font-medium">
                {data.jabatan.trim() || '\u00A0'}
              </div>
            </div>

            {/* Nama Site/BU */}
            <div className="flex items-end">
              <span className="w-[132px] shrink-0">Nama Site/BU</span>
              <span className="w-[16px] shrink-0">:</span>
              <div className="min-h-[18px] flex-1 truncate border-b-[1.1px] border-[#111111] px-1 pb-[1px] text-[12.2px] font-medium">
                {data.namaSiteBu.trim() || '\u00A0'}
              </div>
            </div>
          </div>

          {/* Menerangkan bahwa : */}
          <p className="mt-[20px] text-[12.5px] leading-[18px] text-[#111111]">
            Menerangkan bahwa :
          </p>

          {/* 20 Horizontal Ruled Statement Lines */}
          <div className="mt-[8px] flex flex-col">
            {statementLines.map((line, index) => (
              <div
                key={index}
                className="flex h-[22.5px] items-end border-b-[1px] border-[#111111] px-[3px] pb-[2px] text-[12px] leading-[16px] text-[#111111]"
              >
                <span className="block w-full truncate">{line || '\u00A0'}</span>
              </div>
            ))}
          </div>

          {/* Closing Statement */}
          <p className="mt-[22px] text-[12.2px] leading-[18px] text-[#111111]">
            {data.kalimatPenutup.trim() || DEFAULT_CLOSING_SENTENCE}
          </p>

          {/* Bottom Signature Block */}
          <div className="mt-auto pt-[26px]">
            {data.showDatePlace && formattedDatePlace && (
              <p className="mb-[2px] text-[12px] leading-[17px] text-[#111111]">
                {formattedDatePlace}
              </p>
            )}
            <p className="text-[12.5px] leading-[18px] text-[#111111]">Dibuat oleh,</p>

            {/* Signature Visual Canvas / Box */}
            <div className="relative mt-[4px] flex h-[68px] w-[228px] items-center justify-center">
              {data.showMateraiBox && (
                <div className="pointer-events-none absolute left-[6px] top-[10px] flex h-[42px] w-[64px] flex-col items-center justify-center border border-dashed border-slate-400 text-center text-[8px] font-medium leading-[11px] text-slate-500">
                  <span>MATERAI</span>
                  <span>Rp 10.000</span>
                </div>
              )}

              {data.signature.mode === 'draw' && data.signature.drawDataUrl && (
                <img
                  src={data.signature.drawDataUrl}
                  alt="Tanda tangan digital"
                  className="relative z-10 max-h-[64px] max-w-[200px] object-contain"
                />
              )}

              {data.signature.mode === 'upload' && data.signature.uploadDataUrl && (
                <img
                  src={data.signature.uploadDataUrl}
                  alt="Tanda tangan unggahan"
                  className="relative z-10 max-h-[64px] max-w-[200px] object-contain"
                />
              )}

              {data.signature.mode === 'type' && data.signature.typedText.trim() && (
                <span
                  className={`relative z-10 max-w-[205px] truncate text-[32px] leading-none ${
                    data.signature.typedStyle === 'elegant'
                      ? 'font-signature-elegant font-semibold'
                      : 'font-signature-natural font-semibold'
                  }`}
                  style={{ color: data.signature.inkColor || '#0f172a' }}
                >
                  {data.signature.typedText.trim()}
                </span>
              )}
            </div>

            {/* Printed Name inside Parentheses: ( ___________________ ) */}
            <div className="flex w-[232px] items-end leading-none">
              <span className="text-[19px] font-semibold text-[#111111]">(</span>
              <div className="mx-[4px] flex-1 border-b-[1.4px] border-[#111111] pb-[3px] text-center">
                <span className="block truncate text-[12px] font-semibold text-[#111111]">
                  {printedName || '\u00A0'}
                </span>
              </div>
              <span className="text-[19px] font-semibold text-[#111111]">)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
