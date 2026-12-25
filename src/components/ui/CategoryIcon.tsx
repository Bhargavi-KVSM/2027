import React from 'react';
import {
  Heart,
  Sparkles,
  BookOpen,
  Code2,
  Sun,
  Tag,
  Leaf,
  Briefcase,
  Coffee,
  Palette,
  Music,
  Star,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  Heart,
  Sparkles,
  BookOpen,
  Code2,
  Sun,
  Tag,
  Leaf,
  Briefcase,
  Coffee,
  Palette,
  Music,
  Star,
};

export function CategoryIcon({
  name,
  className = 'w-4 h-4',
  style,
}: {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const Comp = ICON_MAP[name] ?? Tag;
  return <Comp className={className} style={style} />;
}
