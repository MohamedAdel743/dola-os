import React, { useMemo, useState } from 'react';
import { Check, Copy, Plus, Search, Terminal } from 'lucide-react';
import { useDola } from '../store/useDolaStore';
import type { KnowledgeItem } from '../types';
import { cn } from '../utils/helpers';
import { t } from '../utils/i18n';

interface SnippetsViewProps {
  onOpenItem: (item: KnowledgeItem) => void;
  onOpenCreateSnippet: () => void;
}

export const SnippetsView: React.FC<SnippetsViewProps> = ({
  onOpenItem,
  onOpenCreateSnippet,
}) => {
  const { state, notify } = useDola();
  const lang = state.language;
  const [search, setSearch] = useState('');
  const [langFilter, setLangFilter] = useState('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const snippets = useMemo(
    () => state.items.filter((it) => Boolean(it.code) || it.type === 'snippet'),
    [state.items]
  );

  const languages = useMemo(() => {
    const s = new Set<string>();
    snippets.forEach((it) => it.codeLanguage && s.add(it.codeLanguage));
    return ['all', ...Array.from(s)];
  }, [snippets]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return snippets.filter((it) => {
      if (langFilter !== 'all' && it.codeLanguage !== langFilter) return false;
      if (q) {
        return (
          it.title.toLowerCase().includes(q) ||
          (it.code || '').toLowerCase().includes(q) ||
          it.tags.some((tg) => tg.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [snippets, langFilter, search]);

  const handleCopy = (e: React.MouseEvent, item: KnowledgeItem) => {
    e.stopPropagation();
    if (!item.code) return;
    navigator.clipboard?.writeText(item.code);
    setCopiedId(item.id);
    notify(t(lang, 'تم نسخ الكود بنجاح!', 'Snippet copied!'));
    setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-black text-white">
            <Terminal className="h-6 w-6 text-amber-400" />
            {t(lang, 'مختبر الأكواد والاستعلامات', 'Code & Query Lab')}
          </h1>
          <p className="text-xs text-slate-400">
            {t(lang, 'مكتبتك البرمجية الدائمة لـ SQL, Python, DAX و Bash بنسخ فوري', 'Reusable SQL, Python, DAX & Bash recipes with one-click copy')}
          </p>
        </div>
        <button
          onClick={onOpenCreateSnippet}
          className="accent-btn flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
        >
          <Plus className="h-4 w-4" />
          {t(lang, 'إضافة كود جديد', 'New Snippet')}
        </button>
      </div>

      {/* Filter Bar */}
      <div className="glass flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(lang, 'ابحث داخل الأكواد أو العناوين...', 'Search inside code or titles...')}
            className="w-full rounded-xl border border-white/10 bg-black/40 py-2 ps-9 pe-3 text-xs text-white outline-none focus:border-amber-400/60"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {languages.map((lg) => (
            <button
              key={lg}
              onClick={() => setLangFilter(lg)}
              className={cn(
                'rounded-lg px-3 py-1.5 font-mono text-[11px] font-bold uppercase transition-colors',
                langFilter === lg
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
              )}
            >
              {lg}
            </button>
          ))}
        </div>
      </div>

      {/* Terminal Cards */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {filtered.map((item) => (
          <div
            key={item.id}
            onClick={() => onOpenItem(item)}
            className="glass-card flex cursor-pointer flex-col overflow-hidden rounded-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <span className="truncate text-xs font-bold text-white">{item.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-amber-300">
                  {item.codeLanguage || 'code'}
                </span>
                <button
                  onClick={(e) => handleCopy(e, item)}
                  className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-semibold text-slate-200 hover:bg-white/15"
                >
                  {copiedId === item.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
            <pre
              dir="ltr"
              className="max-h-60 overflow-auto bg-[#050811] p-4 font-mono text-[11.5px] leading-relaxed text-cyan-100"
            >
              <code>{item.code || '// Click to add code'}</code>
            </pre>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 px-4 py-2.5">
              <div className="flex flex-wrap gap-1.5">
                {item.tags.slice(0, 4).map((tag) => (
                  <span key={tag} className="font-mono text-[10px] text-slate-400">
                    #{tag}
                  </span>
                ))}
              </div>
              <span className="text-[11px] text-slate-400">{item.summary.slice(0, 45)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
