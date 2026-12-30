import {
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock,
  Code2,
  Coffee,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  HeartPulse,
  Laptop,
  Moon,
  Music,
  PenTool,
  Sparkles,
  Sun,
  Target,
  Utensils,
  type LucideIcon,
} from 'lucide-react';

export const HABIT_ICON_MAP: Record<string, LucideIcon> = {
  target: Target,
  'book-open': BookOpen,
  'code-2': Code2,
  dumbbell: Dumbbell,
  droplets: Droplets,
  brain: Brain,
  sun: Sun,
  moon: Moon,
  'heart-pulse': HeartPulse,
  laptop: Laptop,
  'pen-tool': PenTool,
  music: Music,
  coffee: Coffee,
  utensils: Utensils,
  footprints: Footprints,
  clock: Clock,
  flame: Flame,
  sparkles: Sparkles,
  award: Award,
  'check-circle-2': CheckCircle2,
};

interface HabitIconProps {
  name: string;
  className?: string;
}

export function HabitIcon({ name, className = 'h-5 w-5' }: HabitIconProps) {
  const Icon = HABIT_ICON_MAP[name] ?? Target;
  return <Icon className={className} aria-hidden="true" />;
}
