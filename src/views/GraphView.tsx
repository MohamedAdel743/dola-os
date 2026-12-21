import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Network, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { useDola } from '../store/useDolaStore';
import type { KnowledgeItem } from '../types';
import { TYPE_META, t } from '../utils/i18n';

interface GraphViewProps {
  onOpenItem: (item: KnowledgeItem) => void;
}

interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  r: number;
  color: string;
  kind: 'hub' | 'folder' | 'item';
  item?: KnowledgeItem;
}

interface GraphEdge {
  from: string;
  to: string;
  color: string;
}

export const GraphView: React.FC<GraphViewProps> = ({ onOpenItem }) => {
  const { state } = useDola();
  const lang = state.language;
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const { nodes, edges } = useMemo(() => {
    const cx = 500;
    const cy = 320;
    const gNodes: GraphNode[] = [
      {
        id: 'hub',
        label: 'DOLA OS',
        x: cx,
        y: cy,
        r: 34,
        color: '#22d3ee',
        kind: 'hub',
      },
    ];
    const gEdges: GraphEdge[] = [];

    const fCount = Math.max(1, state.folders.length);
    state.folders.forEach((folder, fIdx) => {
      const angle = (fIdx / fCount) * Math.PI * 2 - Math.PI / 2;
      const fx = cx + Math.cos(angle) * 145;
      const fy = cy + Math.sin(angle) * 125;
      gNodes.push({
        id: folder.id,
        label: lang === 'ar' ? folder.nameAr : folder.nameEn,
        x: fx,
        y: fy,
        r: 20,
        color: folder.color,
        kind: 'folder',
      });
      gEdges.push({ from: 'hub', to: folder.id, color: folder.color });

      const fItems = state.items.filter((i) => i.folderId === folder.id);
      fItems.forEach((item, iIdx) => {
        const spread = 0.42;
        const iAngle = angle + (iIdx - (fItems.length - 1) / 2) * spread;
        const dist = 250 + (iIdx % 2) * 32;
        const ix = cx + Math.cos(iAngle) * dist;
        const iy = cy + Math.sin(iAngle) * dist * 0.85;
        gNodes.push({
          id: item.id,
          label: item.title.length > 26 ? `${item.title.slice(0, 26)}…` : item.title,
          x: ix,
          y: iy,
          r: 11 + Math.round(item.progress / 35),
          color: TYPE_META[item.type].color,
          kind: 'item',
          item,
        });
        gEdges.push({ from: folder.id, to: item.id, color: TYPE_META[item.type].color });
      });
    });

    // Connect items sharing rare tags
    for (let a = 0; a < state.items.length; a++) {
      for (let b = a + 1; b < state.items.length; b++) {
        const shared = state.items[a].tags.find((tg) => state.items[b].tags.includes(tg));
        if (shared && a < 10 && b < 10) {
          gEdges.push({
            from: state.items[a].id,
            to: state.items[b].id,
            color: 'rgba(148,163,184,0.28)',
          });
        }
      }
    }

    return { nodes: gNodes, edges: gEdges };
  }, [state.folders, state.items, lang]);

  const connectedSet = useMemo(() => {
    if (!hoveredId) return null;
    const set = new Set<string>([hoveredId]);
    edges.forEach((e) => {
      if (e.from === hoveredId) set.add(e.to);
      if (e.to === hoveredId) set.add(e.from);
    });
    return set;
  }, [hoveredId, edges]);

  const nodeMap = useMemo(() => {
    const m = new Map<string, GraphNode>();
    nodes.forEach((n) => m.set(n.id, n));
    return m;
  }, [nodes]);

  return (
    <div className="space-y-4 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-black text-white">
            <Network className="h-6 w-6 text-[var(--accent-primary)]" />
            {t(lang, 'شبكة المعرفة التفاعلية', 'Knowledge Constellation Graph')}
          </h1>
          <p className="text-xs text-slate-400">
            {t(
              lang,
              'مرّر فوق أي عقدة لاكتشاف الروابط، واضغط على أي عنصر لفتحه مباشرة',
              'Hover any node to reveal connections; click any item node to open it'
            )}
          </p>
        </div>
        <div className="glass flex items-center gap-1 rounded-xl p-1">
          <button onClick={() => setZoom((z) => Math.max(0.65, z - 0.15))} className="rounded-lg p-2 text-slate-300 hover:bg-white/10">
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="px-2 font-mono text-xs text-slate-300">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom((z) => Math.min(1.6, z + 0.15))} className="rounded-lg p-2 text-slate-300 hover:bg-white/10">
            <ZoomIn className="h-4 w-4" />
          </button>
          <button onClick={() => setZoom(1)} className="rounded-lg p-2 text-slate-300 hover:bg-white/10">
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="glass relative h-[580px] w-full overflow-hidden rounded-3xl">
        {/* Legend */}
        <div className="pointer-events-none absolute top-4 start-4 z-10 flex flex-wrap gap-2">
          {(Object.keys(TYPE_META) as Array<keyof typeof TYPE_META>).map((k) => (
            <span key={k} className="glass flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold text-slate-200">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: TYPE_META[k].color }} />
              {lang === 'ar' ? TYPE_META[k].labelAr : TYPE_META[k].labelEn}
            </span>
          ))}
        </div>

        <svg viewBox="0 0 1000 640" className="h-full w-full">
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <g transform={`translate(500 320) scale(${zoom}) translate(-500 -320)`}>
            {/* Edges */}
            {edges.map((e, idx) => {
              const a = nodeMap.get(e.from);
              const b = nodeMap.get(e.to);
              if (!a || !b) return null;
              const active = !connectedSet || (connectedSet.has(e.from) && connectedSet.has(e.to));
              return (
                <line
                  key={`${e.from}-${e.to}-${idx}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={e.color}
                  strokeWidth={hoveredId && active ? 2 : 1.1}
                  strokeOpacity={active ? 0.55 : 0.08}
                  style={{ transition: 'stroke-opacity 0.25s ease' }}
                />
              );
            })}

            {/* Nodes */}
            {nodes.map((node) => {
              const dimmed = connectedSet && !connectedSet.has(node.id);
              const isHover = hoveredId === node.id;
              return (
                <motion.g
                  key={node.id}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: dimmed ? 0.22 : 1 }}
                  transition={{ duration: 0.35 }}
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => node.item && onOpenItem(node.item)}
                  className={node.item ? 'cursor-pointer' : ''}
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isHover ? node.r + 5 : node.r}
                    fill={node.kind === 'hub' ? '#0b1120' : `${node.color}28`}
                    stroke={node.color}
                    strokeWidth={node.kind === 'hub' ? 3 : isHover ? 2.5 : 1.6}
                    filter={isHover || node.kind === 'hub' ? 'url(#glow)' : undefined}
                  />
                  {node.kind === 'hub' && (
                    <text
                      x={node.x}
                      y={node.y + 4}
                      textAnchor="middle"
                      fill="#e2e8f0"
                      fontSize="11"
                      fontWeight="800"
                      fontFamily="JetBrains Mono"
                    >
                      DOLA
                    </text>
                  )}
                  {node.kind !== 'hub' && (
                    <text
                      x={node.x}
                      y={node.y + node.r + 14}
                      textAnchor="middle"
                      fill={isHover ? '#ffffff' : '#cbd5e1'}
                      fontSize={node.kind === 'folder' ? '11' : '9.5'}
                      fontWeight={node.kind === 'folder' ? '700' : '500'}
                    >
                      {node.label}
                    </text>
                  )}
                </motion.g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
};
