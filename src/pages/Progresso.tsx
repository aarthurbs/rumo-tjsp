import { format } from 'date-fns';
import { useState } from 'react';
import { ACCENT } from '../components/display';
import { AccuracyChart } from '../components/progress/AccuracyChart';
import { EssayList } from '../components/progress/EssayList';
import { MockList } from '../components/progress/MockList';
import { SubjectWeekList } from '../components/progress/SubjectWeekList';
import { WeekSummaryCard } from '../components/progress/WeekSummaryCard';
import { useEssays, useMockExams, useSessions, useSettings, useSubjects, useTemplates } from '../db/store';
import { addDaysTo, parseDay, toDay, weekDays } from '../lib/dates';
import { planFor } from '../lib/plan';
import { accuracyByWeek, weekStarts, weekSummary } from '../lib/progress';
import { OTHER_KEY, accuracy, lowAccuracySubjects, summarizeWeek } from '../lib/stats';

const dayMonth = (day: string): string => format(parseDay(day), 'dd/MM');

/** Weekly summary, hours and accuracy per subject, accuracy trend, mock exams and essays. */
export function Progresso() {
  const settings = useSettings();
  const templates = useTemplates();
  const subjects = useSubjects();
  const sessions = useSessions();
  const mocks = useMockExams();
  const essays = useEssays();
  const [weeksBack, setWeeksBack] = useState(0);
  if (!settings || !templates || !subjects || !sessions || !mocks || !essays) return null;

  const today = toDay(new Date());
  const planStart = templates.reduce((first, t) => (t.start < first ? t.start : first), today);
  const weeks = weekStarts(planStart, today);
  const index = Math.max(0, weeks.length - 1 - weeksBack);
  const start = weeks[index];
  const end = addDaysTo(start, 6);

  const summary = weekSummary(sessions, templates, settings.minimumModeDays, start);
  const bySubject = summarizeWeek(
    sessions.filter((s) => s.date >= start && s.date <= end),
    weekDays(start).map((day) => planFor(day, templates, settings.minimumModeDays)),
  );
  const trend = accuracyByWeek(sessions, weeks);
  const weekAccuracy = trend[index].accuracy;
  const low = new Set(lowAccuracySubjects(weekAccuracy));

  const rows = [
    ...subjects.map(({ id, name, color }) => ({ id, name, color })),
    { id: OTHER_KEY, name: 'Revisões, mistas e simulados', color: ACCENT },
  ]
    .filter((r) => bySubject[r.id])
    .map((r) => ({
      ...r,
      planned: bySubject[r.id].plannedMinutes,
      done: bySubject[r.id].minutes,
      accuracy: weekAccuracy[r.id] ?? null,
      low: low.has(r.id),
    }));

  const series = subjects
    .filter((s) => trend.some((w) => w.accuracy[s.id] !== undefined))
    .map(({ id, name, color }) => ({ id, name, color }));
  const chartData = trend.map((w) => ({ label: dayMonth(w.week), ...w.accuracy }));
  const chartSummary = series
    .map((s) => `${s.name}: ${weekAccuracy[s.id] === undefined ? 'sem questões' : `${weekAccuracy[s.id]}%`}`)
    .join('; ');

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Progresso</h1>
      <WeekSummaryCard
        label={`${dayMonth(start)} a ${dayMonth(end)}`}
        summary={summary}
        accuracy={accuracy(summary.questionsDone, summary.questionsCorrect)}
        lowSubjects={subjects.filter((s) => low.has(s.id)).map((s) => s.name)}
        onPrev={index > 0 ? () => setWeeksBack(weeksBack + 1) : undefined}
        onNext={weeksBack > 0 ? () => setWeeksBack(weeksBack - 1) : undefined}
      />
      <SubjectWeekList rows={rows} />
      <AccuracyChart data={chartData} series={series} summary={`Acerto na semana de ${dayMonth(start)}: ${chartSummary}.`} />
      <MockList mocks={mocks} today={today} />
      <EssayList essays={essays} today={today} />
    </div>
  );
}
