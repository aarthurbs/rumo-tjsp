import { useReducedMotion } from 'framer-motion';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export interface AccuracySeries {
  id: string;
  name: string;
  color: string;
}

const TICK = { fill: 'rgb(var(--c-muted))', fontSize: 11 };
const TEXT = { color: 'rgb(var(--c-text))' };

interface Props {
  /** One row per week: `label` plus an accuracy value per subject id. */
  data: Record<string, string | number>[];
  series: AccuracySeries[];
  /** Text alternative for screen readers. */
  summary: string;
}

/** Accuracy per subject per week (line chart). */
export function AccuracyChart({ data, series, summary }: Props) {
  const reduceMotion = useReducedMotion();
  return (
    <section aria-labelledby="accuracy-title" className="rounded-card border border-border bg-surface p-4">
      <h2 id="accuracy-title" className="font-semibold">
        Acerto por semana
      </h2>
      {series.length === 0 ? (
        <p className="mt-2 text-sm text-muted">Registre as questões feitas nas sessões para acompanhar seu acerto.</p>
      ) : (
        <div className="mt-3 h-72" role="img" aria-label={summary}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
              <CartesianGrid stroke="rgb(var(--c-border))" vertical={false} />
              <XAxis dataKey="label" tick={TICK} tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} unit="%" tick={TICK} tickLine={false} axisLine={false} />
              <Tooltip
                formatter={(value) => `${value}%`}
                contentStyle={{
                  background: 'rgb(var(--c-surface-2))',
                  border: '1px solid rgb(var(--c-border))',
                  borderRadius: 12,
                  fontSize: 12,
                }}
                labelStyle={TEXT}
                itemStyle={TEXT}
              />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 11 }}
                formatter={(value: string) => <span style={TEXT}>{value}</span>}
              />
              {series.map((s) => (
                <Line
                  key={s.id}
                  type="monotone"
                  dataKey={s.id}
                  name={s.name}
                  stroke={s.color}
                  strokeWidth={2}
                  dot={{ r: 3, fill: s.color, strokeWidth: 0 }}
                  connectNulls
                  isAnimationActive={!reduceMotion}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
