import {
  BUSINESS_UNITS,
  TOTAL_STATEMENT_LINES,
} from '../data/templates';
import { BusinessUnitId, StatementFormData } from '../types/statement';
import {
  formatIndonesianDate,
  getStatementRuledLines,
} from '../utils/statementHelpers';
import { SignaturePad } from './SignaturePad';

interface EditorPanelProps {
  data: StatementFormData;
  onChange: (updater: (prev: StatementFormData) => StatementFormData) => void;
  onToggleUnit: (unitId: BusinessUnitId) => void;
}

export function EditorPanel({
  data,
  onChange,
  onToggleUnit,
}: EditorPanelProps) {
  const { usedCount, overflowCount } = getStatementRuledLines(data.isiPernyataan);

  const updateField = <K extends keyof StatementFormData>(
    key: K,
    value: StatementFormData[K]
  ) => {
    onChange((prev) => ({
      ...prev,
      [key]: value,
      updatedAt: new Date().toISOString(),
    }));
  };

  return (
    <div className="divide-y divide-slate-200/80">
      {/* Unit Bisnis */}
      <section className="px-6 py-5">
        <div className="mb-3">
          <h2 className="text-sm font-semibold text-slate-900">Unit Bisnis</h2>
        </div>

        <div className="space-y-1.5">
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {BUSINESS_UNITS.map((unit) => {
              const checked = data.selectedUnits.includes(unit.id);
              return (
                <label
                  key={unit.id}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs transition-colors ${
                    checked
                      ? 'border-slate-900 bg-slate-50 font-medium text-slate-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleUnit(unit.id)}
                    className="h-3.5 w-3.5 shrink-0 rounded border-slate-300 accent-slate-900"
                  />
                  <span className="truncate">
                    {unit.id === 'others' ? 'Others (Lainnya)' : unit.label}
                  </span>
                </label>
              );
            })}
          </div>

          {data.selectedUnits.includes('others') && (
            <div className="pt-2">
              <label
                htmlFor="otherUnitName"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                Nama Unit Lainnya
              </label>
              <input
                id="otherUnitName"
                type="text"
                value={data.otherUnitName}
                onChange={(e) => updateField('otherUnitName', e.target.value)}
                placeholder="Contoh: PT Kawan Lama Inovasi"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
            </div>
          )}
        </div>
      </section>

      {/* Identitas Penandatangan */}
      <section className="px-6 py-5">
        <div className="mb-3.5">
          <h2 className="text-sm font-semibold text-slate-900">
            Identitas Penandatangan
          </h2>
        </div>

        <div className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[140px_1fr]">
            <div>
              <label
                htmlFor="nik"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                NIK
              </label>
              <input
                id="nik"
                type="text"
                value={data.nik}
                onChange={(e) => updateField('nik', e.target.value)}
                placeholder="20240189"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="nama"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                Nama Lengkap
              </label>
              <input
                id="nama"
                type="text"
                value={data.nama}
                onChange={(e) => updateField('nama', e.target.value)}
                placeholder="Budi Santoso"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="alamat"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Alamat Lengkap
            </label>
            <textarea
              id="alamat"
              rows={2}
              value={data.alamat}
              onChange={(e) => updateField('alamat', e.target.value)}
              placeholder="Jl. Puri Kencana No. 1, Kembangan Selatan, Jakarta Barat 11610"
              className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="jabatan"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                Jabatan
              </label>
              <input
                id="jabatan"
                type="text"
                value={data.jabatan}
                onChange={(e) => updateField('jabatan', e.target.value)}
                placeholder="Store Operations Staff"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="namaSiteBu"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                Nama Site / BU
              </label>
              <input
                id="namaSiteBu"
                type="text"
                value={data.namaSiteBu}
                onChange={(e) => updateField('namaSiteBu', e.target.value)}
                placeholder="Living World Alam Sutera"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Isi Pernyataan */}
      <section className="px-6 py-5">
        <div className="mb-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Isi Pernyataan
          </h2>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label htmlFor="isiPernyataan" className="font-medium text-slate-600">
              Menerangkan bahwa :
            </label>
            <span
              className={`font-mono tabular-nums ${
                overflowCount > 0 ? 'font-semibold text-red-600' : 'text-slate-500'
              }`}
            >
              {usedCount} / {TOTAL_STATEMENT_LINES} baris
            </span>
          </div>

          <textarea
            id="isiPernyataan"
            rows={9}
            value={data.isiPernyataan}
            onChange={(e) => updateField('isiPernyataan', e.target.value)}
            placeholder="Tuliskan kronologi, klarifikasi, atau pernyataan resmi Anda di sini..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
          />

          {overflowCount > 0 && (
            <p className="mt-1.5 text-xs text-red-600">
              Peringatan: Teks melebihi kapasitas {TOTAL_STATEMENT_LINES} baris formulir sebanyak{' '}
              {overflowCount} baris. Mohon ringkas agar seluruh isi tercetak penuh.
            </p>
          )}
        </div>
      </section>

      {/* Pengesahan & Tanda Tangan */}
      <section className="px-6 py-5">
        <div className="mb-3.5">
          <h2 className="text-sm font-semibold text-slate-900">
            Pengesahan & Tanda Tangan Digital
          </h2>
        </div>

        <div className="space-y-4">
          {/* Tempat & Tanggal Otomatis */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tempat"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                Kota / Tempat
              </label>
              <input
                id="tempat"
                type="text"
                value={data.tempat}
                onChange={(e) => updateField('tempat', e.target.value)}
                placeholder="Jakarta"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="tanggalOtomatis"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                Tanggal Pembuatan
              </label>
              <input
                id="tanggalOtomatis"
                type="text"
                readOnly
                value={formatIndonesianDate(data.tanggal)}
                className="w-full cursor-default rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 tabular-nums focus:outline-none"
              />
            </div>
          </div>

          {/* Signature Studio */}
          <SignaturePad
            signature={data.signature}
            onChange={(nextSig) => updateField('signature', nextSig)}
          />

          {/* Custom Printed Name Override */}
          <div>
            <label
              htmlFor="namaTandaTanganCustom"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Nama Terang di Bawah Tanda Tangan (opsional)
            </label>
            <input
              id="namaTandaTanganCustom"
              type="text"
              value={data.namaTandaTanganCustom}
              onChange={(e) => updateField('namaTandaTanganCustom', e.target.value)}
              placeholder={data.nama.trim() || 'Otomatis mengikuti Nama Lengkap'}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
