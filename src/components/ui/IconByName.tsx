import React from 'react';
import {
  BarChart3,
  BookOpen,
  Code2,
  Compass,
  Database,
  Folder,
  GitBranch,
  Layers,
  LayoutDashboard,
  Link2,
  Network,
  Play,
  Rocket,
  Settings2,
  Sparkles,
  Terminal,
  TrendingUp,
  Tv,
  Youtube,
  FileCode2,
  Lightbulb,
} from 'lucide-react';

const ICONS: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  BarChart3,
  BookOpen,
  Code2,
  Compass,
  Database,
  Folder,
  GitBranch,
  Layers,
  LayoutDashboard,
  Link2,
  Network,
  Play,
  Rocket,
  Settings2,
  Sparkles,
  Terminal,
  TrendingUp,
  Tv,
  Youtube,
  FileCode2,
  Lightbulb,
};

export const IconByName: React.FC<{
  name: string;
  className?: string;
  style?: React.CSSProperties;
}> = ({ name, className, style }) => {
  const Icon = ICONS[name] || Folder;
  return <Icon className={className} style={style} />;
};
