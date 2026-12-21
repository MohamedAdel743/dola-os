import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DolaProvider } from './store/useDolaStore';
import type { AppView, ItemType, KnowledgeItem } from './types';
import { AnimatedBackground } from './components/ui/AnimatedBackground';
import { ToastStack } from './components/ui/ToastStack';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { MobileNav } from './components/layout/MobileNav';
import { CommandPalette } from './components/modals/CommandPalette';
import { CreateItemModal } from './components/modals/CreateItemModal';
import { ItemDetailDrawer } from './components/modals/ItemDetailDrawer';
import { DashboardView } from './views/DashboardView';
import { VaultView } from './views/VaultView';
import { YouTubeView } from './views/YouTubeView';
import { RoadmapsView } from './views/RoadmapsView';
import { GraphView } from './views/GraphView';
import { SnippetsView } from './views/SnippetsView';
import { SettingsView } from './views/SettingsView';

const DolaShell: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [createDefaultType, setCreateDefaultType] = useState<ItemType>('note');
  const [openItem, setOpenItem] = useState<KnowledgeItem | null>(null);

  // Global keyboard shortcuts: Ctrl/Cmd + K (search), Ctrl/Cmd + Shift + N (quick save), Esc
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
        setCreateOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const triggerCreate = (type: ItemType = 'note') => {
    setCreateDefaultType(type);
    setCreateOpen(true);
  };

  return (
    <div className="relative min-h-screen w-full text-slate-100">
      <AnimatedBackground />

      <div className="relative z-10 flex min-h-screen">
        <Sidebar
          activeView={activeView}
          onSelectView={setActiveView}
          selectedFolderId={selectedFolderId}
          onSelectFolder={setSelectedFolderId}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenCommand={() => setCommandOpen(true)}
            onOpenCreate={() => triggerCreate('note')}
            onGoSettings={() => setActiveView('settings')}
          />

          <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-5 pb-24 sm:px-6 lg:px-8 lg:pb-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
              >
                {activeView === 'dashboard' && (
                  <DashboardView
                    onOpenItem={setOpenItem}
                    onNavigate={setActiveView}
                    onOpenCreate={() => triggerCreate('link')}
                  />
                )}
                {activeView === 'vault' && (
                  <VaultView
                    selectedFolderId={selectedFolderId}
                    onSelectFolder={setSelectedFolderId}
                    onOpenItem={setOpenItem}
                    onOpenCreate={triggerCreate}
                  />
                )}
                {activeView === 'youtube' && (
                  <YouTubeView
                    onOpenItem={setOpenItem}
                    onOpenCreateVideo={() => triggerCreate('video')}
                  />
                )}
                {activeView === 'roadmaps' && <RoadmapsView onOpenItem={setOpenItem} />}
                {activeView === 'graph' && <GraphView onOpenItem={setOpenItem} />}
                {activeView === 'snippets' && (
                  <SnippetsView
                    onOpenItem={setOpenItem}
                    onOpenCreateSnippet={() => triggerCreate('snippet')}
                  />
                )}
                {activeView === 'settings' && <SettingsView />}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>

      <MobileNav activeView={activeView} onSelectView={setActiveView} />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onOpenItem={setOpenItem}
        onNavigate={setActiveView}
        onOpenCreate={() => triggerCreate('note')}
      />

      <CreateItemModal
        open={createOpen}
        defaultType={createDefaultType}
        defaultFolderId={selectedFolderId}
        onClose={() => setCreateOpen(false)}
      />

      <ItemDetailDrawer item={openItem} onClose={() => setOpenItem(null)} />

      <ToastStack />
    </div>
  );
};

export function App() {
  return (
    <DolaProvider>
      <DolaShell />
    </DolaProvider>
  );
}

export default App;
