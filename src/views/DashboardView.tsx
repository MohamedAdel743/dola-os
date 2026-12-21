import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  Clock,
  Flame,
  GitBranch,
  Layers,
  Pin,
  Play,
  Plus,
  Sparkles,
  TrendingUp,
  Youtube,
} from 'lucide-react';
import { useDola } from '../store/useDolaStore';
import type { AppView, KnowledgeItem } from '../types';
import { getYouTubeThumbnail } from '../utils/helpers';
import { STATUS_META, TYPE_META, t } from '../utils/i18n';
import { SpotlightCard } from '../components/ui/SpotlightCard';

interface DashboardViewProps {
  onOpenItem: (item: KnowledgeItem) => void;
  onNavigate: (view: AppView) => void;
  onOpenCreate: () => void;
}

const WEEKLY_DATA = [
  { dayAr: 'السبت', dayEn: 'Sat', videos: 2, notes: 3, code: 2 },
  { dayAr: 'الأحد', dayEn: 'Sun', videos: 3, notes: 4, code: 3 },
  { dayAr: 'الإثنين', dayEn: 'Mon', videos: 1, notes: 5, code: 4 },
  { dayAr: 'الثلاثاء', dayEn: 'Tue', videos: 4, notes: 3, code: 2 },
  { dayAr: 'الأربعاء', dayEn: 'Wed', videos: 2, notes: 6, code: 5 },
  { dayAr: 'الخميس', dayEn: 'Thu', videos: 3, notes: 4, code: 4 },
  { dayAr: 'الجمعة', dayEn: 'Fri', videos: 5, notes: 5, code: 3 },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenItem,
  onNavigate,
  onOpenCreate,
}) => {
  const { state } = useDola();
  const lang = state.language;

  const stats = useMemo(() => {
    const total = state.items.length;
    const videos = state.items.filter((i) => i.type === 'video' || i.type === 'channel');
    const watchMinutes = videos.reduce((acc, v) => acc + (v.durationMinutes || 30), 0);
    const allNodes = state.roadmaps.flatMap((r) => r.nodes);
    const completedNodes = allNodes.filter((n) => n.status === 'completed').length;
    const roadmapPct = allNodes.length ? Math.round((completedNodes / allNodes.length) * 100) : 0;
    const avgProgress = total
      ? Math.round(state.items.reduce((acc, it) => acc + it.progress, 0) / total)
      : 0;
    return { total, videoCount: videos.length, watchHours: (watchMinutes / 60).toFixed(1), roadmapPct, avgProgress };
  }, [state.items, state.roadmaps]);

  const folderDistribution = useMemo(() => {
    return state.folders
      .map((f) => ({
        name: lang === 'ar' ? f.nameAr : f.nameEn,
        value: state.items.filter((i) => i.folderId === f.id).length,
        color: f.color,
      }))
      .filter((d) => d.value > 0);
  }, [state.folders, state.items, lang]);

  const skillRadarData = useMemo(
    () => [
      { skill: 'SQL', score: 92 },
      { skill: 'Python', score: 84 },
      { skill: 'Power BI', score: 88 },
      { skill: 'Stats', score: 65 },
      { skill: 'ETL / dbt', score: 62 },
      { skill: 'AI Agents', score: 74 },
    ],
    []
  );

  // Build 16x7 heatmap matrix from activityLog
  const heatmapCells = useMemo(() => {
    const cells: Array<{ date: string; count: number }> = [];
    const today = new Date();
    for (let i = 111; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      cells.push({ date: key, count: state.activityLog[key] || 0 });
    }
    return cells;
  }, [state.activityLog]);

  const pinnedItems = useMemo(() => state.items.filter((i) => i.pinned).slice(0, 4), [state.items]);
  const continueItems = useMemo(
    () => state.items.filter((i) => i.progress > 0 && i.progress < 100).slice(0, 4),
    [state.items]
  );

  const heatColor = (n: number) => {
    if (n <= 0) return 'rgba(148,163,184,0.08)';
    if (n === 1) return 'rgba(34,211,238,0.25)';
    if (n === 2) return 'rgba(34,211,238,0.45)';
    if (n === 3) return 'rgba(34,211,238,0.70)';
    return '#22d3ee';
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="glass relative overflow-hidden rounded-3xl p-6 sm:p-8"
      >
        <div
          className="pointer-events-none absolute -top-20 -end-16 h-64 w-64 rounded-full opacity-30 blur-[80px]"
          style={{ background: 'radial-gradient(circle, var(--accent-primary), transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 start-12 h-56 w-56 rounded-full opacity-25 blur-[90px]"
          style={{ background: 'radial-gradient(circle, var(--accent-secondary), transparent 70%)' }}
        />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t(lang, 'نظام التشغيل المعرفي الشخصي', 'Personal Knowledge Operating System')}</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white sm:text-4xl">
              {t(lang, `أهلاً بعودتك، ${state.profile.name} `, `Welcome back, ${state.profile.name} `)}
              <span className="text-gradient-accent">⚡</span>
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-300">
              {t(
                lang,
                'كل فيديوهاتك، أبحاثك، روابطك، ملاحظات المذاكرة، الأكواد وخرائط الطريق في مكان واحد منظم بأسلوب المبرمجين المحترفين.',
                'Every video you watch, link you save, research note, code snippet, and roadmap unified in one ultra-fast developer workspace.'
              )}
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <button onClick={onOpenCreate} className="accent-btn flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm">
                <Plus className="h-4 w-4 stroke-[2.6]" />
                {t(lang, 'احفظ رابط أو فيديو جديد', 'Save New Link / Video')}
              </button>
              <button
                onClick={() => onNavigate('roadmaps')}
                className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/6 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/12 sm:text-sm"
              >
                <GitBranch className="h-4 w-4 text-[var(--accent-primary)]" />
                {t(lang, 'استعراض الـ Roadmaps', 'Open Roadmaps')}
              </button>
            </div>
          </div>

          {/* Animated SVG Progress Ring */}
          <div className="flex items-center gap-5 self-start rounded-2xl border border-white/12 bg-black/35 p-4 lg:self-auto">
            <div className="relative flex h-24 w-24 items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
                <motion.circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="url(#ringGrad)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={264}
                  initial={{ strokeDashoffset: 264 }}
                  animate={{ strokeDashoffset: 264 - (264 * stats.avgProgress) / 100 }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                />
                <defs>
                  <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22d3ee" />
                    <stop offset="100%" stopColor="#a78bfa" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute text-center">
                <span className="font-mono text-xl font-black text-white">{stats.avgProgress}%</span>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-white">{t(lang, 'معدل الإتقان العام', 'Mastery Index')}</p>
              <p className="text-[11px] text-slate-400">
                {t(lang, `${state.profile.streakDays} يوم التزام متواصل`, `${state.profile.streakDays}-day active streak`)}
              </p>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                <TrendingUp className="h-3 w-3" /> +12.4% this wk
              </span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          {
            label: t(lang, 'إجمالي عناصر الخزنة', 'Total Vault Items'),
            value: stats.total,
            sub: t(lang, `عبر ${state.folders.length} فولدرات`, `Across ${state.folders.length} folders`),
            icon: Layers,
            color: '#22d3ee',
            view: 'vault' as AppView,
          },
          {
            label: t(lang, 'فيديوهات وقنوات يوتيوب', 'YouTube Tracked'),
            value: `${stats.watchHours}h`,
            sub: t(lang, `${stats.videoCount} فيديو / قناة محفوظة`, `${stats.videoCount} videos & channels`),
            icon: Youtube,
            color: '#fb7185',
            view: 'youtube' as AppView,
          },
          {
            label: t(lang, 'تقدم خرائط الطريق', 'Roadmaps Progress'),
            value: `${stats.roadmapPct}%`,
            sub: t(lang, `${state.roadmaps.length} مسارات نشطة`, `${state.roadmaps.length} active tracks`),
            icon: GitBranch,
            color: '#a78bfa',
            view: 'roadmaps' as AppView,
          },
          {
            label: t(lang, 'سلسلة المذاكرة', 'Learning Streak'),
            value: `${state.profile.streakDays}d`,
            sub: `${state.profile.xp.toLocaleString()} XP`,
            icon: Flame,
            color: '#fbbf24',
            view: 'graph' as AppView,
          },
        ].map((kpi, idx) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 * idx, duration: 0.4 }}
          >
            <SpotlightCard
              onClick={() => onNavigate(kpi.view)}
              spotlightColor={`${kpi.color}30`}
              className="p-4 sm:p-5"
            >
              <div className="flex items-start justify-between">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${kpi.color}1F`, color: kpi.color }}
                >
                  <kpi.icon className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-600" />
              </div>
              <p className="mt-4 font-mono text-2xl font-black text-white sm:text-3xl">{kpi.value}</p>
              <p className="mt-1 text-xs font-semibold text-slate-300">{kpi.label}</p>
              <p className="mt-0.5 text-[11px] text-slate-500">{kpi.sub}</p>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Weekly Activity Area Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-5 xl:col-span-5"
        >
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">
                {t(lang, 'نشاط التعلم الأسبوعي', 'Weekly Learning Activity')}
              </h3>
              <p className="text-xs text-slate-400">
                {t(lang, 'مقارنة الفيديوهات، الملاحظات والأكواد', 'Videos, notes & code snippets logged')}
              </p>
            </div>
            <span className="rounded-lg bg-cyan-500/15 px-2.5 py-1 font-mono text-[10px] font-bold text-cyan-300">
              LIVE
            </span>
          </div>
          <div className="h-56 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_DATA}>
                <defs>
                  <linearGradient id="gCyan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gViolet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey={lang === 'ar' ? 'dayAr' : 'dayEn'} stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} width={24} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b1120',
                    border: '1px solid rgba(148,163,184,0.2)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="notes" name={t(lang, 'ملاحظات', 'Notes')} stroke="#22d3ee" strokeWidth={2.5} fill="url(#gCyan)" />
                <Area type="monotone" dataKey="code" name={t(lang, 'أكواد', 'Code')} stroke="#a78bfa" strokeWidth={2} fill="url(#gViolet)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Knowledge Distribution Donut */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="glass rounded-2xl p-5 xl:col-span-3"
        >
          <h3 className="text-sm font-bold text-white">
            {t(lang, 'توزيع المعرفة بالفولدرات', 'Domain Split')}
          </h3>
          <p className="mb-3 text-xs text-slate-400">
            {t(lang, 'حجم كل مجال داخل خزنتك', 'Items per folder')}
          </p>
          <div className="h-44 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={folderDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={4}
                  stroke="none"
                >
                  {folderDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b1120',
                    border: '1px solid rgba(148,163,184,0.2)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {folderDistribution.slice(0, 6).map((d) => (
              <div key={d.name} className="flex items-center gap-1.5 text-[10px] text-slate-300">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="truncate">{d.name}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Skill Radar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-2xl p-5 xl:col-span-4"
        >
          <h3 className="text-sm font-bold text-white">
            {t(lang, 'رادار مهارات Data Analyst', 'Skill Matrix Radar')}
          </h3>
          <p className="mb-2 text-xs text-slate-400">
            {t(lang, 'مستوى تمكنك الحالي مقارنة بالهدف', 'Current mastery profile')}
          </p>
          <div className="h-56 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={skillRadarData}>
                <PolarGrid stroke="rgba(148,163,184,0.18)" />
                <PolarAngleAxis dataKey="skill" stroke="#94a3b8" fontSize={11} />
                <Radar
                  dataKey="score"
                  stroke="#34d399"
                  strokeWidth={2}
                  fill="#34d399"
                  fillOpacity={0.28}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* GitHub-style Learning Heatmap */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.32 }}
        className="glass rounded-2xl p-5"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">
              {t(lang, 'خريطة الالتزام والمذاكرة (آخر 16 أسبوع)', 'Knowledge Activity Heatmap (16 Weeks)')}
            </h3>
            <p className="text-xs text-slate-400">
              {t(lang, 'تُحدث تلقائياً مع كل فيديو، ملاحظة، كود أو تحديث Roadmap', 'Auto-updated with every save, note & milestone')}
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
            <span>{t(lang, 'أقل', 'Less')}</span>
            {[0, 1, 2, 3, 4].map((lv) => (
              <span key={lv} className="h-3 w-3 rounded-[3px]" style={{ backgroundColor: heatColor(lv) }} />
            ))}
            <span>{t(lang, 'أكثر', 'More')}</span>
          </div>
        </div>
        <div className="overflow-x-auto pb-1">
          <div className="grid min-w-[540px] grid-flow-col grid-rows-7 gap-1.5">
            {heatmapCells.map((cell) => (
              <div
                key={cell.date}
                title={`${cell.date}: ${cell.count} actions`}
                className="h-3.5 w-3.5 rounded-[4px] transition-transform hover:scale-125"
                style={{ backgroundColor: heatColor(cell.count) }}
              />
            ))}
          </div>
        </div>
      </motion.section>

      {/* Pinned & Continue Shelves */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Pinned Research & Snippets */}
        <section className="glass rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white">
              <Pin className="h-4 w-4 text-cyan-400" />
              {t(lang, 'العناصر المثبتة والمهمة', 'Pinned Highlights')}
            </h3>
            <button
              onClick={() => onNavigate('vault')}
              className="text-xs font-semibold text-cyan-300 hover:underline"
            >
              {t(lang, 'عرض الكل', 'View all')}
            </button>
          </div>
          <div className="space-y-2.5">
            {pinnedItems.map((it) => (
              <button
                key={it.id}
                onClick={() => onOpenItem(it)}
                className="group flex w-full items-center gap-3 rounded-xl border border-white/8 bg-white/[0.03] p-3 text-start transition-all hover:border-white/20 hover:bg-white/[0.07]"
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: TYPE_META[it.type].color }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-100 group-hover:text-white">
                    {it.title}
                  </p>
                  <p className="truncate text-[11px] text-slate-400">{it.summary}</p>
                </div>
                <span
                  className="shrink-0 rounded-lg px-2 py-0.5 font-mono text-[10px] font-bold"
                  style={{
                    color: STATUS_META[it.status].color,
                    backgroundColor: STATUS_META[it.status].bg,
                  }}
                >
                  {it.progress}%
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Continue Studying / Watching */}
        <section className="glass rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white">
              <Clock className="h-4 w-4 text-rose-400" />
              {t(lang, 'أكمل المشاهدة والمذاكرة', 'Continue Studying')}
            </h3>
            <button
              onClick={() => onNavigate('youtube')}
              className="text-xs font-semibold text-rose-300 hover:underline"
            >
              {t(lang, 'اليوتيوب', 'YouTube')}
            </button>
          </div>
          <div className="space-y-2.5">
            {continueItems.map((it) => (
              <button
                key={it.id}
                onClick={() => onOpenItem(it)}
                className="group flex w-full items-center gap-3 rounded-xl border border-white/8 bg-white/[0.03] p-2.5 text-start transition-all hover:border-white/20 hover:bg-white/[0.07]"
              >
                {it.youtubeId ? (
                  <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg">
                    <img
                      src={getYouTubeThumbnail(it.youtubeId)}
                      alt={it.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                      <Play className="h-4 w-4 fill-white text-white" />
                    </div>
                  </div>
                ) : (
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold"
                    style={{
                      backgroundColor: TYPE_META[it.type].bg,
                      color: TYPE_META[it.type].color,
                    }}
                  >
                    {it.progress}%
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-100">{it.title}</p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${it.progress}%`,
                        backgroundColor: TYPE_META[it.type].color,
                      }}
                    />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
