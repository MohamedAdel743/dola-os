import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Filter,
  Heart,
  Kanban,
  LayoutGrid,
  List,
  Pin,
  Play,
  Plus,
  Search,
  Star,
  X,
} from 'lucide-react';
import { useDola } from '../store/useDolaStore';
import type { ItemStatus, ItemType, KnowledgeItem, VaultLayout } from '../types';
import { formatRelativeDate, getYouTubeThumbnail, cn } from '../utils/helpers';
import { PRIORITY_META, STATUS_META, TYPE_META, t } from '../utils/i18n';
import { SpotlightCard } from '../components/ui/SpotlightCard';

interface VaultViewProps {
  selectedFolderId: string | null;
  onSelectFolder: (id: string | null) => void;
  onOpenItem: (item: KnowledgeItem) => void;
  onOpenCreate: (type?: ItemType) => void;
}

export const VaultView: React.FC<VaultViewProps> = ({
  selectedFolderId,
  onSelectFolder,
  onOpenItem,
  onOpenCreate,
}) => {
  const { state, updateItem, toggleFavorite, togglePin } = useDola();
  const lang = state.language;

  const [layout, setLayout] = useState<VaultLayout>('grid');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<ItemType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ItemStatus | 'all'>('all');
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sortBy, setSortBy] = useState<'updated' | 'progress' | 'rating' | 'title'>('updated');

  const allTags = useMemo(() => {
    const map = new Map<string, number>();
    state.items.forEach((it) => it.tags.forEach((tg) => map.set(tg, (map.get(tg) || 0) + 1)));
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14);
  }, [state.items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.items
      .filter((it) => {
        if (selectedFolderId && it.folderId !== selectedFolderId) return false;
        if (typeFilter !== 'all' && it.type !== typeFilter) return false;
        if (statusFilter !== 'all' && it.status !== statusFilter) return false;
        if (tagFilter && !it.tags.includes(tagFilter)) return false;
        if (onlyFavorites && !it.favorite) return false;
        if (q) {
          const hit =
            it.title.toLowerCase().includes(q) ||
            it.summary.toLowerCase().includes(q) ||
            it.tags.some((tg) => tg.toLowerCase().includes(q)) ||
            (it.code && it.code.toLowerCase().includes(q));
          if (!hit) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        if (sortBy === 'progress') return b.progress - a.progress;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [state.items, selectedFolderId, typeFilter, statusFilter, tagFilter, onlyFavorites, search, sortBy]);

  const activeFolder = state.folders.find((f) => f.id === selectedFolderId);

  const hasFilters = Boolean(
    selectedFolderId || typeFilter !== 'all' || statusFilter !== 'all' || tagFilter || onlyFavorites || search
  );

  const clearFilters = () => {
    onSelectFolder(null);
    setTypeFilter('all');
    setStatusFilter('all');
    setTagFilter(null);
    setOnlyFavorites(false);
    setSearch('');
  };

  const getFolderName = (id: string) => {
    const f = state.folders.find((x) => x.id === id);
    return f ? (lang === 'ar' ? f.nameAr : f.nameEn) : '-';
  };

  return (
    <div className="space-y-5 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">
            {activeFolder
              ? lang === 'ar'
                ? activeFolder.nameAr
                : activeFolder.nameEn
              : t(lang, 'خزنة المعرفة الذكية', 'Knowledge Vault')}
          </h1>
          <p className="text-xs text-slate-400">
            {t(
              lang,
              `${filtered.length} عنصر من أصل ${state.items.length} — فلترة وبحث وتنظيم على طريقة Notion`,
              `${filtered.length} of ${state.items.length} items — Notion-style multi-filter workspace`
            )}
          </p>
        </div>

        {/* View Switcher + Add */}
        <div className="flex items-center gap-2">
          <div className="glass flex items-center gap-1 rounded-xl p-1">
            {[
              { id: 'grid' as VaultLayout, Icon: LayoutGrid, title: 'Grid' },
              { id: 'table' as VaultLayout, Icon: List, title: 'Table' },
              { id: 'board' as VaultLayout, Icon: Kanban, title: 'Kanban' },
            ].map(({ id, Icon, title }) => (
              <button
                key={id}
                onClick={() => setLayout(id)}
                title={title}
                className={cn(
                  'rounded-lg p-2 transition-colors',
                  layout === id
                    ? 'bg-white/15 text-[var(--accent-primary)]'
                    : 'text-slate-400 hover:text-white'
                )}
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>
          <button
            onClick={() => onOpenCreate()}
            className="accent-btn flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            {t(lang, 'جديد', 'New')}
          </button>
        </div>
      </div>

      {/* Advanced Filter Bar */}
      <div className="glass space-y-3 rounded-2xl p-4">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(lang, 'ابحث بالعنوان، الكود، الملخص أو التاج...', 'Filter by title, code, summary or tag...')}
              className="w-full rounded-xl border border-white/10 bg-black/40 py-2 ps-9 pe-3 text-xs text-white outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ItemStatus | 'all')}
              className="rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-xs text-slate-200 outline-none"
            >
              <option value="all">{t(lang, 'كل الحالات', 'All Statuses')}</option>
              {(Object.keys(STATUS_META) as ItemStatus[]).map((s) => (
                <option key={s} value={s}>
                  {lang === 'ar' ? STATUS_META[s].labelAr : STATUS_META[s].labelEn}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-xs text-slate-200 outline-none"
            >
              <option value="updated">{t(lang, 'الأحدث تعديلاً', 'Recently Updated')}</option>
              <option value="progress">{t(lang, 'الأعلى إنجازاً', 'Highest Progress')}</option>
              <option value="rating">{t(lang, 'الأعلى تقييماً', 'Top Rated')}</option>
              <option value="title">{t(lang, 'أبجدياً', 'Alphabetical')}</option>
            </select>

            <button
              onClick={() => setOnlyFavorites((v) => !v)}
              className={cn(
                'flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors',
                onlyFavorites
                  ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
              )}
            >
              <Heart className={cn('h-3.5 w-3.5', onlyFavorites && 'fill-current')} />
              <span>{t(lang, 'المفضلة', 'Favorites')}</span>
            </button>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/20"
              >
                <X className="h-3.5 w-3.5" />
                {t(lang, 'مسح الفلاتر', 'Clear')}
              </button>
            )}
          </div>
        </div>

        {/* Type Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <Filter className="me-1 h-3.5 w-3.5 text-slate-500" />
          <button
            onClick={() => setTypeFilter('all')}
            className={cn(
              'rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors',
              typeFilter === 'all'
                ? 'bg-[var(--accent-primary)] text-slate-950'
                : 'bg-white/5 text-slate-400 hover:text-white'
            )}
          >
            {t(lang, 'الكل', 'All')}
          </button>
          {(Object.keys(TYPE_META) as ItemType[]).map((type) => {
            const meta = TYPE_META[type];
            const active = typeFilter === type;
            return (
              <button
                key={type}
                onClick={() => setTypeFilter(active ? 'all' : type)}
                className="rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all"
                style={{
                  backgroundColor: active ? meta.bg : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${active ? meta.border : 'transparent'}`,
                  color: active ? meta.color : '#94a3b8',
                }}
              >
                {lang === 'ar' ? meta.labelAr : meta.labelEn}
              </button>
            );
          })}
        </div>

        {/* Top Tags */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 border-t border-white/8 pt-2.5">
            {allTags.map(([tag, count]) => (
              <button
                key={tag}
                onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
                className={cn(
                  'rounded-full px-2.5 py-0.5 font-mono text-[10px] transition-colors',
                  tagFilter === tag
                    ? 'border border-cyan-400 bg-cyan-500/20 text-cyan-200'
                    : 'border border-white/8 bg-white/[0.03] text-slate-400 hover:text-slate-200'
                )}
              >
                #{tag} <span className="opacity-60">{count}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content Views */}
      {filtered.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center rounded-2xl p-12 text-center">
          <p className="text-base font-bold text-slate-200">
            {t(lang, 'لا توجد نتائج مطابقة للفلاتر الحالية', 'No items match your active filters')}
          </p>
          <button onClick={clearFilters} className="mt-3 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-cyan-300 hover:bg-white/20">
            {t(lang, 'عرض كل العناصر', 'Reset filters')}
          </button>
        </div>
      ) : layout === 'grid' ? (
        <motion.div layout className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence>
            {filtered.map((item) => {
              const meta = TYPE_META[item.type];
              const sMeta = STATUS_META[item.status];
              return (
                <motion.div
                  layout
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                >
                  <SpotlightCard
                    onClick={() => onOpenItem(item)}
                    spotlightColor={`${meta.color}28`}
                    className="flex h-full flex-col p-4"
                  >
                    {/* YouTube Thumbnail */}
                    {item.youtubeId && (
                      <div className="relative mb-3 h-36 w-full overflow-hidden rounded-xl border border-white/10">
                        <img
                          src={getYouTubeThumbnail(item.youtubeId)}
                          alt={item.title}
                          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-black/75 via-transparent to-transparent">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500/90 text-white shadow-lg">
                            <Play className="ms-0.5 h-4 w-4 fill-current" />
                          </div>
                        </div>
                        {item.durationMinutes && (
                          <span className="absolute bottom-2 end-2 rounded-md bg-black/80 px-1.5 py-0.5 font-mono text-[10px] text-white">
                            {item.durationMinutes}m
                          </span>
                        )}
                      </div>
                    )}

                    {/* Top Row */}
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span
                        className="rounded-lg px-2 py-0.5 text-[10px] font-bold"
                        style={{ backgroundColor: meta.bg, color: meta.color, border: `1px solid ${meta.border}` }}
                      >
                        {lang === 'ar' ? meta.labelAr : meta.labelEn}
                      </span>
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => togglePin(item.id)}
                          className={cn(
                            'rounded-md p-1 transition-colors',
                            item.pinned ? 'text-cyan-300' : 'text-slate-600 hover:text-slate-300'
                          )}
                        >
                          <Pin className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => toggleFavorite(item.id)}
                          className={cn(
                            'rounded-md p-1 transition-colors',
                            item.favorite ? 'text-rose-400' : 'text-slate-600 hover:text-slate-300'
                          )}
                        >
                          <Heart className={cn('h-3.5 w-3.5', item.favorite && 'fill-current')} />
                        </button>
                      </div>
                    </div>

                    <h3 className="line-clamp-2 text-sm font-bold leading-snug text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-400">
                      {item.summary}
                    </p>

                    {/* Mini Code Preview */}
                    {item.code && !item.youtubeId && (
                      <pre
                        dir="ltr"
                        className="mt-3 line-clamp-3 overflow-hidden rounded-xl border border-white/10 bg-[#050811] p-2.5 font-mono text-[10px] leading-relaxed text-cyan-200/90"
                      >
                        {item.code}
                      </pre>
                    )}

                    {/* Tags */}
                    {item.tags.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {item.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="rounded-md bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Footer Progress */}
                    <div className="mt-3.5 border-t border-white/8 pt-3">
                      <div className="mb-1.5 flex items-center justify-between text-[10px]">
                        <span className="font-semibold" style={{ color: sMeta.color }}>
                          {lang === 'ar' ? sMeta.labelAr : sMeta.labelEn}
                        </span>
                        <span className="flex items-center gap-1 font-mono text-slate-400">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {item.rating} • {item.progress}%
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${item.progress}%`, backgroundColor: meta.color }}
                        />
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      ) : layout === 'table' ? (
        <div className="glass overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-start text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.03] text-[11px] font-bold uppercase text-slate-400">
                  <th className="px-4 py-3 text-start">{t(lang, 'العنوان', 'Title')}</th>
                  <th className="px-3 py-3 text-start">{t(lang, 'النوع', 'Type')}</th>
                  <th className="px-3 py-3 text-start">{t(lang, 'الفولدر', 'Folder')}</th>
                  <th className="px-3 py-3 text-start">{t(lang, 'الحالة', 'Status')}</th>
                  <th className="px-3 py-3 text-start">{t(lang, 'الأولوية', 'Priority')}</th>
                  <th className="px-3 py-3 text-start">{t(lang, 'التقدم', 'Progress')}</th>
                  <th className="px-3 py-3 text-start">{t(lang, 'آخر تحديث', 'Updated')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {filtered.map((item) => {
                  const meta = TYPE_META[item.type];
                  const sMeta = STATUS_META[item.status];
                  const pMeta = PRIORITY_META[item.priority];
                  return (
                    <tr
                      key={item.id}
                      onClick={() => onOpenItem(item)}
                      className="cursor-pointer transition-colors hover:bg-white/[0.05]"
                    >
                      <td className="px-4 py-3 font-semibold text-white">{item.title}</td>
                      <td className="px-3 py-3">
                        <span className="rounded-md px-2 py-0.5 text-[10px] font-bold" style={{ backgroundColor: meta.bg, color: meta.color }}>
                          {lang === 'ar' ? meta.labelAr : meta.labelEn}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-slate-300">{getFolderName(item.folderId)}</td>
                      <td className="px-3 py-3">
                        <span className="rounded-md px-2 py-0.5 text-[10px] font-bold" style={{ backgroundColor: sMeta.bg, color: sMeta.color }}>
                          {lang === 'ar' ? sMeta.labelAr : sMeta.labelEn}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-semibold" style={{ color: pMeta.color }}>
                        {lang === 'ar' ? pMeta.labelAr : pMeta.labelEn}
                      </td>
                      <td className="px-3 py-3 font-mono text-cyan-300">{item.progress}%</td>
                      <td className="px-3 py-3 text-slate-400">{formatRelativeDate(item.updatedAt, lang)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Kanban Board View */
        <div className="flex gap-4 overflow-x-auto pb-3">
          {(Object.keys(STATUS_META) as ItemStatus[]).map((status) => {
            const colItems = filtered.filter((i) => i.status === status);
            const sMeta = STATUS_META[status];
            return (
              <div key={status} className="glass flex w-72 shrink-0 flex-col rounded-2xl p-3">
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: sMeta.color }} />
                    <span className="text-xs font-bold text-white">
                      {lang === 'ar' ? sMeta.labelAr : sMeta.labelEn}
                    </span>
                  </div>
                  <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                    {colItems.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {colItems.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => onOpenItem(item)}
                      className="cursor-pointer rounded-xl border border-white/10 bg-white/[0.035] p-3 transition-all hover:border-white/25 hover:bg-white/[0.08]"
                    >
                      <p className="text-xs font-bold text-slate-100">{item.title}</p>
                      <div className="mt-2 flex items-center justify-between gap-2" onClick={(e) => e.stopPropagation()}>
                        <span className="font-mono text-[10px] text-slate-400">{item.progress}%</span>
                        <select
                          value={item.status}
                          onChange={(e) => updateItem(item.id, { status: e.target.value as ItemStatus })}
                          className="rounded-md border border-white/10 bg-slate-950 px-1.5 py-0.5 text-[10px] text-slate-300 outline-none"
                        >
                          {(Object.keys(STATUS_META) as ItemStatus[]).map((s) => (
                            <option key={s} value={s}>
                              {lang === 'ar' ? STATUS_META[s].labelAr : STATUS_META[s].labelEn}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                  {colItems.length === 0 && (
                    <p className="py-6 text-center text-[11px] text-slate-500">
                      {t(lang, 'فارغ', 'Empty')}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
