import { TOPIC_STATUS } from '../display';
import { nextTopicStatus } from '../../lib/syllabus';
import type { Topic } from '../../lib/types';

/** One "track": number, topic name and status; a tap moves the status forward. */
export function TopicRow({ topic, index, onCycle }: { topic: Topic; index: number; onCycle: () => void }) {
  const status = TOPIC_STATUS[topic.status];
  const next = TOPIC_STATUS[nextTopicStatus(topic.status)];
  const Icon = status.icon;
  return (
    <button type="button" onClick={onCycle} className="flex min-h-[56px] w-full items-center gap-3 py-2 text-left">
      <span className="w-6 shrink-0 text-right text-sm tabular-nums text-muted">{index + 1}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium leading-snug">{topic.name}</span>
        <span className="block text-xs text-muted">{status.label}</span>
      </span>
      <Icon size={20} className={`shrink-0 ${status.className}`} aria-hidden="true" />
      <span className="sr-only">. Toque para marcar como {next.label.toLowerCase()}.</span>
    </button>
  );
}
