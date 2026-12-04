import { Outlet } from 'react-router-dom';
import { MiniPlayer } from './MiniPlayer';
import { TabBar } from './TabBar';
import { useSettings, useSubjects } from '../db/store';

export function Layout() {
  const settings = useSettings();
  const subjects = useSubjects();
  const active = settings?.activeSession ?? null;

  return (
    <div className="mx-auto flex min-h-dvh max-w-[430px] flex-col">
      <main className={`flex-1 px-4 pt-6 ${active ? 'pb-40' : 'pb-28'}`}>
        <Outlet />
      </main>
      {active && <MiniPlayer active={active} subject={subjects?.find((s) => s.id === active.item.subjectId)} />}
      <TabBar />
    </div>
  );
}
