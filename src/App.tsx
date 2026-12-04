import { useEffect, useRef, useState } from 'react';
import { Check, Download, Eye, EyeOff, FileText } from 'lucide-react';
import { ArchiveView } from './components/ArchiveView';
import { EditorPanel } from './components/EditorPanel';
import { StatementPaper } from './components/StatementPaper';
import { TemplateGallery } from './components/TemplateGallery';
import { createDefaultFormData, getTodayIsoDate } from './data/templates';
import {
  ArchivedStatement,
  BusinessUnitId,
  StatementFormData,
  StatementTemplate,
} from './types/statement';
import { exportStatementAsPdf } from './utils/exportDocument';
import {
  loadArchiveFromStorage,
  loadDraftFromStorage,
  saveArchiveToStorage,
  saveDraftToStorage,
} from './utils/statementHelpers';

type ActiveTab = 'editor' | 'templates' | 'archive';

const PAPER_BASE_WIDTH = 794;
const PAPER_BASE_HEIGHT = 1123;

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('editor');
  const [formData, setFormData] = useState<StatementFormData>(() => {
    const saved = loadDraftFromStorage();
    if (!saved) return createDefaultFormData();
    return {
      ...saved,
      selectedUnits: saved.selectedUnits.slice(0, 1),
      showDatePlace: true,
      showMateraiBox: false,
      tanggal: getTodayIsoDate(),
      signature: {
        ...saved.signature,
        mode: 'draw',
        inkColor: '#0f172a',
      },
    };
  });
  const [archive, setArchive] = useState<ArchivedStatement[]>(() =>
    loadArchiveFromStorage()
  );
  const [fitScale, setFitScale] = useState<number>(0.78);
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error' } | null>(
    null
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string, tone: 'success' | 'error' = 'success') => {
    setToast({ message, tone });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  // Persist current draft automatically on every edit
  useEffect(() => {
    saveDraftToStorage(formData);
  }, [formData]);

  // Persist archive changes
  useEffect(() => {
    saveArchiveToStorage(archive);
  }, [archive]);

  // Responsive fit-to-width scaling for the A4 preview stage
  useEffect(() => {
    if (activeTab !== 'editor' || !isPreviewOpen) return;
    const el = stageRef.current;
    if (!el) return;

    const computeFit = () => {
      const availableWidth = el.clientWidth - 48;
      if (availableWidth <= 0) return;
      const computed = Math.min(1, Math.max(0.42, availableWidth / PAPER_BASE_WIDTH));
      setFitScale(Number(computed.toFixed(3)));
    };

    computeFit();
    const observer = new ResizeObserver(computeFit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [activeTab, isPreviewOpen]);

  const effectiveScale = fitScale;

  const handleToggleUnit = (unitId: BusinessUnitId) => {
    setFormData((prev) => {
      const exists = prev.selectedUnits.includes(unitId);
      const nextUnits: BusinessUnitId[] = exists ? [] : [unitId];
      return {
        ...prev,
        selectedUnits: nextUnits,
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleExportPdf = async (
    target: StatementFormData = formData,
    shouldArchive = true
  ) => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      await exportStatementAsPdf(target);
      if (shouldArchive) {
        const titleBase = target.nama.trim()
          ? `Surat Pernyataan — ${target.nama.trim()}`
          : 'Surat Pernyataan Tanpa Nama';
        const firstSentence = target.isiPernyataan.trim().split('\n')[0]?.slice(0, 46);
        const archiveTitle = firstSentence
          ? `${titleBase} (${firstSentence}${firstSentence.length >= 46 ? '…' : ''})`
          : titleBase;
        const entry: ArchivedStatement = {
          ...target,
          id: `arch-${Date.now()}`,
          savedAt: new Date().toISOString(),
          archiveTitle,
        };
        setArchive((prev) => [entry, ...prev]);
      }
      showToast('File PDF A4 berhasil diunduh.');
    } catch {
      showToast('Gagal mengekspor PDF. Silakan coba lagi.', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const handleApplyTemplate = (template: StatementTemplate) => {
    setFormData((prev) => ({
      ...prev,
      isiPernyataan: template.isiPernyataan,
      updatedAt: new Date().toISOString(),
    }));
    setActiveTab('editor');
    showToast(`Template "${template.title}" diterapkan.`);
  };

  const handleLoadFromArchive = (item: ArchivedStatement) => {
    const { savedAt: _s, archiveTitle: _t, ...rest } = item;
    setFormData({
      ...rest,
      selectedUnits: rest.selectedUnits.slice(0, 1),
      showDatePlace: true,
      showMateraiBox: false,
      tanggal: rest.tanggal || getTodayIsoDate(),
      signature: {
        ...rest.signature,
        mode: 'draw',
        inkColor: '#0f172a',
      },
      updatedAt: new Date().toISOString(),
    });
    setActiveTab('editor');
    showToast('Surat dimuat kembali ke editor.');
  };

  const handleDuplicateArchive = (item: ArchivedStatement) => {
    const copy: ArchivedStatement = {
      ...item,
      id: `arch-${Date.now()}`,
      archiveTitle: `${item.archiveTitle} (Salinan)`,
      savedAt: new Date().toISOString(),
    };
    setArchive((prev) => [copy, ...prev]);
    showToast('Arsip berhasil diduplikasi.');
  };

  const handleDeleteArchive = (id: string) => {
    setArchive((prev) => prev.filter((a) => a.id !== id));
    showToast('Arsip surat telah dihapus.');
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-8 px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('editor')}
            className="text-left text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Surat Pernyataan Digital
          </button>

          {/* Zone 2: Clean Single-Line Text Navigation Links */}
          <nav
            aria-label="Navigasi utama"
            className="flex items-center gap-6 overflow-x-auto text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => setActiveTab('editor')}
              className={`relative py-4 whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'editor'
                  ? 'text-slate-900'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Editor Surat
              {activeTab === 'editor' && (
                <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#C8102E]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('templates')}
              className={`relative py-4 whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'templates'
                  ? 'text-slate-900'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Template Cepat
              {activeTab === 'templates' && (
                <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#C8102E]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('archive')}
              className={`relative py-4 whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'archive'
                  ? 'text-slate-900'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <span>Arsip Tersimpan</span>
              {archive.length > 0 && (
                <span className="ml-1.5 font-mono text-xs text-slate-400 tabular-nums">
                  ({archive.length})
                </span>
              )}
              {activeTab === 'archive' && (
                <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#C8102E]" />
              )}
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleExportPdf(formData, true)}
              disabled={isExporting}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-slate-800 disabled:cursor-wait disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5 shrink-0" />
              <span>{isExporting ? 'Menyiapkan PDF...' : 'Unduh PDF'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      {activeTab === 'editor' && (
        <main className="mx-auto flex max-w-[1600px] flex-col lg:h-[calc(100vh-3.5rem)] lg:flex-row">
          {/* Left Panel: Structured Digital Form Editor */}
          <aside className="no-print w-full shrink-0 border-b border-slate-200 bg-white lg:w-[460px] lg:overflow-y-auto lg:border-r lg:border-b-0">
            <EditorPanel
              data={formData}
              onChange={setFormData}
              onToggleUnit={handleToggleUnit}
            />
          </aside>

          {/* Right Panel: On-Demand A4 Document Preview Stage */}
          <section className="flex min-w-0 flex-1 flex-col bg-[#F4F5F7]">
            {/* Preview Column Button Bar */}
            <div className="no-print flex items-center justify-between border-b border-slate-200/90 bg-[#F4F5F7]/95 px-6 py-2.5">
              <button
                type="button"
                onClick={() => setIsPreviewOpen((prev) => !prev)}
                className={`inline-flex h-8 items-center gap-2 rounded-md border px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  isPreviewOpen
                    ? 'border-slate-900 bg-slate-900 text-white hover:bg-slate-800'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {isPreviewOpen ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5 shrink-0" />
                    <span>Tutup Preview</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                    <span>Preview</span>
                  </>
                )}
              </button>
            </div>

            {/* Preview Body: Hidden until Preview is clicked */}
            {isPreviewOpen ? (
              <div
                ref={stageRef}
                className="print-stage flex-1 overflow-auto px-6 py-7"
              >
                <div className="flex min-h-full justify-center">
                  <div
                    style={{
                      width: `${Math.round(PAPER_BASE_WIDTH * effectiveScale)}px`,
                      height: `${Math.round(PAPER_BASE_HEIGHT * effectiveScale)}px`,
                    }}
                    className="print-stage relative shrink-0"
                  >
                    <div
                      style={{
                        transform: `scale(${effectiveScale})`,
                        transformOrigin: 'top left',
                        width: `${PAPER_BASE_WIDTH}px`,
                        height: `${PAPER_BASE_HEIGHT}px`,
                      }}
                      className="print-stage"
                    >
                      <StatementPaper
                        data={formData}
                        onToggleUnit={handleToggleUnit}
                        interactive
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="no-print flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500">
                  <FileText className="h-5 w-5" />
                </div>
                <p className="mt-4 text-sm font-medium text-slate-800">
                  Preview surat belum ditampilkan
                </p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                  Klik tombol Preview di atas untuk melihat tampilan surat pernyataan yang sudah Anda isi.
                </p>
              </div>
            )}
          </section>
        </main>
      )}

      {activeTab === 'templates' && (
        <main className="no-print">
          <TemplateGallery onApplyTemplate={handleApplyTemplate} />
        </main>
      )}

      {activeTab === 'archive' && (
        <main className="no-print">
          <ArchiveView
            items={archive}
            onLoadDraft={handleLoadFromArchive}
            onDuplicateDraft={handleDuplicateArchive}
            onDeleteDraft={handleDeleteArchive}
            onExportPdf={(item) => handleExportPdf(item, false)}
            onGoToEditor={() => setActiveTab('editor')}
          />
        </main>
      )}


      {/* Subtle Bottom-Right Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium shadow-lg ${
            toast.tone === 'error'
              ? 'bg-red-600 text-white'
              : 'bg-slate-900 text-white'
          }`}
        >
          <Check className="h-3.5 w-3.5 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
