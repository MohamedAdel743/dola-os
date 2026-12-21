import React from 'react';
import { GitBranch, Layers, LayoutDashboard, Network, Youtube } from 'lucide-react';
import type { AppView } from '../../types';
import { useDola } from '../../store/useDolaStore';
import { cn } from '../../utils/helpers';
import { t } from '../../utils/i18n';

interface MobileNavProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ activeView, onSelectView }) => {
  const { state } = useDola();
  const lang = state.language;

  const tabs: Array<{ id: AppView; ar: string; en: string; Icon: typeof LayoutDashboard }> = [
    { id: 'dashboard', ar: 'الرئيسية', en: 'Home', Icon: LayoutDashboard },
    { id: 'vault', ar: 'الخزنة', en: 'Vault', Icon: Layers },
    { id: 'youtube', ar: 'يوتيوب', en: 'YouTube', Icon: Youtube },
    { id: 'roadmaps', ar: 'الخرائط', en: 'Roads', Icon: GitBranch },
    { id: 'graph', ar: 'الشبكة', en: 'Graph', Icon: Network },
  ];

  return (
    <nav className="glass-strong safe-pb fixed inset-x-0 bottom-0 z-40 border-x-0 border-b-0 px-2 pt-2 lg:hidden">
      <div className="flex items-center justify-around">
        {tabs.map(({ id, ar, en, Icon }) => {
          const active = activeView === id;
          return (
            <button
              key={id}
              onClick={() => onSelectView(id)}
              className={cn(
                'flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] font-semibold transition-all',
                active ? 'text-[var(--accent-primary)]' : 'text-slate-400'
              )}
            >
              <Icon className={cn('h-5 w-5', active && 'drop-shadow-[0_0_8px_var(--accent-primary)]')} />
              <span>{t(lang, ar, en)}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
