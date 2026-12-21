import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  GitBranch,
  Link2,
  Lock,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useDola } from '../store/useDolaStore';
import type { KnowledgeItem, NodeStatus, RoadmapNode } from '../types';
import { NODE_STATUS_META, t } from '../utils/i18n';
import { cn } from '../utils/helpers';

interface RoadmapsViewProps {
  onOpenItem: (item: KnowledgeItem) => void;
}

export const RoadmapsView: React.FC<RoadmapsViewProps> = ({ onOpenItem }) => {
  const {
    state,
    addRoadmap,
    deleteRoadmap,
    addRoadmapNode,
    deleteRoadmapNode,
    cycleNodeStatus,
    notify,
  } = useDola();
  const lang = state.language;

  const [selectedId, setSelectedId] = useState(state.roadmaps[0]?.id || '');
  const [activeNode, setActiveNode] = useState<RoadmapNode | null>(null);
  const [showNewRoadmap, setShowNewRoadmap] = useState(false);
  const [showNewNode, setShowNewNode] = useState(false);

  const [rmTitle, setRmTitle] = useState('');
  const [rmDesc, setRmDesc] = useState('');
  const [nodeTitle, setNodeTitle] = useState('');
  const [nodeDesc, setNodeDesc] = useState('');
  const [nodePhase, setNodePhase] = useState('0');
  const [nodeHours, setNodeHours] = useState('15');
  const [nodeColor, setNodeColor] = useState('#22d3ee');

  const roadmap =
    state.roadmaps.find((r) => r.id === selectedId) || state.roadmaps[0] || null;

  const phases = useMemo(() => {
    if (!roadmap) return [];
    const grouped = new Map<number, RoadmapNode[]>();
    roadmap.nodes.forEach((n) => {
      const list = grouped.get(n.phase) || [];
      list.push(n);
      grouped.set(n.phase, list);
    });
    return [...grouped.entries()].sort((a, b) => a[0] - b[0]);
  }, [roadmap]);

  const metrics = useMemo(() => {
    if (!roadmap) return { pct: 0, done: 0, total: 0, hoursLeft: 0 };
    const total = roadmap.nodes.length;
    const done = roadmap.nodes.filter((n) => n.status === 'completed').length;
    const hoursLeft = roadmap.nodes
      .filter((n) => n.status !== 'completed')
      .reduce((acc, n) => acc + n.estimatedHours, 0);
    return {
      pct: total ? Math.round((done / total) * 100) : 0,
      done,
      total,
      hoursLeft,
    };
  }, [roadmap]);

  const handleCreateRoadmap = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rmTitle.trim()) return;
    const created = addRoadmap({
      titleAr: rmTitle.trim(),
      titleEn: rmTitle.trim(),
      description: rmDesc.trim() || 'خريطة طريق مخصصة',
      icon: 'GitBranch',
      color: '#22d3ee',
      nodes: [
        {
          id: `n_${Date.now()}`,
          titleAr: 'المرحلة الأولى: التأسيس',
          titleEn: 'Phase 1: Foundations',
          description: 'ابدأ بإضافة الموارد والخطوات العملية لهذه المرحلة.',
          status: 'in_progress',
          category: 'Start',
          phase: 0,
          order: 0,
          estimatedHours: 12,
          color: '#22d3ee',
        },
      ],
    });
    setSelectedId(created.id);
    setRmTitle('');
    setRmDesc('');
    setShowNewRoadmap(false);
    notify(t(lang, 'تم إنشاء خريطة الطريق!', 'Roadmap created!'));
  };

  const handleAddNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roadmap || !nodeTitle.trim()) return;
    addRoadmapNode(roadmap.id, {
      titleAr: nodeTitle.trim(),
      titleEn: nodeTitle.trim(),
      description: nodeDesc.trim() || 'هدف تعليمي جديد',
      status: 'planned',
      category: 'Skill',
      phase: Number(nodePhase) || 0,
      order: roadmap.nodes.length,
      estimatedHours: Number(nodeHours) || 10,
      color: nodeColor,
    });
    setNodeTitle('');
    setNodeDesc('');
    setShowNewNode(false);
    notify(t(lang, 'تمت إضافة المرحلة للـ Roadmap!', 'Milestone added!'));
  };

  const linkedItems = (nodeId: string) =>
    state.items.filter((it) => it.roadmapNodeId === nodeId);

  const statusIcon = (status: NodeStatus) => {
    if (status === 'completed') return <CheckCircle2 className="h-4 w-4 text-emerald-400" />;
    if (status === 'in_progress') return <Sparkles className="h-4 w-4 text-cyan-400" />;
    if (status === 'locked') return <Lock className="h-4 w-4 text-slate-500" />;
    return <Clock className="h-4 w-4 text-violet-400" />;
  };

  return (
    <div className="space-y-5 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-black text-white">
            <GitBranch className="h-6 w-6 text-[var(--accent-primary)]" />
            {t(lang, 'خرائط الطريق التفاعلية', 'Interactive Roadmaps')}
          </h1>
          <p className="text-xs text-slate-400">
            {t(
              lang,
              'اضغط على أي مرحلة لتغيير حالتها أو عرض الفيديوهات والملاحظات المرتبطة بها',
              'Click any milestone to inspect linked videos/notes or cycle status'
            )}
          </p>
        </div>
        <div className="flex gap-2">
          {roadmap && (
            <button
              onClick={() => setShowNewNode(true)}
              className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/15"
            >
              <Plus className="h-4 w-4 text-cyan-300" />
              {t(lang, 'إضافة مرحلة', 'Add Node')}
            </button>
          )}
          <button
            onClick={() => setShowNewRoadmap(true)}
            className="accent-btn flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
          >
            <Plus className="h-4 w-4" />
            {t(lang, 'خريطة جديدة', 'New Roadmap')}
          </button>
        </div>
      </div>

      {/* Roadmap Tabs */}
      <div className="flex flex-wrap gap-2">
        {state.roadmaps.map((rm) => {
          const active = roadmap?.id === rm.id;
          return (
            <button
              key={rm.id}
              onClick={() => {
                setSelectedId(rm.id);
                setActiveNode(null);
              }}
              className={cn(
                'rounded-xl border px-4 py-2 text-xs font-bold transition-all',
                active
                  ? 'border-cyan-400/50 bg-cyan-500/15 text-white shadow-[0_0_20px_-6px_var(--accent-glow-strong)]'
                  : 'border-white/10 bg-white/[0.04] text-slate-400 hover:bg-white/10 hover:text-white'
              )}
            >
              {lang === 'ar' ? rm.titleAr : rm.titleEn}
            </button>
          );
        })}
      </div>

      {roadmap && (
        <>
          {/* Progress Summary Card */}
          <div className="glass flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <h2 className="text-lg font-extrabold text-white">
                {lang === 'ar' ? roadmap.titleAr : roadmap.titleEn}
              </h2>
              <p className="max-w-2xl text-xs leading-relaxed text-slate-400">{roadmap.description}</p>
            </div>
            <div className="flex items-center gap-5">
              <div className="text-center">
                <p className="font-mono text-2xl font-black text-cyan-300">{metrics.pct}%</p>
                <p className="text-[10px] text-slate-400">
                  {metrics.done}/{metrics.total} {t(lang, 'مكتمل', 'Done')}
                </p>
              </div>
              <div className="h-10 w-px bg-white/10" />
              <div className="text-center">
                <p className="font-mono text-2xl font-black text-violet-300">{metrics.hoursLeft}h</p>
                <p className="text-[10px] text-slate-400">{t(lang, 'متبقي', 'Remaining')}</p>
              </div>
              {state.roadmaps.length > 1 && (
                <button
                  onClick={() => {
                    deleteRoadmap(roadmap.id);
                    notify(t(lang, 'تم حذف الخريطة', 'Roadmap deleted'), 'info');
                  }}
                  className="rounded-xl p-2 text-slate-500 hover:bg-rose-500/15 hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Visual Roadmap Pipeline Canvas */}
          <div className="glass relative overflow-x-auto rounded-3xl p-6 sm:p-8">
            <div className="relative flex min-w-[780px] flex-col items-stretch gap-8">
              {phases.map(([phaseNum, nodes], pIdx) => (
                <div key={phaseNum} className="relative">
                  {/* Connector line to next phase */}
                  {pIdx < phases.length - 1 && (
                    <div className="pointer-events-none absolute -bottom-8 start-1/2 h-8 w-0.5 -translate-x-1/2">
                      <svg className="h-full w-4 -translate-x-1/2 overflow-visible">
                        <line
                          x1="8"
                          y1="0"
                          x2="8"
                          y2="32"
                          stroke="var(--accent-primary)"
                          strokeWidth="2.5"
                          strokeDasharray="6 6"
                          className="animate-flow-line opacity-70"
                        />
                      </svg>
                    </div>
                  )}

                  <div className="mb-3 flex items-center gap-2">
                    <span className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                      PHASE {phaseNum + 1}
                    </span>
                    <div className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {nodes.map((node) => {
                      const sMeta = NODE_STATUS_META[node.status];
                      const items = linkedItems(node.id);
                      const isSelected = activeNode?.id === node.id;
                      return (
                        <motion.div
                          key={node.id}
                          whileHover={{ y: -3 }}
                          onClick={() => setActiveNode(node)}
                          className={cn(
                            'group relative cursor-pointer overflow-hidden rounded-2xl border p-4 transition-all',
                            isSelected
                              ? 'border-cyan-400 bg-cyan-500/10 shadow-[0_0_28px_-6px_var(--accent-glow-strong)]'
                              : 'border-white/12 bg-slate-950/75 hover:border-white/30'
                          )}
                        >
                          <div
                            className="absolute inset-y-0 start-0 w-1"
                            style={{ backgroundColor: sMeta.color }}
                          />
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2">
                              {statusIcon(node.status)}
                              <h3 className="text-sm font-bold text-white">
                                {lang === 'ar' ? node.titleAr : node.titleEn}
                              </h3>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                cycleNodeStatus(roadmap.id, node.id);
                              }}
                              title={t(lang, 'اضغط لتغيير الحالة', 'Click to cycle status')}
                              className="shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold transition-transform hover:scale-105"
                              style={{ backgroundColor: sMeta.bg, color: sMeta.color }}
                            >
                              {lang === 'ar' ? sMeta.labelAr : sMeta.labelEn}
                            </button>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-slate-400">
                            {node.description}
                          </p>
                          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                            <span className="font-mono">{node.estimatedHours}h est.</span>
                            <span className="flex items-center gap-1 text-cyan-300">
                              <Link2 className="h-3.5 w-3.5" />
                              {items.length} {t(lang, 'موارد مرتبطة', 'linked')}
                            </span>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Node Details Drawer */}
          <AnimatePresence>
            {activeNode && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="glass-strong rounded-2xl p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-extrabold text-white">
                      {lang === 'ar' ? activeNode.titleAr : activeNode.titleEn}
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">{activeNode.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        deleteRoadmapNode(roadmap.id, activeNode.id);
                        setActiveNode(null);
                      }}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setActiveNode(null)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="mb-2 text-[11px] font-bold uppercase text-slate-400">
                    {t(lang, 'الفيديوهات والملاحظات المرتبطة بهذه المرحلة', 'Linked Vault Resources')}
                  </p>
                  {linkedItems(activeNode.id).length === 0 ? (
                    <p className="text-xs text-slate-500">
                      {t(lang, 'لا توجد موارد مرتبطة بعد. اربط أي عنصر عند إضافته.', 'No linked resources yet.')}
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {linkedItems(activeNode.id).map((it) => (
                        <button
                          key={it.id}
                          onClick={() => onOpenItem(it)}
                          className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] p-3 text-start transition-colors hover:border-cyan-400/40 hover:bg-white/[0.08]"
                        >
                          <span className="truncate text-xs font-semibold text-white">{it.title}</span>
                          <span className="ms-2 shrink-0 font-mono text-[10px] text-cyan-300">
                            {it.progress}%
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {/* Create Roadmap Modal */}
      {showNewRoadmap && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form onSubmit={handleCreateRoadmap} className="glass-strong w-full max-w-md space-y-4 rounded-2xl p-5">
            <h3 className="text-base font-bold text-white">{t(lang, 'إنشاء خريطة طريق جديدة', 'Create New Roadmap')}</h3>
            <input
              required
              autoFocus
              value={rmTitle}
              onChange={(e) => setRmTitle(e.target.value)}
              placeholder={t(lang, 'مثال: مسار Data Engineering 2027', 'e.g., Data Engineering 2027')}
              className="w-full rounded-xl border border-white/12 bg-black/40 px-3 py-2.5 text-sm text-white outline-none focus:border-[var(--accent-primary)]"
            />
            <textarea
              rows={3}
              value={rmDesc}
              onChange={(e) => setRmDesc(e.target.value)}
              placeholder={t(lang, 'وصف مختصر للهدف...', 'Brief goal description...')}
              className="w-full rounded-xl border border-white/12 bg-black/40 px-3 py-2 text-xs text-white outline-none"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowNewRoadmap(false)} className="rounded-xl bg-white/10 px-4 py-2 text-xs text-slate-300">
                {t(lang, 'إلغاء', 'Cancel')}
              </button>
              <button type="submit" className="accent-btn rounded-xl px-4 py-2 text-xs">
                {t(lang, 'إنشاء', 'Create')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Node Modal */}
      {showNewNode && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form onSubmit={handleAddNode} className="glass-strong w-full max-w-md space-y-3 rounded-2xl p-5">
            <h3 className="text-base font-bold text-white">{t(lang, 'إضافة مرحلة / مهارة', 'Add Milestone Node')}</h3>
            <input
              required
              autoFocus
              value={nodeTitle}
              onChange={(e) => setNodeTitle(e.target.value)}
              placeholder={t(lang, 'عنوان المهارة...', 'Milestone title...')}
              className="w-full rounded-xl border border-white/12 bg-black/40 px-3 py-2.5 text-sm text-white outline-none"
            />
            <textarea
              rows={2}
              value={nodeDesc}
              onChange={(e) => setNodeDesc(e.target.value)}
              placeholder={t(lang, 'التفاصيل...', 'Description...')}
              className="w-full rounded-xl border border-white/12 bg-black/40 px-3 py-2 text-xs text-white outline-none"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min={0}
                value={nodePhase}
                onChange={(e) => setNodePhase(e.target.value)}
                placeholder="Phase"
                className="rounded-xl border border-white/12 bg-black/40 px-3 py-2 text-xs text-white outline-none"
              />
              <input
                type="number"
                min={1}
                value={nodeHours}
                onChange={(e) => setNodeHours(e.target.value)}
                placeholder="Hours"
                className="rounded-xl border border-white/12 bg-black/40 px-3 py-2 text-xs text-white outline-none"
              />
              <input
                type="color"
                value={nodeColor}
                onChange={(e) => setNodeColor(e.target.value)}
                className="h-9 w-full rounded-xl border border-white/12 bg-black/40 p-1"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowNewNode(false)} className="rounded-xl bg-white/10 px-4 py-2 text-xs text-slate-300">
                {t(lang, 'إلغاء', 'Cancel')}
              </button>
              <button type="submit" className="accent-btn rounded-xl px-4 py-2 text-xs">
                {t(lang, 'إضافة', 'Add')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
