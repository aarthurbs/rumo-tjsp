import { useSearchParams } from 'react-router-dom';
import { FormScreen } from '../components/FormScreen';
import { ImportEditalFile } from '../components/edital/ImportEditalFile';
import { PasteTopics } from '../components/edital/PasteTopics';
import { useSubjects, useTopics } from '../db/store';
import { useGoBack } from '../hooks/useGoBack';

/** Fills the syllabus from the official Anexo VIII: paste per subject, or import a JSON file. */
export function ImportarEdital() {
  const goBack = useGoBack('/edital');
  const [params] = useSearchParams();
  const subjects = useSubjects();
  const topics = useTopics();
  if (!subjects || !topics) return null;
  const initial = subjects.find((s) => s.id === params.get('materia'))?.id ?? subjects[0].id;

  return (
    <FormScreen title="Importar edital" onBack={goBack}>
      <p className="mt-1 text-sm text-muted">
        Copie os tópicos do Anexo VIII do edital. Tópicos com o mesmo nome mantêm o status que você já marcou.
      </p>
      <PasteTopics subjects={subjects} topics={topics} initialSubject={initial} />
      <ImportEditalFile subjects={subjects} topics={topics} />
    </FormScreen>
  );
}
