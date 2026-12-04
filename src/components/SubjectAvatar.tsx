import { coverGradient, subjectIcon } from './display';
import type { Subject } from '../lib/types';

export function SubjectAvatar({ subject, size = 48 }: { subject: Subject; size?: number }) {
  const Icon = subjectIcon(subject.id);
  return (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-full"
      style={{ width: size, height: size, background: coverGradient(subject.color) }}
    >
      <Icon size={Math.round(size * 0.45)} className="text-black/45" />
    </span>
  );
}
