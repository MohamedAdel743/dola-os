import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Check,
  CheckSquare,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  Heart,
  Pin,
  Plus,
  Square,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useDola } from '../../store/useDolaStore';
import type { ItemStatus, KnowledgeItem, Priority } from '../../types';
import { formatRelativeDate, generateId } from '../../utils/helpers';
import { PRIORITY_META, STATUS_META, TYPE_META, t } from '../../utils/i18n';

interface ItemDetailDrawerProps {
  item: KnowledgeItem | null;
  onClose: () => void;
}

export const ItemDetailDrawer: React.FC<ItemDetailDrawerProps> = ({ item, onClose }) => {
  const { state, updateItem, deleteItem, toggleFavorite, togglePin, notify } = useDola();
  const lang = state.language;
  const [editing, setEditing] = useState(false);
  const [newTask, setNewTask] = useState('');
  const [newTag, setNewTag] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const liveItem = item ? state.items.find((i) => i.id === item.id) || null : null;

  const handleCopyCode = () => {
    if (!liveItem?.code) return;
    navigator.clipboard?.writeText(liveItem.code);
    setCopiedCode(true);
    notify(t(lang, 'تم نسخ الكود للحافظة!', 'Code copied to clipboard!'));
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleAddChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveItem || !newTask.trim()) return;
    updateItem(liveItem.id, {
      checklist: [...liveItem.checklist, { id: generateId('chk'), text: newTask.trim(), done: false }],
    });
    setNewTask('');
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveItem || !newTag.trim()) return;
    const cleaned = newTag.trim().toLowerCase().replace(/^#/, '');
    if (!cleaned || liveItem.tags.includes(cleaned)) {
      setNewTag('');
      return;
    }
    updateItem(liveItem.id, { tags: [...liveItem.tags, cleaned] });
    setNewTag('');
  };

  const handleDelete = () => {
    if (!liveItem) return;
    deleteItem(liveItem.id);
    notify(t(lang, 'تم حذف العنصر.', 'Item deleted.'), 'info');
    onClose();
  };

  return (
    <AnimatePresence>
      {liveItem && (
        <div className="fixed inset-0 z-[95] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: lang === 'ar' ? -520 : 520, opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: lang === 'ar' ? -520 : 520, opacity: 0.6 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="glass-strong relative z-10 flex h-full w-full max-w-2xl flex-col overflow-hidden border-y-0"
          >
            {/* Top Toolbar */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span
                  className="rounded-lg px-2.5 py-1 text-[11px] font-bold"
                  style={{
                    backgroundColor: TYPE_META[liveItem.type].bg,
                    color: TYPE_META[liveItem.type].color,
                    border: `1px solid ${TYPE_META[liveItem.type].border}`,
                  }}
                >
                  {lang === 'ar' ? TYPE_META[liveItem.type].labelAr : TYPE_META[liveItem.type].labelEn}
                </span>
                <span className="text-[11px] text-slate-400">
                  {formatRelativeDate(liveItem.updatedAt, lang)}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => togglePin(liveItem.id)}
                  title={t(lang, 'تثبيت', 'Pin')}
                  className={`rounded-lg p-2 transition-colors ${
                    liveItem.pinned
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Pin className="h-4 w-4" />
                </button>
                <button
                  onClick={() => toggleFavorite(liveItem.id)}
                  title={t(lang, 'مفضلة', 'Favorite')}
                  className={`rounded-lg p-2 transition-colors ${
                    liveItem.favorite
                      ? 'bg-rose-500/20 text-rose-400'
                      : 'text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${liveItem.favorite ? 'fill-current' : ''}`} />
                </button>
                <button
                  onClick={() => setEditing((v) => !v)}
                  className="flex items-center gap-1 rounded-lg border border-white/12 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
                >
                  {editing ? <Eye className="h-3.5 w-3.5" /> : <Edit3 className="h-3.5 w-3.5" />}
                  <span>{editing ? t(lang, 'عرض', 'Preview') : t(lang, 'تعديل', 'Edit')}</span>
                </button>
                <button
                  onClick={handleDelete}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  onClick={onClose}
                  className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
              {/* Title */}
              {editing ? (
                <input
                  value={liveItem.title}
                  onChange={(e) => updateItem(liveItem.id, { title: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xl font-bold text-white outline-none focus:border-[var(--accent-primary)]"
                />
              ) : (
                <h2 className="text-xl font-extrabold leading-snug text-white sm:text-2xl">
                  {liveItem.title}
                </h2>
              )}

              {/* Embedded YouTube Player */}
              {liveItem.youtubeId && (
                <div className="overflow-hidden rounded-2xl border border-white/15 bg-black shadow-xl">
                  <div className="aspect-video w-full">
                    <iframe
                      src={`https://www.youtube.com/embed/${liveItem.youtubeId}`}
                      title={liveItem.title}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              )}

              {/* Properties Grid (Notion-style) */}
              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:grid-cols-4">
                <div>
                  <p className="mb-1 text-[10px] font-bold uppercase text-slate-500">
                    {t(lang, 'الحالة', 'Status')}
                  </p>
                  <select
                    value={liveItem.status}
                    onChange={(e) => updateItem(liveItem.id, { status: e.target.value as ItemStatus })}
                    className="w-full rounded-lg border border-white/10 bg-slate-950 px-2 py-1.5 text-xs font-semibold text-white outline-none"
                  >
                    {(Object.keys(STATUS_META) as ItemStatus[]).map((s) => (
                      <option key={s} value={s}>
                        {lang === 'ar' ? STATUS_META[s].labelAr : STATUS_META[s].labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className="mb-1 text-[10px] font-bold uppercase text-slate-500">
                    {t(lang, 'الأولوية', 'Priority')}
                  </p>
                  <select
                    value={liveItem.priority}
                    onChange={(e) => updateItem(liveItem.id, { priority: e.target.value as Priority })}
                    className="w-full rounded-lg border border-white/10 bg-slate-950 px-2 py-1.5 text-xs font-semibold text-white outline-none"
                  >
                    {(Object.keys(PRIORITY_META) as Priority[]).map((p) => (
                      <option key={p} value={p}>
                        {lang === 'ar' ? PRIORITY_META[p].labelAr : PRIORITY_META[p].labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className="mb-1 text-[10px] font-bold uppercase text-slate-500">
                    {t(lang, 'الفولدر', 'Folder')}
                  </p>
                  <select
                    value={liveItem.folderId}
                    onChange={(e) => updateItem(liveItem.id, { folderId: e.target.value })}
                    className="w-full rounded-lg border border-white/10 bg-slate-950 px-2 py-1.5 text-xs font-semibold text-white outline-none"
                  >
                    {state.folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {lang === 'ar' ? f.nameAr : f.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className="mb-1 text-[10px] font-bold uppercase text-slate-500">
                    {t(lang, 'التقييم', 'Rating')}
                  </p>
                  <div className="flex items-center gap-0.5 pt-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => updateItem(liveItem.id, { rating: star })}
                        className="transition-transform hover:scale-125"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            star <= liveItem.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Progress Slider */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300">
                    {t(lang, 'نسبة الإنجاز والمذاكرة', 'Progress & Mastery')}
                  </span>
                  <span className="font-mono font-bold text-[var(--accent-primary)]">
                    {liveItem.progress}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={liveItem.progress}
                  onChange={(e) => updateItem(liveItem.id, { progress: Number(e.target.value) })}
                  className="h-2 w-full cursor-pointer accent-cyan-400"
                />
              </div>

              {/* External Link */}
              {liveItem.url && (
                <a
                  href={liveItem.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-4 py-2.5 text-xs font-medium text-cyan-200 transition-colors hover:bg-cyan-500/20"
                >
                  <span className="truncate font-mono" dir="ltr">
                    {liveItem.url}
                  </span>
                  <ExternalLink className="h-4 w-4 shrink-0" />
                </a>
              )}

              {/* Code Block */}
              {(liveItem.code || editing) && (
                <div className="overflow-hidden rounded-2xl border border-amber-500/25 bg-[#050811]">
                  <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-2">
                    <span className="font-mono text-[11px] font-bold uppercase text-amber-300">
                      {liveItem.codeLanguage || 'code'}
                    </span>
                    <button
                      onClick={handleCopyCode}
                      className="flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-white/20"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          {t(lang, 'تم النسخ', 'Copied')}
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          {t(lang, 'نسخ الكود', 'Copy')}
                        </>
                      )}
                    </button>
                  </div>
                  {editing ? (
                    <textarea
                      rows={8}
                      dir="ltr"
                      value={liveItem.code || ''}
                      onChange={(e) => updateItem(liveItem.id, { code: e.target.value })}
                      className="w-full bg-transparent p-4 font-mono text-xs leading-relaxed text-cyan-100 outline-none"
                    />
                  ) : (
                    <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-cyan-100" dir="ltr">
                      <code>{liveItem.code}</code>
                    </pre>
                  )}
                </div>
              )}

              {/* Rich Markdown Content */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {t(lang, 'الملاحظات والشرح التفصيلي', 'Knowledge Notes')}
                </p>
                {editing ? (
                  <textarea
                    rows={10}
                    value={liveItem.content}
                    onChange={(e) => updateItem(liveItem.id, { content: e.target.value })}
                    className="w-full rounded-xl border border-white/12 bg-black/40 p-3 font-mono text-xs leading-relaxed text-slate-200 outline-none focus:border-[var(--accent-primary)]"
                  />
                ) : (
                  <div className="markdown-body">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {liveItem.content || liveItem.summary || '_No notes yet._'}
                    </ReactMarkdown>
                  </div>
                )}
              </div>

              {/* Action Checklist */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {t(lang, 'قائمة المهام والتطبيق', 'Action Checklist')}
                </p>
                <div className="space-y-2">
                  {liveItem.checklist.map((chk) => (
                    <button
                      key={chk.id}
                      onClick={() =>
                        updateItem(liveItem.id, {
                          checklist: liveItem.checklist.map((c) =>
                            c.id === chk.id ? { ...c, done: !c.done } : c
                          ),
                        })
                      }
                      className="flex w-full items-center gap-2.5 rounded-xl bg-white/[0.03] px-3 py-2 text-start text-xs transition-colors hover:bg-white/[0.07]"
                    >
                      {chk.done ? (
                        <CheckSquare className="h-4 w-4 shrink-0 text-emerald-400" />
                      ) : (
                        <Square className="h-4 w-4 shrink-0 text-slate-500" />
                      )}
                      <span className={chk.done ? 'text-slate-500 line-through' : 'text-slate-200'}>
                        {chk.text}
                      </span>
                    </button>
                  ))}
                </div>
                <form onSubmit={handleAddChecklist} className="mt-3 flex gap-2">
                  <input
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                    placeholder={t(lang, 'أضف مهمة تطبيقية...', 'Add action item...')}
                    className="flex-1 rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[var(--accent-primary)]"
                  />
                  <button
                    type="submit"
                    className="flex items-center gap-1 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>

              {/* Tags */}
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {t(lang, 'التاجات', 'Tags')}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {liveItem.tags.map((tag) => (
                    <span
                      key={tag}
                      className="group flex items-center gap-1.5 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] text-cyan-300"
                    >
                      #{tag}
                      <button
                        onClick={() =>
                          updateItem(liveItem.id, {
                            tags: liveItem.tags.filter((tg) => tg !== tag),
                          })
                        }
                        className="opacity-60 hover:opacity-100"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  <form onSubmit={handleAddTag} className="inline-flex">
                    <input
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      dir="ltr"
                      placeholder={t(lang, '+ تاج جديد', '+ add tag')}
                      className="w-28 rounded-full border border-dashed border-white/20 bg-transparent px-3 py-1 font-mono text-[11px] text-slate-300 outline-none focus:border-[var(--accent-primary)]"
                    />
                  </form>
                </div>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
