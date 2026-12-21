import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Code2, Link2, Sparkles, X, Youtube } from 'lucide-react';
import { useDola } from '../../store/useDolaStore';
import type { CodeLanguage, ItemStatus, ItemType, Priority } from '../../types';
import { extractYouTubeId, getYouTubeThumbnail } from '../../utils/helpers';
import { PRIORITY_META, STATUS_META, TYPE_META, t } from '../../utils/i18n';

interface CreateItemModalProps {
  open: boolean;
  defaultType?: ItemType;
  defaultFolderId?: string | null;
  onClose: () => void;
}

const CODE_LANGS: CodeLanguage[] = ['sql', 'python', 'dax', 'typescript', 'javascript', 'bash', 'r', 'json'];

export const CreateItemModal: React.FC<CreateItemModalProps> = ({
  open,
  defaultType = 'note',
  defaultFolderId,
  onClose,
}) => {
  const { state, addItem, notify } = useDola();
  const lang = state.language;

  const [title, setTitle] = useState('');
  const [type, setType] = useState<ItemType>(defaultType);
  const [folderId, setFolderId] = useState(defaultFolderId || state.folders[0]?.id || 'fld_sql');
  const [status, setStatus] = useState<ItemStatus>('inbox');
  const [priority, setPriority] = useState<Priority>('medium');
  const [url, setUrl] = useState('');
  const [channelName, setChannelName] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [code, setCode] = useState('');
  const [codeLanguage, setCodeLanguage] = useState<CodeLanguage>('sql');
  const [tagsText, setTagsText] = useState('');
  const [roadmapId, setRoadmapId] = useState('');
  const [roadmapNodeId, setRoadmapNodeId] = useState('');

  useEffect(() => {
    if (open) {
      setType(defaultType);
      setFolderId(defaultFolderId || state.folders[0]?.id || 'fld_sql');
      setTitle('');
      setUrl('');
      setChannelName('');
      setDurationMinutes('');
      setSummary('');
      setContent('');
      setCode('');
      setTagsText('');
      setRoadmapId('');
      setRoadmapNodeId('');
    }
  }, [open, defaultType, defaultFolderId, state.folders]);

  const detectedYtId = extractYouTubeId(url);
  const selectedRoadmap = state.roadmaps.find((r) => r.id === roadmapId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const tags = tagsText
      .split(/[,\s#]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    addItem({
      title,
      type: detectedYtId && type === 'link' ? 'video' : type,
      folderId,
      status,
      priority,
      url: url || undefined,
      youtubeId: detectedYtId,
      channelName: channelName || undefined,
      durationMinutes: durationMinutes ? Number(durationMinutes) : undefined,
      summary: summary || title,
      content: content || (summary ? `## ${title}\n\n${summary}` : ''),
      code: code || undefined,
      codeLanguage,
      tags,
      roadmapId: roadmapId || undefined,
      roadmapNodeId: roadmapNodeId || undefined,
    });
    notify(t(lang, 'تم حفظ العنصر في خزنة DOLA OS!', 'Saved to DOLA OS Vault!'));
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="glass-strong relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/25 to-violet-500/25 text-[var(--accent-primary)]">
                  <Sparkles className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">
                    {t(lang, 'حفظ جديد في خزنة المعرفة', 'Quick Capture to Vault')}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {t(lang, 'فيديو، قناة يوتيوب، رابط، بحث، ملاحظة أو كود مبرمج', 'Video, channel, link, research, note or code snippet')}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto p-5">
              {/* Type Selector Pills */}
              <div className="flex flex-wrap gap-2">
                {(Object.keys(TYPE_META) as ItemType[]).map((k) => {
                  const meta = TYPE_META[k];
                  const active = type === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setType(k)}
                      className="rounded-xl px-3 py-1.5 text-xs font-semibold transition-all"
                      style={{
                        backgroundColor: active ? meta.bg : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${active ? meta.border : 'rgba(255,255,255,0.08)'}`,
                        color: active ? meta.color : '#94a3b8',
                      }}
                    >
                      {lang === 'ar' ? meta.labelAr : meta.labelEn}
                    </button>
                  );
                })}
              </div>

              {/* Title */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  {t(lang, 'العنوان *', 'Title *')}
                </label>
                <input
                  required
                  autoFocus
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t(lang, 'مثال: شرح CTE و Window Functions في SQL', 'e.g., Mastering SQL Window Functions')}
                  className="w-full rounded-xl border border-white/12 bg-black/40 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[var(--accent-primary)]"
                />
              </div>

              {/* URL + Auto YouTube Preview */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                  {detectedYtId ? (
                    <Youtube className="h-3.5 w-3.5 text-rose-400" />
                  ) : (
                    <Link2 className="h-3.5 w-3.5 text-cyan-400" />
                  )}
                  {t(lang, 'الرابط (يوتيوب / مقال / توثيق — اختياري)', 'URL (YouTube / Article / Docs — optional)')}
                </label>
                <input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  dir="ltr"
                  placeholder="https://youtube.com/watch?v=... or https://..."
                  className="w-full rounded-xl border border-white/12 bg-black/40 px-3.5 py-2.5 font-mono text-xs text-slate-200 outline-none focus:border-[var(--accent-primary)]"
                />
                {detectedYtId && (
                  <div className="mt-2 flex items-center gap-3 overflow-hidden rounded-xl border border-rose-500/30 bg-rose-500/10 p-2">
                    <img
                      src={getYouTubeThumbnail(detectedYtId)}
                      alt="YouTube thumbnail"
                      className="h-14 w-24 rounded-lg object-cover"
                    />
                    <div className="text-xs">
                      <p className="font-bold text-rose-300">
                        {t(lang, 'تم اكتشاف فيديو يوتيوب تلقائياً!', 'YouTube video auto-detected!')}
                      </p>
                      <p className="font-mono text-[11px] text-slate-400">ID: {detectedYtId}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Grid: Folder / Status / Priority */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    {t(lang, 'الفولدر', 'Folder')}
                  </label>
                  <select
                    value={folderId}
                    onChange={(e) => setFolderId(e.target.value)}
                    className="w-full rounded-xl border border-white/12 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-[var(--accent-primary)]"
                  >
                    {state.folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {lang === 'ar' ? f.nameAr : f.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    {t(lang, 'الحالة', 'Status')}
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ItemStatus)}
                    className="w-full rounded-xl border border-white/12 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-[var(--accent-primary)]"
                  >
                    {(Object.keys(STATUS_META) as ItemStatus[]).map((s) => (
                      <option key={s} value={s}>
                        {lang === 'ar' ? STATUS_META[s].labelAr : STATUS_META[s].labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    {t(lang, 'الأولوية', 'Priority')}
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="w-full rounded-xl border border-white/12 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-[var(--accent-primary)]"
                  >
                    {(Object.keys(PRIORITY_META) as Priority[]).map((p) => (
                      <option key={p} value={p}>
                        {lang === 'ar' ? PRIORITY_META[p].labelAr : PRIORITY_META[p].labelEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* YouTube extra info */}
              {(type === 'video' || type === 'channel' || detectedYtId) && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                      {t(lang, 'اسم القناة / البرنامج', 'Channel / Series Name')}
                    </label>
                    <input
                      value={channelName}
                      onChange={(e) => setChannelName(e.target.value)}
                      placeholder="Alex The Analyst, StatQuest..."
                      className="w-full rounded-xl border border-white/12 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[var(--accent-primary)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                      {t(lang, 'المدة (بالدقائق)', 'Duration (minutes)')}
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(e.target.value)}
                      placeholder="45"
                      className="w-full rounded-xl border border-white/12 bg-black/40 px-3 py-2 font-mono text-xs text-white outline-none focus:border-[var(--accent-primary)]"
                    />
                  </div>
                </div>
              )}

              {/* Summary */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  {t(lang, 'ملخص سريع', 'Short Summary')}
                </label>
                <input
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder={t(lang, 'أهم فكرة في سطر واحد لتسهيل الفلترة والرجوع إليها...', 'One-line takeaway for quick recall...')}
                  className="w-full rounded-xl border border-white/12 bg-black/40 px-3.5 py-2 text-xs text-white outline-none focus:border-[var(--accent-primary)]"
                />
              </div>

              {/* Markdown Notes */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  {t(lang, 'ملاحظات كاملة (يدعم Markdown)', 'Detailed Notes (Markdown supported)')}
                </label>
                <textarea
                  rows={3}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={t(lang, '## أهم النقاط\n- ملاحظة 1\n- [ ] خطوة عملية...', '## Key Takeaways\n- Note 1\n- [ ] Action item...')}
                  className="w-full rounded-xl border border-white/12 bg-black/40 px-3.5 py-2.5 text-xs text-slate-200 outline-none focus:border-[var(--accent-primary)]"
                />
              </div>

              {/* Optional Code Snippet */}
              <div className="rounded-2xl border border-white/10 bg-black/30 p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                    <Code2 className="h-3.5 w-3.5" />
                    {t(lang, 'مقطع كود / SQL Query (اختياري)', 'Code / SQL Snippet (optional)')}
                  </label>
                  <select
                    value={codeLanguage}
                    onChange={(e) => setCodeLanguage(e.target.value as CodeLanguage)}
                    className="rounded-lg border border-white/12 bg-slate-950 px-2 py-1 font-mono text-[11px] text-amber-300 outline-none"
                  >
                    {CODE_LANGS.map((l) => (
                      <option key={l} value={l}>
                        {l.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={3}
                  dir="ltr"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="SELECT * FROM insights WHERE useful = true;"
                  className="w-full rounded-xl border border-white/10 bg-[#050811] px-3 py-2 font-mono text-xs text-cyan-200 outline-none focus:border-amber-400/60"
                />
              </div>

              {/* Tags + Link to Roadmap */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    {t(lang, 'التاجات (مفصولة بمسافة أو فاصلة)', 'Tags (space or comma separated)')}
                  </label>
                  <input
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    dir="ltr"
                    placeholder="sql pandas dax interview"
                    className="w-full rounded-xl border border-white/12 bg-black/40 px-3 py-2 font-mono text-xs text-cyan-200 outline-none focus:border-[var(--accent-primary)]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    {t(lang, 'ربط بـ Roadmap (اختياري)', 'Link to Roadmap (optional)')}
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={roadmapId}
                      onChange={(e) => {
                        setRoadmapId(e.target.value);
                        setRoadmapNodeId('');
                      }}
                      className="w-1/2 rounded-xl border border-white/12 bg-slate-950 px-2 py-2 text-xs text-white outline-none"
                    >
                      <option value="">{t(lang, 'بدون ربط', 'None')}</option>
                      {state.roadmaps.map((r) => (
                        <option key={r.id} value={r.id}>
                          {lang === 'ar' ? r.titleAr : r.titleEn}
                        </option>
                      ))}
                    </select>
                    <select
                      value={roadmapNodeId}
                      disabled={!selectedRoadmap}
                      onChange={(e) => setRoadmapNodeId(e.target.value)}
                      className="w-1/2 rounded-xl border border-white/12 bg-slate-950 px-2 py-2 text-xs text-white outline-none disabled:opacity-40"
                    >
                      <option value="">{t(lang, 'المرحلة...', 'Milestone...')}</option>
                      {selectedRoadmap?.nodes.map((n) => (
                        <option key={n.id} value={n.id}>
                          {lang === 'ar' ? n.titleAr : n.titleEn}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2.5 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-white/12 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  {t(lang, 'إلغاء', 'Cancel')}
                </button>
                <button type="submit" className="accent-btn rounded-xl px-5 py-2 text-xs">
                  {t(lang, 'حفظ في DOLA OS', 'Save to DOLA OS')}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
