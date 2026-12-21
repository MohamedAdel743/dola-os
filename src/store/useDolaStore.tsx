import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createInitialState } from '../data/seedData';
import {
  getCloudSessionUser,
  pullStateFromCloud,
  pushStateToCloud,
  signOutCloud,
  subscribeToCloudState,
} from '../services/supabaseSync';
import {
  getSavedVercelPin,
  pullStateFromVercel,
  pushStateToVercel,
  saveVercelPin,
} from '../services/vercelSync';
import type {
  AccentTheme,
  DolaStoreState,
  Folder,
  KnowledgeItem,
  Language,
  LiveSyncStatus,
  NodeStatus,
  Roadmap,
  RoadmapNode,
  SyncConfig,
  UserProfile,
} from '../types';
import { extractYouTubeId, generateId, getTodayKey } from '../utils/helpers';

const STORAGE_KEY = 'dola_os_state_v1';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface DolaContextValue {
  state: DolaStoreState;
  toasts: ToastMessage[];
  syncStatus: LiveSyncStatus;
  syncError: string | null;
  notify: (message: string, type?: ToastMessage['type']) => void;
  setLanguage: (lang: Language) => void;
  setAccentTheme: (theme: AccentTheme) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  updateSyncConfig: (patch: Partial<SyncConfig>) => void;
  signOutFromCloud: () => Promise<void>;
  manualPushSync: () => Promise<void>;
  manualPullSync: () => Promise<void>;
  addItem: (input: Partial<KnowledgeItem> & { title: string }) => KnowledgeItem;
  updateItem: (id: string, patch: Partial<KnowledgeItem>) => void;
  deleteItem: (id: string) => void;
  togglePin: (id: string) => void;
  toggleFavorite: (id: string) => void;
  addFolder: (folder: Omit<Folder, 'id'>) => Folder;
  updateFolder: (id: string, patch: Partial<Folder>) => void;
  deleteFolder: (id: string) => void;
  addRoadmap: (
    roadmap: Omit<Roadmap, 'id' | 'createdAt' | 'nodes'> & { nodes?: RoadmapNode[] }
  ) => Roadmap;
  deleteRoadmap: (id: string) => void;
  addRoadmapNode: (roadmapId: string, node: Omit<RoadmapNode, 'id'>) => void;
  updateRoadmapNode: (roadmapId: string, nodeId: string, patch: Partial<RoadmapNode>) => void;
  deleteRoadmapNode: (roadmapId: string, nodeId: string) => void;
  cycleNodeStatus: (roadmapId: string, nodeId: string) => void;
  replaceState: (next: DolaStoreState) => void;
  resetDemoData: () => void;
  exportJson: () => void;
  importJson: (raw: string) => boolean;
}

const DolaContext = createContext<DolaContextValue | null>(null);

function loadState(): DolaStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as DolaStoreState;
    if (!parsed || !Array.isArray(parsed.items) || !Array.isArray(parsed.folders)) {
      return createInitialState();
    }
    return {
      ...parsed,
      sync: {
        ...parsed.sync,
        provider: parsed.sync?.provider ?? 'vercel',
        enabled: parsed.sync?.enabled ?? false,
        autoSync: parsed.sync?.autoSync ?? true,
        supabaseUrl: parsed.sync?.supabaseUrl ?? '',
        supabaseAnonKey: parsed.sync?.supabaseAnonKey ?? '',
      },
    };
  } catch {
    return createInitialState();
  }
}

export const DolaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<DolaStoreState>(() => loadState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [syncStatus, setSyncStatus] = useState<LiveSyncStatus>(() =>
    typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'local'
  );
  const [syncError, setSyncError] = useState<string | null>(null);

  // Refs to prevent echo loops between local writes & remote cloud updates
  const isApplyingRemoteRef = useRef(false);
  const lastPushedUpdatedAtRef = useRef<string>('');
  const latestStateRef = useRef<DolaStoreState>(state);
  const pushTimerRef = useRef<number | null>(null);

  useEffect(() => {
    latestStateRef.current = state;
  }, [state]);

  // Persist locally on every change (Local-first, zero cost, instant)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Apply RTL/LTR language and accent theme to root document
  useEffect(() => {
    document.documentElement.lang = state.language;
    document.documentElement.dir = state.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dataset.themeAccent = state.accentTheme;
  }, [state.language, state.accentTheme]);

  const notify = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const applyRemoteSnapshot = useCallback(
    (remote: DolaStoreState, showToast = true) => {
      const localSync = latestStateRef.current.sync;
      const merged: DolaStoreState = {
        ...remote,
        sync: {
          ...localSync,
          lastSyncedAt: remote.sync?.lastSyncedAt || new Date().toISOString(),
        },
      };
      isApplyingRemoteRef.current = true;
      lastPushedUpdatedAtRef.current = merged.updatedAt;
      setState(merged);
      setSyncStatus('synced');
      setSyncError(null);
      window.setTimeout(() => {
        isApplyingRemoteRef.current = false;
      }, 250);
      if (showToast) {
        notify(
          localSync && latestStateRef.current.language === 'en'
            ? 'Synced latest updates from another device ☁️'
            : 'تم تحديث بياناتك تلقائياً من السحابة ☁️',
          'info'
        );
      }
    },
    [notify]
  );

  const manualPushSync = useCallback(async () => {
    if (!navigator.onLine) {
      setSyncStatus('offline');
      notify('أنت غير متصل بالإنترنت — تم الحفظ محلياً وسيتم الرفع عند عودة الاتصال.', 'info');
      return;
    }
    const current = latestStateRef.current;
    setSyncStatus('syncing');
    setSyncError(null);
    const res =
      current.sync.provider === 'vercel'
        ? await pushStateToVercel(getSavedVercelPin(), current)
        : await pushStateToCloud(current.sync, current);

    if (res.ok && res.syncedAt) {
      lastPushedUpdatedAtRef.current = current.updatedAt;
      setSyncStatus('synced');
      isApplyingRemoteRef.current = true;
      setState((prev) => ({
        ...prev,
        sync: { ...prev.sync, enabled: true, lastSyncedAt: res.syncedAt },
      }));
      window.setTimeout(() => {
        isApplyingRemoteRef.current = false;
      }, 200);
      notify(res.message, 'success');
    } else {
      setSyncStatus('error');
      setSyncError(res.message);
      notify(res.message, 'error');
    }
  }, [notify]);

  const manualPullSync = useCallback(async () => {
    if (!navigator.onLine) {
      setSyncStatus('offline');
      notify('أنت غير متصل بالإنترنت حالياً.', 'error');
      return;
    }
    const current = latestStateRef.current;
    setSyncStatus('syncing');
    setSyncError(null);
    const res =
      current.sync.provider === 'vercel'
        ? await pullStateFromVercel(getSavedVercelPin())
        : await pullStateFromCloud(current.sync);

    if (res.ok && res.state) {
      applyRemoteSnapshot(res.state, false);
      notify(res.message, 'success');
    } else if (res.ok && !res.state) {
      setSyncStatus('synced');
      notify(res.message, 'info');
    } else {
      setSyncStatus('error');
      setSyncError(res.message);
      notify(res.message, 'error');
    }
  }, [applyRemoteSnapshot, notify]);

  const signOutFromCloud = useCallback(async () => {
    if (latestStateRef.current.sync.provider === 'vercel') {
      saveVercelPin('');
    } else {
      await signOutCloud(latestStateRef.current.sync);
    }
    setState((prev) => ({
      ...prev,
      sync: { ...prev.sync, enabled: false, userEmail: undefined },
    }));
    setSyncStatus('local');
    setSyncError(null);
    notify(
      latestStateRef.current.language === 'en'
        ? 'Signed out from Cloud Sync (local data kept safe).'
        : 'تم فصل المزامنة السحابية (بياناتك المحلية ما زالت محفوظة بأمان).',
      'info'
    );
  }, [notify]);

  // 1) Debounced AUTO-PUSH whenever local state changes
  useEffect(() => {
    if (!state.sync.enabled || !state.sync.autoSync) {
      if (!state.sync.enabled) setSyncStatus(navigator.onLine ? 'local' : 'offline');
      return;
    }
    if (isApplyingRemoteRef.current) return;
    if (state.updatedAt === lastPushedUpdatedAtRef.current) return;

    if (!navigator.onLine) {
      setSyncStatus('offline');
      return;
    }

    if (pushTimerRef.current) window.clearTimeout(pushTimerRef.current);
    setSyncStatus('syncing');

    pushTimerRef.current = window.setTimeout(async () => {
      const snap = latestStateRef.current;
      const res =
        snap.sync.provider === 'vercel'
          ? await pushStateToVercel(getSavedVercelPin(), snap)
          : await pushStateToCloud(snap.sync, snap);

      if (res.ok && res.syncedAt) {
        lastPushedUpdatedAtRef.current = snap.updatedAt;
        setSyncStatus('synced');
        setSyncError(null);
        isApplyingRemoteRef.current = true;
        setState((prev) => ({
          ...prev,
          sync: { ...prev.sync, lastSyncedAt: res.syncedAt },
        }));
        window.setTimeout(() => {
          isApplyingRemoteRef.current = false;
        }, 180);
      } else {
        setSyncStatus('error');
        setSyncError(res.message);
      }
    }, 1800);

    return () => {
      if (pushTimerRef.current) window.clearTimeout(pushTimerRef.current);
    };
  }, [state.updatedAt, state.sync.enabled, state.sync.autoSync, state.sync.provider]);

  // 2) Initial AUTO-PULL + Realtime (Supabase) + Online/Focus Auto-Sync
  useEffect(() => {
    if (!state.sync.enabled || !state.sync.autoSync) return;

    let cancelled = false;
    let unsubscribe: (() => void) | null = null;

    const checkAndPullIfNewer = async () => {
      if (!navigator.onLine) {
        setSyncStatus('offline');
        return;
      }
      const current = latestStateRef.current;
      const res =
        current.sync.provider === 'vercel'
          ? await pullStateFromVercel(getSavedVercelPin())
          : await pullStateFromCloud(current.sync);

      if (cancelled || !res.ok) return;
      if (!res.state) {
        // Empty cloud store: upload current local data once automatically
        const pushRes =
          current.sync.provider === 'vercel'
            ? await pushStateToVercel(getSavedVercelPin(), current)
            : await pushStateToCloud(current.sync, current);
        if (!cancelled && pushRes.ok) {
          lastPushedUpdatedAtRef.current = current.updatedAt;
          setSyncStatus('synced');
        }
        return;
      }

      const remoteTs = new Date(res.state.updatedAt || res.updatedAt || 0).getTime();
      const localTs = new Date(latestStateRef.current.updatedAt || 0).getTime();
      if (remoteTs > localTs + 1500) {
        applyRemoteSnapshot(res.state, true);
      } else {
        lastPushedUpdatedAtRef.current = latestStateRef.current.updatedAt;
        setSyncStatus('synced');
      }
    };

    const boot = async () => {
      const current = latestStateRef.current;
      if (current.sync.provider === 'vercel') {
        if (!getSavedVercelPin()) return;
        await checkAndPullIfNewer();
        return;
      }
      const user = await getCloudSessionUser(current.sync);
      if (cancelled || !user) return;
      await checkAndPullIfNewer();
      if (cancelled) return;
      unsubscribe = subscribeToCloudState(
        latestStateRef.current.sync,
        user.id,
        (remoteState, remoteUpdatedAt) => {
          const remoteTs = new Date(remoteState.updatedAt || remoteUpdatedAt || 0).getTime();
          const localTs = new Date(latestStateRef.current.updatedAt || 0).getTime();
          if (remoteTs > localTs + 1200) {
            applyRemoteSnapshot(remoteState, true);
          }
        }
      );
    };

    void boot();

    const handleOnline = () => {
      setSyncStatus('syncing');
      void (async () => {
        const current = latestStateRef.current;
        if (current.updatedAt !== lastPushedUpdatedAtRef.current) {
          const res =
            current.sync.provider === 'vercel'
              ? await pushStateToVercel(getSavedVercelPin(), current)
              : await pushStateToCloud(current.sync, current);
          if (res.ok && res.syncedAt) {
            lastPushedUpdatedAtRef.current = current.updatedAt;
            setSyncStatus('synced');
            setSyncError(null);
            notify(
              current.language === 'en'
                ? 'Back online — changes synced!'
                : 'عاد الاتصال — تمت مزامنة تغييراتك تلقائياً!'
            );
            return;
          }
        }
        await checkAndPullIfNewer();
      })();
    };

    const handleOffline = () => setSyncStatus('offline');
    const handleFocus = () => {
      void checkAndPullIfNewer();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('focus', handleFocus);

    return () => {
      cancelled = true;
      if (unsubscribe) unsubscribe();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('focus', handleFocus);
    };
  }, [
    state.sync.provider,
    state.sync.enabled,
    state.sync.autoSync,
    state.sync.supabaseUrl,
    state.sync.supabaseAnonKey,
    applyRemoteSnapshot,
    notify,
  ]);

  const bumpActivity = (prev: DolaStoreState, xpDelta = 15): Partial<DolaStoreState> => {
    const today = getTodayKey();
    return {
      activityLog: {
        ...prev.activityLog,
        [today]: (prev.activityLog[today] || 0) + 1,
      },
      profile: {
        ...prev.profile,
        xp: prev.profile.xp + xpDelta,
      },
      updatedAt: new Date().toISOString(),
    };
  };

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({ ...prev, language, updatedAt: new Date().toISOString() }));
  }, []);

  const setAccentTheme = useCallback((accentTheme: AccentTheme) => {
    setState((prev) => ({ ...prev, accentTheme, updatedAt: new Date().toISOString() }));
  }, []);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const updateSyncConfig = useCallback((patch: Partial<SyncConfig>) => {
    setState((prev) => ({
      ...prev,
      sync: { ...prev.sync, ...patch },
    }));
  }, []);

  const addItem = useCallback((input: Partial<KnowledgeItem> & { title: string }) => {
    const now = new Date().toISOString();
    const ytId = input.youtubeId || extractYouTubeId(input.url);
    const item: KnowledgeItem = {
      id: generateId('itm'),
      title: input.title.trim(),
      type: input.type || (ytId ? 'video' : 'note'),
      folderId: input.folderId || 'fld_sql',
      status: input.status || 'inbox',
      priority: input.priority || 'medium',
      url: input.url?.trim() || undefined,
      youtubeId: ytId,
      channelName: input.channelName?.trim() || undefined,
      durationMinutes: input.durationMinutes,
      summary: input.summary?.trim() || '',
      content: input.content || '',
      code: input.code || undefined,
      codeLanguage: input.codeLanguage || 'sql',
      tags: input.tags || [],
      rating: input.rating ?? 4,
      progress: input.progress ?? (input.status === 'mastered' ? 100 : 0),
      pinned: Boolean(input.pinned),
      favorite: Boolean(input.favorite),
      roadmapId: input.roadmapId || undefined,
      roadmapNodeId: input.roadmapNodeId || undefined,
      checklist: input.checklist || [],
      createdAt: now,
      updatedAt: now,
    };
    setState((prev) => ({
      ...prev,
      items: [item, ...prev.items],
      ...bumpActivity(prev, 25),
    }));
    return item;
  }, []);

  const updateItem = useCallback((id: string, patch: Partial<KnowledgeItem>) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((it) => {
        if (it.id !== id) return it;
        const nextUrl = patch.url !== undefined ? patch.url : it.url;
        const ytId =
          patch.youtubeId !== undefined
            ? patch.youtubeId
            : patch.url !== undefined
              ? extractYouTubeId(nextUrl)
              : it.youtubeId;
        return {
          ...it,
          ...patch,
          youtubeId: ytId,
          updatedAt: new Date().toISOString(),
        };
      }),
      ...bumpActivity(prev, 5),
    }));
  }, []);

  const deleteItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== id),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const togglePin = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === id ? { ...it, pinned: !it.pinned } : it)),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === id ? { ...it, favorite: !it.favorite } : it)),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const addFolder = useCallback((folder: Omit<Folder, 'id'>) => {
    const newFolder: Folder = { ...folder, id: generateId('fld') };
    setState((prev) => ({
      ...prev,
      folders: [...prev.folders, newFolder],
      updatedAt: new Date().toISOString(),
    }));
    return newFolder;
  }, []);

  const updateFolder = useCallback((id: string, patch: Partial<Folder>) => {
    setState((prev) => ({
      ...prev,
      folders: prev.folders.map((f) => (f.id === id ? { ...f, ...patch } : f)),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const deleteFolder = useCallback((id: string) => {
    setState((prev) => {
      const remaining = prev.folders.filter((f) => f.id !== id);
      if (remaining.length === 0) return prev;
      const fallbackId = remaining[0].id;
      return {
        ...prev,
        folders: remaining,
        items: prev.items.map((it) => (it.folderId === id ? { ...it, folderId: fallbackId } : it)),
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const addRoadmap = useCallback(
    (roadmap: Omit<Roadmap, 'id' | 'createdAt' | 'nodes'> & { nodes?: RoadmapNode[] }) => {
      const created: Roadmap = {
        ...roadmap,
        id: generateId('rm'),
        nodes: roadmap.nodes || [],
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        roadmaps: [...prev.roadmaps, created],
        ...bumpActivity(prev, 40),
      }));
      return created;
    },
    []
  );

  const deleteRoadmap = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      roadmaps: prev.roadmaps.filter((r) => r.id !== id),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const addRoadmapNode = useCallback((roadmapId: string, node: Omit<RoadmapNode, 'id'>) => {
    const newNode: RoadmapNode = { ...node, id: generateId('n') };
    setState((prev) => ({
      ...prev,
      roadmaps: prev.roadmaps.map((r) =>
        r.id === roadmapId ? { ...r, nodes: [...r.nodes, newNode] } : r
      ),
      ...bumpActivity(prev, 15),
    }));
  }, []);

  const updateRoadmapNode = useCallback(
    (roadmapId: string, nodeId: string, patch: Partial<RoadmapNode>) => {
      setState((prev) => ({
        ...prev,
        roadmaps: prev.roadmaps.map((r) =>
          r.id === roadmapId
            ? {
                ...r,
                nodes: r.nodes.map((n) => (n.id === nodeId ? { ...n, ...patch } : n)),
              }
            : r
        ),
        ...bumpActivity(prev, 10),
      }));
    },
    []
  );

  const deleteRoadmapNode = useCallback((roadmapId: string, nodeId: string) => {
    setState((prev) => ({
      ...prev,
      roadmaps: prev.roadmaps.map((r) =>
        r.id === roadmapId ? { ...r, nodes: r.nodes.filter((n) => n.id !== nodeId) } : r
      ),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const cycleNodeStatus = useCallback((roadmapId: string, nodeId: string) => {
    const order: NodeStatus[] = ['locked', 'planned', 'in_progress', 'completed'];
    setState((prev) => ({
      ...prev,
      roadmaps: prev.roadmaps.map((r) => {
        if (r.id !== roadmapId) return r;
        return {
          ...r,
          nodes: r.nodes.map((n) => {
            if (n.id !== nodeId) return n;
            const next = order[(order.indexOf(n.status) + 1) % order.length];
            return { ...n, status: next };
          }),
        };
      }),
      ...bumpActivity(prev, 20),
    }));
  }, []);

  const replaceState = useCallback((next: DolaStoreState) => {
    setState(next);
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
  }, []);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dola-os-backup-${getTodayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const importJson = useCallback((raw: string): boolean => {
    try {
      const parsed = JSON.parse(raw) as DolaStoreState;
      if (!parsed || !Array.isArray(parsed.items) || !Array.isArray(parsed.folders)) return false;
      setState(parsed);
      return true;
    } catch {
      return false;
    }
  }, []);

  const value = useMemo(
    () => ({
      state,
      toasts,
      syncStatus,
      syncError,
      notify,
      setLanguage,
      setAccentTheme,
      updateProfile,
      updateSyncConfig,
      signOutFromCloud,
      manualPushSync,
      manualPullSync,
      addItem,
      updateItem,
      deleteItem,
      togglePin,
      toggleFavorite,
      addFolder,
      updateFolder,
      deleteFolder,
      addRoadmap,
      deleteRoadmap,
      addRoadmapNode,
      updateRoadmapNode,
      deleteRoadmapNode,
      cycleNodeStatus,
      replaceState,
      resetDemoData,
      exportJson,
      importJson,
    }),
    [
      state,
      toasts,
      syncStatus,
      syncError,
      notify,
      setLanguage,
      setAccentTheme,
      updateProfile,
      updateSyncConfig,
      signOutFromCloud,
      manualPushSync,
      manualPullSync,
      addItem,
      updateItem,
      deleteItem,
      togglePin,
      toggleFavorite,
      addFolder,
      updateFolder,
      deleteFolder,
      addRoadmap,
      deleteRoadmap,
      addRoadmapNode,
      updateRoadmapNode,
      deleteRoadmapNode,
      cycleNodeStatus,
      replaceState,
      resetDemoData,
      exportJson,
      importJson,
    ]
  );

  return <DolaContext.Provider value={value}>{children}</DolaContext.Provider>;
};

export function useDola(): DolaContextValue {
  const ctx = useContext(DolaContext);
  if (!ctx) throw new Error('useDola must be used within DolaProvider');
  return ctx;
}
