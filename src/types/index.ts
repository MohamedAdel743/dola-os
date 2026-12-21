export type ItemType =
  | 'video'
  | 'channel'
  | 'link'
  | 'research'
  | 'note'
  | 'snippet';

export type ItemStatus =
  | 'inbox'
  | 'learning'
  | 'reviewed'
  | 'mastered'
  | 'reference';

export type Priority = 'low' | 'medium' | 'high' | 'critical';

export type CodeLanguage =
  | 'sql'
  | 'python'
  | 'dax'
  | 'typescript'
  | 'javascript'
  | 'bash'
  | 'json'
  | 'r'
  | 'markdown';

export type AppView =
  | 'dashboard'
  | 'vault'
  | 'youtube'
  | 'roadmaps'
  | 'graph'
  | 'snippets'
  | 'settings';

export type Language = 'ar' | 'en';
export type AccentTheme = 'cyan' | 'violet' | 'emerald' | 'amber';
export type VaultLayout = 'grid' | 'table' | 'board';

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface KnowledgeItem {
  id: string;
  title: string;
  type: ItemType;
  folderId: string;
  status: ItemStatus;
  priority: Priority;
  url?: string;
  youtubeId?: string;
  channelName?: string;
  durationMinutes?: number;
  summary: string;
  content: string; // Rich Markdown
  code?: string;
  codeLanguage?: CodeLanguage;
  tags: string[];
  rating: number; // 0..5
  progress: number; // 0..100
  pinned: boolean;
  favorite: boolean;
  roadmapId?: string;
  roadmapNodeId?: string;
  checklist: ChecklistItem[];
  createdAt: string;
  updatedAt: string;
}

export interface Folder {
  id: string;
  nameAr: string;
  nameEn: string;
  icon: string; // Lucide icon key
  color: string;
  parentId?: string | null;
  description?: string;
}

export type NodeStatus = 'locked' | 'planned' | 'in_progress' | 'completed';

export interface RoadmapNode {
  id: string;
  titleAr: string;
  titleEn: string;
  description: string;
  status: NodeStatus;
  category: string;
  phase: number; // Column/Row level
  order: number;
  estimatedHours: number;
  color: string;
  resourcesNote?: string;
}

export interface Roadmap {
  id: string;
  titleAr: string;
  titleEn: string;
  description: string;
  icon: string;
  color: string;
  targetDate?: string;
  nodes: RoadmapNode[];
  createdAt: string;
}

export type SyncProvider = 'vercel' | 'supabase';

export interface SyncConfig {
  provider: SyncProvider;
  enabled: boolean;
  autoSync: boolean;
  supabaseUrl: string;
  supabaseAnonKey: string;
  userEmail?: string;
  lastSyncedAt?: string;
}

export type LiveSyncStatus = 'local' | 'syncing' | 'synced' | 'offline' | 'error';

export interface UserProfile {
  name: string;
  handle: string;
  role: string;
  goalHoursPerWeek: number;
  streakDays: number;
  xp: number;
}

export interface DolaStoreState {
  version: number;
  profile: UserProfile;
  language: Language;
  accentTheme: AccentTheme;
  folders: Folder[];
  items: KnowledgeItem[];
  roadmaps: Roadmap[];
  sync: SyncConfig;
  activityLog: Record<string, number>; // YYYY-MM-DD -> count
  updatedAt: string;
}
