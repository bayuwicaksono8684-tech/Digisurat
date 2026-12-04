import { useMemo, useState } from 'react';
import { Copy, Download, FileText, FolderOpen, Search, Trash2 } from 'lucide-react';
import { ArchivedStatement } from '../types/statement';
import {
  formatDateTimeId,
  formatNikDanNama,
  getSelectedUnitLabels,
} from '../utils/statementHelpers';

interface ArchiveViewProps {
  items: ArchivedStatement[];
  onLoadDraft: (item: ArchivedStatement) => void;
  onDuplicateDraft: (item: ArchivedStatement) => void;
  onDeleteDraft: (id: string) => void;
  onExportPdf: (item: ArchivedStatement) => void;
  onGoToEditor: () => void;
}

export function ArchiveView({
  items,
  onLoadDraft,
  onDuplicateDraft,
  onDeleteDraft,
  onExportPdf,
  onGoToEditor,
}: ArchiveViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const units = getSelectedUnitLabels(item.selectedUnits, item.otherUnitName).join(' ');
      return (
        item.archiveTitle.toLowerCase().includes(q) ||
        item.nama.toLowerCase().includes(q) ||
        item.nik.toLowerCase().includes(q) ||
        item.namaSiteBu.toLowerCase().includes(q) ||
        units.toLowerCase().includes(q) ||
        item.isiPernyataan.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery]);

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-8">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Arsip Surat Tersimpan
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Seluruh surat pernyataan tersimpan secara lokal di browser perangkat Anda untuk
            diakses, disunting ulang, atau diunduh kembali kapan saja.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, NIK, site, atau isi surat..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
          />
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <FileText className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            Belum ada surat di arsip
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
            Setiap surat yang Anda unduh melalui tombol &ldquo;Unduh PDF&rdquo; akan otomatis
            tersimpan salinannya di sini.
          </p>
          <button
            type="button"
            onClick={onGoToEditor}
            className="mt-5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
          >
            Buat Surat Pertama
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
          <p className="text-sm font-medium text-slate-900">
            Tidak ada arsip yang cocok dengan &ldquo;{searchQuery}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-3 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Tampilkan Semua ({items.length})
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="px-5 py-3">Judul / Ringkasan</th>
                  <th className="px-4 py-3">NIK / Nama</th>
                  <th className="px-4 py-3">Unit Bisnis & Site</th>
                  <th className="px-4 py-3">Disimpan</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((item) => {
                  const unitSummary =
                    getSelectedUnitLabels(item.selectedUnits, item.otherUnitName).join(', ') ||
                    'Belum dipilih';
                  const isConfirming = confirmDeleteId === item.id;

                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="max-w-[280px] px-5 py-3.5 align-top">
                        <div className="font-medium text-slate-900 truncate">
                          {item.archiveTitle}
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono tabular-nums">{item.documentCode}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">
                            {item.isiPernyataan.trim() || 'Isi pernyataan masih kosong'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-medium text-slate-800 whitespace-nowrap">
                          {formatNikDanNama(item.nik, item.nama) || 'Tanpa Nama'}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {item.jabatan.trim() || 'Jabatan belum diisi'}
                        </div>
                      </td>
                      <td className="max-w-[220px] px-4 py-3.5 align-top">
                        <div className="truncate text-xs font-medium text-slate-800">
                          {unitSummary}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-slate-500">
                          {item.namaSiteBu.trim() || '—'}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
                        {formatDateTimeId(item.savedAt)}
                      </td>
                      <td className="px-5 py-3.5 align-top text-right whitespace-nowrap">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-2">
                            <span className="text-xs text-red-600">Hapus arsip?</span>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteDraft(item.id);
                                setConfirmDeleteId(null);
                              }}
                              className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700"
                            >
                              Ya, Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onLoadDraft(item)}
                              title="Buka di Editor"
                              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                            >
                              <FolderOpen className="h-3.5 w-3.5" />
                              <span>Buka</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onExportPdf(item)}
                              title="Unduh PDF"
                              className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDuplicateDraft(item)}
                              title="Duplikat"
                              className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              title="Hapus"
                              className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
