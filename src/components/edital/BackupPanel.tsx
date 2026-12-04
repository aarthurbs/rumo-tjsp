import { format } from 'date-fns';
import { Download, Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { exportData, importData } from '../../db/store';
import { parseBackup, type Backup } from '../../lib/backup';
import { toDay } from '../../lib/dates';
import { formatCount } from '../../lib/format';

type Message = { ok: boolean; text: string };
const BUTTON = 'flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-border text-sm font-semibold';

/** Exports every table to a JSON file, or replaces everything from one after an explicit confirmation. */
export function BackupPanel() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Backup | null>(null);
  const [message, setMessage] = useState<Message | null>(null);

  const download = async () => {
    const name = `rumo-tjsp-backup-${toDay(new Date())}.json`;
    const url = URL.createObjectURL(new Blob([JSON.stringify(await exportData())], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    // ponytail: revoke late; some browsers read the blob only after click() returns.
    setTimeout(() => URL.revokeObjectURL(url), 40_000);
    setPending(null);
    setMessage({ ok: true, text: `Arquivo ${name} gerado. Guarde uma cópia fora deste aparelho.` });
  };

  const choose = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // lets the same file be picked again
    if (!file) return;
    const result = parseBackup(await file.text());
    setPending('backup' in result ? result.backup : null);
    setMessage('error' in result ? { ok: false, text: result.error } : null);
  };

  const replace = async () => {
    if (!pending) return;
    await importData(pending);
    setPending(null);
    setMessage({ ok: true, text: 'Dados do backup restaurados.' });
  };

  return (
    <section aria-labelledby="backup-title" className="rounded-card border border-border bg-surface p-4">
      <h3 id="backup-title" className="font-semibold">
        Backup
      </h3>
      <p className="mt-1 text-sm text-muted">
        Seus dados ficam só neste aparelho. Exporte um arquivo de vez em quando e guarde em outro lugar.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => void download()} className={BUTTON}>
          <Download size={16} aria-hidden="true" />
          Exportar
        </button>
        <button type="button" onClick={() => fileInput.current?.click()} className={BUTTON}>
          <Upload size={16} aria-hidden="true" />
          Importar
        </button>
      </div>
      <input ref={fileInput} type="file" accept=".json,application/json" onChange={(e) => void choose(e)} className="hidden" />
      <div aria-live="polite">
        {pending && (
          <div className="mt-4 rounded-xl border border-warning/40 bg-warning/10 p-3">
            <p className="text-sm font-semibold">Substituir os dados deste aparelho?</p>
            <p className="mt-1 text-sm text-muted">
              Backup de {format(new Date(pending.exportedAt), "dd/MM/yyyy 'às' HH:mm")}:{' '}
              {[
                formatCount(pending.data.sessions.length, 'sessão', 'sessões'),
                formatCount(pending.data.errors.length, 'erro no caderno', 'erros no caderno'),
                formatCount(pending.data.mockExams.length, 'simulado', 'simulados'),
                formatCount(pending.data.essays.length, 'redação', 'redações'),
                formatCount(pending.data.topics.length, 'tópico', 'tópicos'),
              ].join(' · ')}
              .
            </p>
            <p className="mt-2 text-sm">
              Tudo o que está neste aparelho, inclusive uma sessão em andamento, será trocado pelo conteúdo do arquivo. Não dá
              para desfazer.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setPending(null)} className={BUTTON}>
                Cancelar
              </button>
              <button type="button" onClick={() => void replace()} className="min-h-[44px] rounded-full bg-text text-sm font-semibold text-bg">
                Substituir dados
              </button>
            </div>
          </div>
        )}
        {message && <p className={`mt-3 text-sm ${message.ok ? 'text-success' : 'text-danger'}`}>{message.text}</p>}
      </div>
    </section>
  );
}
