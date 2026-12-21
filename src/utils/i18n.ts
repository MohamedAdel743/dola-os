import type { ItemStatus, ItemType, Language, NodeStatus, Priority } from '../types';

export const TYPE_META: Record<
  ItemType,
  {
    labelAr: string;
    labelEn: string;
    color: string;
    bg: string;
    border: string;
  }
> = {
  video: {
    labelAr: 'فيديو يوتيوب',
    labelEn: 'YouTube Video',
    color: '#fb7185',
    bg: 'rgba(244, 63, 94, 0.14)',
    border: 'rgba(244, 63, 94, 0.35)',
  },
  channel: {
    labelAr: 'قناة / برنامج',
    labelEn: 'Channel / Series',
    color: '#f43f5e',
    bg: 'rgba(244, 63, 94, 0.12)',
    border: 'rgba(244, 63, 94, 0.32)',
  },
  link: {
    labelAr: 'رابط محفوظ',
    labelEn: 'Saved Link',
    color: '#22d3ee',
    bg: 'rgba(34, 211, 238, 0.14)',
    border: 'rgba(34, 211, 238, 0.35)',
  },
  research: {
    labelAr: 'بحث / فيتشر',
    labelEn: 'Research / Feature',
    color: '#a78bfa',
    bg: 'rgba(139, 92, 246, 0.15)',
    border: 'rgba(139, 92, 246, 0.36)',
  },
  note: {
    labelAr: 'ملاحظة ومذاكرة',
    labelEn: 'Study Note',
    color: '#34d399',
    bg: 'rgba(16, 185, 129, 0.14)',
    border: 'rgba(16, 185, 129, 0.34)',
  },
  snippet: {
    labelAr: 'كود / Query',
    labelEn: 'Code Snippet',
    color: '#fbbf24',
    bg: 'rgba(245, 158, 11, 0.14)',
    border: 'rgba(245, 158, 11, 0.35)',
  },
};

export const STATUS_META: Record<
  ItemStatus,
  { labelAr: string; labelEn: string; color: string; bg: string }
> = {
  inbox: {
    labelAr: 'صندوق الوارد',
    labelEn: 'Inbox',
    color: '#94a3b8',
    bg: 'rgba(148, 163, 184, 0.15)',
  },
  learning: {
    labelAr: 'قيد المذاكرة',
    labelEn: 'Learning',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.16)',
  },
  reviewed: {
    labelAr: 'تمت المراجعة',
    labelEn: 'Reviewed',
    color: '#a78bfa',
    bg: 'rgba(167, 139, 250, 0.16)',
  },
  mastered: {
    labelAr: 'تم الإتقان',
    labelEn: 'Mastered',
    color: '#34d399',
    bg: 'rgba(52, 211, 153, 0.16)',
  },
  reference: {
    labelAr: 'مرجع دائم',
    labelEn: 'Reference',
    color: '#fbbf24',
    bg: 'rgba(251, 191, 36, 0.16)',
  },
};

export const PRIORITY_META: Record<
  Priority,
  { labelAr: string; labelEn: string; color: string }
> = {
  low: { labelAr: 'منخفضة', labelEn: 'Low', color: '#64748b' },
  medium: { labelAr: 'متوسطة', labelEn: 'Medium', color: '#38bdf8' },
  high: { labelAr: 'عالية', labelEn: 'High', color: '#fbbf24' },
  critical: { labelAr: 'حرجة جداً', labelEn: 'Critical', color: '#fb7185' },
};

export const NODE_STATUS_META: Record<
  NodeStatus,
  { labelAr: string; labelEn: string; color: string; bg: string }
> = {
  locked: {
    labelAr: 'مؤجل',
    labelEn: 'Locked',
    color: '#64748b',
    bg: 'rgba(100, 116, 139, 0.14)',
  },
  planned: {
    labelAr: 'مخطط له',
    labelEn: 'Planned',
    color: '#a78bfa',
    bg: 'rgba(167, 139, 250, 0.14)',
  },
  in_progress: {
    labelAr: 'شغال عليه',
    labelEn: 'In Progress',
    color: '#22d3ee',
    bg: 'rgba(34, 211, 238, 0.16)',
  },
  completed: {
    labelAr: 'مكتمل',
    labelEn: 'Completed',
    color: '#34d399',
    bg: 'rgba(52, 211, 153, 0.16)',
  },
};

export function t(lang: Language, ar: string, en: string): string {
  return lang === 'ar' ? ar : en;
}

export const NAV_ITEMS = [
  { id: 'dashboard', labelAr: 'لوحة القيادة', labelEn: 'Command Center', icon: 'LayoutDashboard' },
  { id: 'vault', labelAr: 'خزنة المعرفة', labelEn: 'Knowledge Vault', icon: 'Layers' },
  { id: 'youtube', labelAr: 'مركز اليوتيوب', labelEn: 'YouTube Hub', icon: 'Youtube' },
  { id: 'roadmaps', labelAr: 'خرائط الطريق', labelEn: 'Roadmaps', icon: 'GitBranch' },
  { id: 'graph', labelAr: 'شبكة المعرفة', labelEn: 'Knowledge Graph', icon: 'Network' },
  { id: 'snippets', labelAr: 'مختبر الأكواد', labelEn: 'Code Lab', icon: 'Terminal' },
  { id: 'settings', labelAr: 'الحساب والمزامنة', labelEn: 'Sync & Settings', icon: 'Settings2' },
] as const;
