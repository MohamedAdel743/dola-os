import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FolderPlus, Flame, Sparkles, X, Check } from 'lucide-react';
import { useDola } from '../../store/useDolaStore';
import type { AppView } from '../../types';
import { NAV_ITEMS, t } from '../../utils/i18n';
import { cn } from '../../utils/helpers';
import { IconByName } from '../ui/IconByName';

interface SidebarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  selectedFolderId: string | null;
  onSelectFolder: (folderId: string | null) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const FOLDER_COLORS = ['#22d3ee', '#a78bfa', '#34d399', '#fbbf24', '#fb7185', '#38bdf8'];

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  selectedFolderId,
  onSelectFolder,
  mobileOpen,
  onCloseMobile,
}) => {
  const { state, addFolder, notify } = useDola();
  const lang = state.language;
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderColor, setNewFolderColor] = useState('#22d3ee');

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    addFolder({
      nameAr: newFolderName.trim(),
      nameEn: newFolderName.trim(),
      icon: 'Folder',
      color: newFolderColor,
    });
    setNewFolderName('');
    setCreatingFolder(false);
    notify(t(lang, 'تم إنشاء الفولدر بنجاح!', 'Folder created!'));
  };

  const countByFolder = (folderId: string) =>
    state.items.filter((i) => i.folderId === folderId).length;

  const sidebarContent = (
    <div className="flex h-full flex-col gap-5 p-4">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-3">
          <div
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-gradient-to-br from-cyan-500/25 via-violet-500/20 to-emerald-500/25 shadow-lg"
            style={{ boxShadow: '0 0 24px -6px var(--accent-glow-strong)' }}
          >
            <span className="font-mono text-lg font-black text-gradient-accent">D</span>
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#060911] bg-emerald-400" />
          </div>
          <div>
            <h1 className="font-mono text-base font-extrabold tracking-wider text-white">
              DOLA<span className="text-gradient-accent"> OS</span>
            </h1>
            <p className="text-[11px] text-slate-400">
              {t(lang, 'العقل الرقمي للمبرمج', 'Personal Dev Brain')}
            </p>
          </div>
        </div>
        <button
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Navigation */}
      <nav className="space-y-1">
        <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
          {t(lang, 'مساحة العمل', 'Workspace')}
        </p>
        {NAV_ITEMS.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectView(item.id);
                if (item.id !== 'vault') onSelectFolder(null);
                onCloseMobile();
              }}
              className={cn(
                'group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                active ? 'text-white' : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
              )}
            >
              {active && (
                <motion.div
                  layoutId="sidebarActivePill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl border border-white/15"
                  style={{
                    background:
                      'linear-gradient(120deg, rgba(34,211,238,0.18), rgba(139,92,246,0.14))',
                    boxShadow: '0 0 22px -8px var(--accent-glow-strong)',
                  }}
                />
              )}
              <IconByName
                name={item.icon}
                className={cn(
                  'relative z-10 h-4.5 w-4.5 shrink-0 transition-transform group-hover:scale-110',
                  active ? 'text-[var(--accent-primary)]' : 'text-slate-400'
                )}
              />
              <span className="relative z-10 flex-1 text-start">
                {lang === 'ar' ? item.labelAr : item.labelEn}
              </span>
              {item.id === 'vault' && (
                <span className="relative z-10 rounded-md bg-white/8 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                  {state.items.length}
                </span>
              )}
              {item.id === 'youtube' && (
                <span className="relative z-10 rounded-md bg-rose-500/15 px-1.5 py-0.5 font-mono text-[10px] text-rose-300">
                  {state.items.filter((i) => i.type === 'video' || i.type === 'channel').length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Folders Tree */}
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="mb-2 flex items-center justify-between px-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
            {t(lang, 'الفولدرات والأقسام', 'Folders')}
          </p>
          <button
            onClick={() => setCreatingFolder((v) => !v)}
            title={t(lang, 'إضافة فولدر جديد', 'New Folder')}
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-[var(--accent-primary)]"
          >
            <FolderPlus className="h-3.5 w-3.5" />
          </button>
        </div>

        {creatingFolder && (
          <form
            onSubmit={handleCreateFolder}
            className="mb-2 rounded-xl border border-white/12 bg-slate-900/80 p-2.5"
          >
            <input
              type="text"
              autoFocus
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder={t(lang, 'اسم الفولدر...', 'Folder name...')}
              className="mb-2 w-full rounded-lg border border-white/10 bg-black/40 px-2.5 py-1.5 text-xs text-white outline-none focus:border-[var(--accent-primary)]"
            />
            <div className="flex items-center justify-between">
              <div className="flex gap-1.5">
                {FOLDER_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewFolderColor(c)}
                    className={cn(
                      'h-4 w-4 rounded-full transition-transform',
                      newFolderColor === c && 'scale-125 ring-2 ring-white/60'
                    )}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <button
                type="submit"
                className="flex h-6 w-6 items-center justify-center rounded-lg bg-cyan-400 text-slate-950 hover:bg-cyan-300"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        )}

        <div className="flex-1 space-y-0.5 overflow-y-auto pe-1">
          {state.folders.map((folder) => {
            const isSelected = activeView === 'vault' && selectedFolderId === folder.id;
            return (
              <button
                key={folder.id}
                onClick={() => {
                  onSelectView('vault');
                  onSelectFolder(isSelected ? null : folder.id);
                  onCloseMobile();
                }}
                className={cn(
                  'group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition-all',
                  isSelected
                    ? 'border border-white/15 bg-white/10 text-white'
                    : 'border border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-100'
                )}
              >
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${folder.color}20` }}
                >
                  <IconByName name={folder.icon} className="h-3.5 w-3.5" style={{ color: folder.color }} />
                </span>
                <span className="flex-1 truncate text-start">
                  {lang === 'ar' ? folder.nameAr : folder.nameEn}
                </span>
                <span className="font-mono text-[10px] text-slate-500 group-hover:text-slate-300">
                  {countByFolder(folder.id)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dola Level / Streak Footer Card */}
      <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/90 to-slate-950/90 p-3">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-violet-500 font-mono text-xs font-extrabold text-slate-950">
              {state.profile.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="text-xs font-bold text-white">{state.profile.name}</p>
              <p className="font-mono text-[10px] text-slate-400">{state.profile.handle}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-300">
            <Flame className="h-3 w-3" />
            <span className="font-mono">{state.profile.streakDays}d</span>
          </div>
        </div>
        <div className="flex items-center justify-between text-[10px] text-slate-400">
          <span className="flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-cyan-400" />
            LVL {Math.max(1, Math.floor(state.profile.xp / 500))}
          </span>
          <span className="font-mono text-cyan-300">{state.profile.xp.toLocaleString()} XP</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, ((state.profile.xp % 500) / 500) * 100)}%` }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
            }}
          />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Glass Sidebar */}
      <aside className="glass sticky top-0 hidden h-screen w-[264px] shrink-0 border-y-0 border-s-0 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: lang === 'ar' ? 280 : -280 }}
            animate={{ x: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="glass-strong relative z-10 h-full w-[276px]"
          >
            {sidebarContent}
          </motion.aside>
        </div>
      )}
    </>
  );
};
