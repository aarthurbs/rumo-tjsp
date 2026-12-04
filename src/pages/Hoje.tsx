import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useNavigate } from 'react-router-dom';
import { SessionRing } from '../components/SessionRing';
import { CountdownCard } from '../components/home/CountdownCard';
import { DailyGoalCard } from '../components/home/DailyGoalCard';
import { MinimumModeCard } from '../components/home/MinimumModeCard';
import { RankingCard } from '../components/home/RankingCard';
import { startSession, toggleMinimumMode, useSessions, useSettings, useSubjects, useTemplates } from '../db/store';
import { daysBetween, toDay } from '../lib/dates';
import { itemDoneMinutes, nextPhase, phaseFor, planFor, plannedMinutes } from '../lib/plan';
import { streakFor } from '../lib/streak';
import type { PlanItem } from '../lib/types';

export function Hoje() {
  const settings = useSettings();
  const templates = useTemplates();
  const subjects = useSubjects();
  const sessions = useSessions();
  const navigate = useNavigate();
  if (!settings || !templates || !subjects || !sessions) return null;

  const now = new Date();
  const today = toDay(now);
  const plan = planFor(today, templates, settings.minimumModeDays);
  const todaySessions = sessions.filter((s) => s.date === today);
  const running = settings.activeSession?.item;
  const phase = phaseFor(today, templates);
  const next = nextPhase(today, templates);
  const daysToNext = next ? daysBetween(today, next.start) : 0;
  const phaseLabel =
    phase?.name ??
    (next ? `${next.name} começa ${daysToNext === 1 ? 'amanhã' : `em ${daysToNext} dias`}` : 'Plano concluído');

  const start = async (item: PlanItem) => {
    await startSession(item);
    navigate('/sessao');
  };

  return (
    <div className="space-y-4">
      <header>
        <p className="text-sm text-muted first-letter:uppercase">{format(now, "EEEE, d 'de' MMMM", { locale: ptBR })}</p>
        <h1 className="text-2xl font-bold">Hoje</h1>
      </header>

      {plan.length > 0 ? (
        <ul aria-label="Sessões de hoje" className="-mx-4 flex snap-x gap-1 overflow-x-auto px-3 pb-1">
          {plan.map((item, i) => (
            <li key={i} className="snap-start">
              <SessionRing
                item={item}
                subject={subjects.find((s) => s.id === item.subjectId)}
                doneMinutes={itemDoneMinutes(item, todaySessions)}
                running={running?.label === item.label && running.subjectId === item.subjectId}
                onStart={() => void start(item)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-card border border-border bg-surface p-4 text-sm text-muted">
          {phase ? 'Dia de descanso. Aproveite para recarregar.' : 'Nenhuma sessão planejada para hoje.'}
        </p>
      )}

      <CountdownCard days={daysBetween(today, settings.examDate)} examDate={settings.examDate} phaseLabel={phaseLabel} />
      <DailyGoalCard
        planned={plannedMinutes(plan)}
        done={todaySessions.reduce((sum, s) => sum + s.minutes, 0)}
        streak={streakFor(today, templates, settings.minimumModeDays, sessions)}
      />
      {planFor(today, templates, []).length > 0 && (
        <MinimumModeCard
          on={settings.minimumModeDays.includes(today)}
          suggested={settings.suggestedMinimumDays.includes(today)}
          onToggle={() => void toggleMinimumMode(today)}
        />
      )}
      <RankingCard count={settings.circunscricaoRedacoes} />
    </div>
  );
}
