import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Plus, Search, Sparkles } from 'lucide-react';
import { useDola } from '../../store/useDolaStore';
import type { AppView, KnowledgeItem } from '../../types';
import { NAV_ITEMS, TYPE_META, t } from '../../utils/i18n';
import { IconByName } from '../ui/IconByName';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpenItem: (item: KnowledgeItem) => void;
  onNavigate: (view: AppView) => void;
  onOpenCreate: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onOpenItem,
  onNavigate,
  onOpenCreate,
}) => {
  const { state } = useDola();
  const lang = state.language;
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return state.items.slice(0, 6);
    return state.items
      .filter(
        (it) =>
          it.title.toLowerCase().includes(q) ||
          it.summary.toLowerCase().includes(q) ||
          it.tags.some((tg) => tg.toLowerCase().includes(q)) ||
          (it.code && it.code.toLowerCase().includes(q)) ||
          (it.channelName && it.channelName.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [query, state.items]);

  const matchedViews = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return NAV_ITEMS;
    return NAV_ITEMS.filter(
      (v) => v.labelAr.toLowerCase().includes(q) || v.labelEn.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="glass-strong relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl"
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search className="h-5 w-5 text-[var(--accent-primary)]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t(
                  lang,
                  'اكتب للبحث عن أي فيديو، رابط، كود، تاج أو صفحة...',
                  'Type to search any video, link, snippet, tag or view...'
                )}
                className="w-full bg-transparent text-sm text-white placeholder-slate-500 outline-none"
              />
              <kbd className="rounded-md border border-white/15 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                ESC
              </kbd>
            </div>

            <div className="max-h-[62vh] overflow-y-auto p-3">
              {/* Quick Action */}
              <button
                onClick={() => {
                  onClose();
                  onOpenCreate();
                }}
                className="mb-3 flex w-full items-center gap-3 rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3.5 py-2.5 text-sm font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/20"
              >
                <Plus className="h-4 w-4 text-cyan-300" />
                <span>{t(lang, 'حفظ عنصر جديد (فيديو / رابط / كود / بحث)', 'Quick Save New Item (Video / Link / Code / Research)')}</span>
                <Sparkles className="ms-auto h-4 w-4 text-cyan-300" />
              </button>

              {/* Matching Knowledge Items */}
              <p className="mb-1.5 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                {t(lang, 'عناصر الخزنة', 'Vault Items')}
              </p>
              {results.length === 0 ? (
                <p className="px-3 py-4 text-center text-xs text-slate-500">
                  {t(lang, 'لا توجد نتائج مطابقة لبحثك.', 'No matching items found.')}
                </p>
              ) : (
                <div className="space-y-1">
                  {results.map((item) => {
                    const meta = TYPE_META[item.type];
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          onOpenItem(item);
                          onClose();
                        }}
                        className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition-colors hover:bg-white/8"
                      >
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: meta.color }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-slate-100">
                            {item.title}
                          </p>
                          <p className="truncate text-xs text-slate-400">
                            {lang === 'ar' ? meta.labelAr : meta.labelEn}
                            {item.tags.length > 0 ? ` • #${item.tags.slice(0, 3).join(' #')}` : ''}
                          </p>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 opacity-0 transition-opacity group-hover:opacity-100" />
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Navigation Views */}
              {matchedViews.length > 0 && (
                <div className="mt-4">
                  <p className="mb-1.5 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    {t(lang, 'الانتقال السريع', 'Quick Navigate')}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                    {matchedViews.map((v) => (
                      <button
                        key={v.id}
                        onClick={() => {
                          onNavigate(v.id);
                          onClose();
                        }}
                        className="flex items-center gap-2 rounded-xl border border-white/8 bg-white/4 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/20 hover:bg-white/10 hover:text-white"
                      >
                        <IconByName name={v.icon} className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                        <span className="truncate">{lang === 'ar' ? v.labelAr : v.labelEn}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
