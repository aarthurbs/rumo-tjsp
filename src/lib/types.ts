/** Calendar day in local time, format yyyy-MM-dd. String order equals date order. */
export type Day = string;
export type Block = 'I' | 'II' | 'III' | 'essay';
export type SessionKind = 'teoria' | 'questoes' | 'revisao' | 'redacao' | 'simulado';
export type TopicStatus = 'nao_iniciado' | 'estudado' | 'revisado';
/** ISO weekday: 1 = Monday … 7 = Sunday. */
export type IsoWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface Subject {
  id: string;
  name: string;
  block: Block;
  color: string;
}

export interface Topic {
  id?: number;
  subjectId: string;
  name: string;
  status: TopicStatus;
  order: number;
}

/** One planned block of the day. No subjectId = mixed session or error-notebook review. */
export interface PlanItem {
  kind: SessionKind;
  minutes: number;
  label: string;
  subjectId?: string;
}

/**
 * A study phase and its weekly template. Each weekday holds one or more variants;
 * the variant used is (calendar weeks since phase start) mod (number of variants).
 * An empty list means rest day.
 */
export interface PlanTemplate {
  id: string;
  name: string;
  start: Day;
  end: Day;
  week: Record<IsoWeekday, PlanItem[][]>;
}

export interface StudySession {
  id?: number;
  date: Day;
  subjectId?: string;
  kind: SessionKind;
  /** Label of the plan item (e.g. "Caderno de erros"); links sessions without a subject to their ring. */
  label?: string;
  minutes: number;
  questionsDone: number;
  questionsCorrect: number;
  notes?: string;
}

export interface LeitnerState {
  /** Index into LEITNER_INTERVALS. */
  box: number;
  nextReviewAt: Day;
  reviewCount: number;
  mastered: boolean;
}

export interface ErrorEntry extends LeitnerState {
  id?: number;
  subjectId: string;
  topic?: string;
  wrong: string;
  why: string;
  rule: string;
  source?: string;
  createdAt: Day;
  /** Day of the latest review; drives today's "x de y" progress in the feed. */
  lastReviewedAt?: Day;
}

export interface EssayScores {
  tema: number;
  estrutura: number;
  lingua: number;
  coesao: number;
}

export interface Essay {
  id?: number;
  date: Day;
  theme: string;
  lines: number;
  scores: EssayScores;
  notes?: string;
}

export interface MockScores {
  portugues: number;
  direito: number;
  gerais: number;
}

export interface MockExam extends MockScores {
  id?: number;
  date: Day;
  essayScore?: number;
  durationMinutes: number;
}

export interface BlockIIISplit {
  atualidades: number;
  matematica: number;
  informatica: number;
  rl: number;
}

/** The running study timer. Epoch-ms timestamps make it survive navigation and reloads. */
export interface ActiveSession {
  item: PlanItem;
  startedAt: number;
  /** Start of the current running stretch; null while paused. */
  runningSince: number | null;
  /** Time from earlier running stretches. */
  accumulatedMs: number;
}

export interface Settings {
  id: 'app';
  examDate: Day;
  blockIIISplit: BlockIIISplit;
  /** "Redações corrigidas na minha circunscrição" — filled in by the user. */
  circunscricaoRedacoes: number | null;
  theme: 'dark' | 'light';
  suggestedMinimumDays: Day[];
  /** Days on which the user turned on "Modo mínimo". */
  minimumModeDays: Day[];
  activeSession?: ActiveSession | null;
}
