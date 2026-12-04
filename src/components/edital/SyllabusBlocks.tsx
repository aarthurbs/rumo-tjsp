import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BLOCK_NAME } from '../display';
import { SubjectAvatar } from '../SubjectAvatar';
import { EXAM_RULES } from '../../lib/exam';
import { formatCount } from '../../lib/format';
import { syllabusProgress } from '../../lib/syllabus';
import type { Block, BlockIIISplit, Subject, Topic } from '../../lib/types';

const { portugues, direito, gerais, essay } = EXAM_RULES;
const BLOCK_NOTE: Record<Block, string> = {
  I: `${portugues.questions} questões · mínimo de ${portugues.min} acertos`,
  II: `${direito.questions} questões · mínimo de ${direito.min} acertos`,
  III: `${gerais.questions} questões · classificatório`,
  essay: `0 a ${essay.max} pontos · mínimo de ${essay.min}`,
};
const BLOCKS: Block[] = ['I', 'II', 'III', 'essay'];
const percentText = (p: number | null): string => (p === null ? '—' : `${p}%`);

interface Props {
  subjects: Subject[];
  topics: Topic[];
  split: BlockIIISplit;
}

/** The syllabus checklist by exam block: progress per block and per subject; a subject opens its topics. */
export function SyllabusBlocks({ subjects, topics, split }: Props) {
  const questions = new Map<string, number>(Object.entries(split));
  return (
    <div className="space-y-3">
      {BLOCKS.map((block) => {
        const inBlock = subjects.filter((s) => s.block === block);
        const ids = new Set(inBlock.map((s) => s.id));
        const blockPercent = syllabusProgress(topics.filter((t) => ids.has(t.subjectId))).percent;
        return (
          <section key={block} aria-labelledby={`block-${block}`} className="rounded-card border border-border bg-surface px-4 pt-3">
            <div className="flex items-baseline justify-between gap-3">
              <h3 id={`block-${block}`} className="font-semibold">
                {BLOCK_NAME[block]}
              </h3>
              <span className="shrink-0 font-semibold tabular-nums">{percentText(blockPercent)}</span>
            </div>
            <p className="text-xs text-muted">{BLOCK_NOTE[block]}</p>
            <ul className="mt-1 divide-y divide-border">
              {inBlock.map((s) => {
                const p = syllabusProgress(topics.filter((t) => t.subjectId === s.id));
                const q = questions.get(s.id);
                const detail = [
                  p.total === 0 ? 'Nenhum tópico ainda' : formatCount(p.total, 'tópico', 'tópicos'),
                  q === undefined ? '' : `${formatCount(q, 'questão', 'questões')} na prova`,
                ]
                  .filter(Boolean)
                  .join(' · ');
                return (
                  <li key={s.id}>
                    <Link to={`/edital/${s.id}`} className="flex min-h-[64px] items-center gap-3 py-3">
                      <SubjectAvatar subject={s} size={40} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-medium leading-snug">{s.name}</span>
                          <span className="shrink-0 text-sm tabular-nums text-muted">{percentText(p.percent)}</span>
                        </div>
                        <p className="text-xs text-muted">{detail}</p>
                        {/* Decorative: the percent above is the readable value. */}
                        <div aria-hidden="true" className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
                          <div className="h-full rounded-full" style={{ width: `${p.percent ?? 0}%`, backgroundColor: s.color }} />
                        </div>
                      </div>
                      <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
