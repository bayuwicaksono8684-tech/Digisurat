import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { STATEMENT_TEMPLATES } from '../data/templates';
import { StatementTemplate } from '../types/statement';

interface TemplateGalleryProps {
  onApplyTemplate: (template: StatementTemplate) => void;
}

export function TemplateGallery({ onApplyTemplate }: TemplateGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(STATEMENT_TEMPLATES.map((t) => t.category)));
    return ['Semua', ...unique];
  }, []);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STATEMENT_TEMPLATES.filter((tpl) => {
      const matchCategory =
        selectedCategory === 'Semua' || tpl.category === selectedCategory;
      const matchQuery =
        !q ||
        tpl.title.toLowerCase().includes(q) ||
        tpl.summary.toLowerCase().includes(q) ||
        tpl.isiPernyataan.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-8">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Template Pernyataan Cepat
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Pilih format redaksi resmi untuk berbagai kebutuhan administrasi HR dan operasional.
            Identitas pribadi yang sudah Anda isi pada editor tetap dipertahankan.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari template pernyataan..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
          />
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="mb-6 flex flex-wrap items-center gap-1.5">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {filteredTemplates.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
          <p className="text-sm font-medium text-slate-900">
            Template tidak ditemukan
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Coba gunakan kata kunci lain atau pilih kategori &ldquo;Semua&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Semua');
              setSearchQuery('');
            }}
            className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50"
          >
            Reset Pencarian
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map((tpl) => (
            <article
              key={tpl.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
            >
              <div>
                <div className="text-xs font-medium text-slate-500">
                  {tpl.category}
                </div>
                <h2 className="mt-1.5 text-base font-semibold text-slate-900">
                  {tpl.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {tpl.summary}
                </p>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="line-clamp-4 whitespace-pre-line font-sans text-xs leading-relaxed text-slate-500">
                    {tpl.isiPernyataan}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-2">
                <button
                  type="button"
                  onClick={() => onApplyTemplate(tpl)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-slate-800"
                >
                  <span>Gunakan Template</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
