import {
  BookOpen,
  Brain,
  Building2,
  Calculator,
  Check,
  CheckCheck,
  Circle,
  ClipboardList,
  Gavel,
  Landmark,
  Languages,
  ListChecks,
  Monitor,
  Newspaper,
  PenLine,
  RotateCcw,
  Scale,
  ScrollText,
  Shield,
  type LucideIcon,
} from 'lucide-react';
import type { Block, PlanItem, SessionKind, Subject, TopicStatus } from '../lib/types';

/** Accent for items without a subject; works inside color-mix() and SVG styles. */
export const ACCENT = 'rgb(var(--c-primary))';

export const KIND_NAME: Record<SessionKind, string> = {
  teoria: 'Teoria',
  questoes: 'Questões',
  revisao: 'Revisão',
  redacao: 'Redação',
  simulado: 'Simulado',
};

const KIND_ICON: Record<SessionKind, LucideIcon> = {
  teoria: BookOpen,
  questoes: ListChecks,
  revisao: RotateCcw,
  redacao: PenLine,
  simulado: ClipboardList,
};

const SUBJECT_ICON: Record<string, LucideIcon> = {
  proc_civil: Scale,
  proc_penal: Gavel,
  penal: Shield,
  constitucional: Landmark,
  administrativo: Building2,
  normas: ScrollText,
  portugues: Languages,
  rl: Brain,
  matematica: Calculator,
  informatica: Monitor,
  atualidades: Newspaper,
  redacao: PenLine,
};

export const subjectIcon = (id: string): LucideIcon => SUBJECT_ICON[id] ?? BookOpen;
export const iconFor = (item: PlanItem): LucideIcon =>
  (item.subjectId && SUBJECT_ICON[item.subjectId]) || KIND_ICON[item.kind];
export const colorFor = (subject?: Subject): string => subject?.color ?? ACCENT;
export const coverGradient = (color: string): string =>
  `linear-gradient(150deg, ${color} 0%, color-mix(in srgb, ${color} 30%, rgb(var(--c-surface-2))) 100%)`;
export const itemTitle = (item: PlanItem, subject?: Subject): string => subject?.name ?? item.label;
export const itemSubtitle = (item: PlanItem, subject?: Subject): string =>
  subject ? item.label : KIND_NAME[item.kind];

/** Topic status marks; the check marks echo the error notebook's review marks. */
export const TOPIC_STATUS: Record<TopicStatus, { label: string; icon: LucideIcon; className: string }> = {
  nao_iniciado: { label: 'Não iniciado', icon: Circle, className: 'text-muted' },
  estudado: { label: 'Estudado', icon: Check, className: 'text-primary' },
  revisado: { label: 'Revisado', icon: CheckCheck, className: 'text-success' },
};

export const BLOCK_NAME: Record<Block, string> = {
  I: 'Bloco I – Língua Portuguesa',
  II: 'Bloco II – Conhecimentos em Direito',
  III: 'Bloco III – Conhecimentos Gerais',
  essay: 'Redação',
};
