import React from 'react';
import {
  AlertTriangle,
  Cloud,
  Globe,
  Menu,
  Plus,
  RefreshCw,
  Save,
  Search,
  WifiOff,
} from 'lucide-react';
import { useDola } from '../../store/useDolaStore';
import { t } from '../../utils/i18n';

interface TopbarProps {
  onOpenMobileMenu: () => void;
  onOpenCommand: () => void;
  onOpenCreate: () => void;
  onGoSettings: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  onOpenMobileMenu,
  onOpenCommand,
  onOpenCreate,
  onGoSettings,
}) => {
  const { state, syncStatus, setLanguage } = useDola();
  const lang = state.language;

  const renderSyncBadge = () => {
    if (syncStatus === 'syncing') {
      return (
        <>
          <RefreshCw className="h-3.5 w-3.5 animate-spin text-cyan-400" />
          <span className="text-cyan-300">{t(lang, 'جاري المزامنة...', 'Syncing...')}</span>
        </>
      );
    }
    if (syncStatus === 'synced') {
      return (
        <>
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <Cloud className="h-3.5 w-3.5 text-emerald-400" />
          <span className="text-emerald-300">
            {state.sync.autoSync ? t(lang, 'تلقائي ✓', 'Auto ✓') : t(lang, 'متصل', 'Synced')}
          </span>
        </>
      );
    }
    if (syncStatus === 'offline') {
      return (
        <>
          <WifiOff className="h-3.5 w-3.5 text-amber-400" />
          <span className="text-amber-300">
            {t(lang, 'أوفلاين — محفوظ محلياً', 'Offline — saved locally')}
          </span>
        </>
      );
    }
    if (syncStatus === 'error') {
      return (
        <>
          <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
          <span className="text-rose-300">{t(lang, 'تنبيه مزامنة', 'Sync Error')}</span>
        </>
      );
    }
    return (
      <>
        <Save className="h-3.5 w-3.5 text-emerald-400" />
        <span className="text-emerald-300">{t(lang, 'حفظ تلقائي', 'Auto-saved')}</span>
      </>
    );
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060911]/72 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-3 px-4 lg:px-7">
        {/* Start: Mobile Menu + Instant Command Search */}
        <div className="flex flex-1 items-center gap-3">
          <button
            onClick={onOpenMobileMenu}
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            onClick={onOpenCommand}
            className="group flex w-full max-w-md items-center gap-3 rounded-xl border border-white/12 bg-slate-900/65 px-3.5 py-2 text-sm text-slate-400 transition-all hover:border-white/25 hover:bg-slate-900/90 hover:text-slate-200"
          >
            <Search className="h-4 w-4 text-[var(--accent-primary)] transition-transform group-hover:scale-110" />
            <span className="flex-1 truncate text-start">
              {t(
                lang,
                'ابحث في الفيديوهات، الروابط، الأكواد أو الخرائط...',
                'Search videos, links, snippets, roadmaps...'
              )}
            </span>
            <kbd className="hidden rounded-md border border-white/15 bg-black/40 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 sm:inline-block">
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* End: Live Sync Badge, Language toggle, Quick Capture */}
        <div className="flex items-center gap-2">
          <button
            onClick={onGoSettings}
            title={t(lang, 'الحفظ المحلي التلقائي وحالة المزامنة السحابية', 'Local auto-save and cloud sync status')}
            className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 sm:flex"
          >
            {renderSyncBadge()}
          </button>

          <button
            onClick={() => setLanguage(lang === 'ar' ? 'en' : 'ar')}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-xs font-bold text-slate-200 transition-colors hover:border-white/25 hover:bg-white/10"
          >
            <Globe className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span className="font-mono">{lang === 'ar' ? 'EN' : 'AR'}</span>
          </button>

          <button
            onClick={onOpenCreate}
            className="accent-btn flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm"
          >
            <Plus className="h-4 w-4 stroke-[2.6]" />
            <span className="hidden sm:inline">{t(lang, 'إضافة سريعة', 'Quick Save')}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
