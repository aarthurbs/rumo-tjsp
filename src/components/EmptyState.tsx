export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <section>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-6 rounded-card border border-border bg-surface p-5 text-muted">{text}</p>
    </section>
  );
}
