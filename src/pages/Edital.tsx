import { CalendarClock, CalendarRange, FileUp, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Segmented } from '../components/Segmented';
import { BackupPanel } from '../components/edital/BackupPanel';
import { ProfileHeader } from '../components/edital/ProfileHeader';
import { SettingsLink } from '../components/edital/SettingsLink';
import { SyllabusBlocks } from '../components/edital/SyllabusBlocks';
import { updateSettings, useSessions, useSettings, useSubjects, useTopics } from '../db/store';
import { accuracy, sessionTotals } from '../lib/stats';
import { syllabusProgress } from '../lib/syllabus';

const THEMES = [
  { value: 'dark', label: 'Escuro', icon: Moon },
  { value: 'light', label: 'Claro', icon: Sun },
] as const;

/** Profile-style tab: lifetime totals, the syllabus checklist by block, then settings and backup. */
export function Edital() {
  const settings = useSettings();
  const subjects = useSubjects();
  const topics = useTopics();
  const sessions = useSessions();
  if (!settings || !subjects || !topics || !sessions) return null;
  const totals = sessionTotals(sessions);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Edital</h1>
      <ProfileHeader
        percent={syllabusProgress(topics).percent}
        examDate={settings.examDate}
        minutes={totals.minutes}
        questions={totals.questionsDone}
        accuracy={accuracy(totals.questionsDone, totals.questionsCorrect)}
      />

      <section aria-labelledby="syllabus-title" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 id="syllabus-title" className="text-lg font-bold">
            Conteúdo do edital
          </h2>
          <Link to="/edital/importar" className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-border px-4 text-sm font-semibold">
            <FileUp size={16} aria-hidden="true" />
            Importar
          </Link>
        </div>
        {topics.length === 0 && (
          <p className="rounded-card border border-border bg-surface p-4 text-sm text-muted">
            Ainda não há tópicos. Toque em Importar e cole o conteúdo do Anexo VIII, matéria por matéria.
          </p>
        )}
        <SyllabusBlocks subjects={subjects} topics={topics} split={settings.blockIIISplit} />
      </section>

      <section aria-labelledby="settings-title" className="space-y-3">
        <h2 id="settings-title" className="text-lg font-bold">
          Ajustes
        </h2>
        <ul className="divide-y divide-border rounded-card border border-border bg-surface px-4">
          <li>
            <SettingsLink to="/edital/ajustes" icon={CalendarClock} title="Prova e metas" text="Data da prova, redações corrigidas e Bloco III" />
          </li>
          <li>
            <SettingsLink to="/edital/planos" icon={CalendarRange} title="Planos semanais" text="As sessões de cada dia, fase por fase" />
          </li>
          <li className="py-3">
            <p className="mb-2 font-medium">Tema</p>
            <Segmented label="Tema" options={THEMES} value={settings.theme} onChange={(theme) => void updateSettings({ theme })} />
          </li>
        </ul>
        <BackupPanel />
      </section>
    </div>
  );
}
