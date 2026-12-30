import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useTheme } from '@/context/ThemeContext';

interface ConsistencyDonutChartProps {
  completed: number;
  missed: number;
  height?: number;
}

export function ConsistencyDonutChart({
  completed,
  missed,
  height = 240,
}: ConsistencyDonutChartProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const total = completed + missed;
  const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const data =
    total > 0
      ? [
          { name: 'Completed', value: completed, color: '#10b981' },
          { name: 'Missed', value: missed, color: isDark ? '#334155' : '#e2e8f0' },
        ]
      : [{ name: 'No data yet', value: 1, color: isDark ? '#1e293b' : '#f1f5f9' }];

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="68%"
              outerRadius="88%"
              paddingAngle={total > 0 ? 3 : 0}
              strokeWidth={0}
              startAngle={90}
              endAngle={-270}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            {total > 0 && (
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#0f172a' : '#ffffff',
                  borderColor: isDark ? '#334155' : '#e2e8f0',
                  borderRadius: '12px',
                  color: isDark ? '#f8fafc' : '#0f172a',
                  fontSize: '12px',
                }}
              />
            )}
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
            {rate}%
          </span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Consistency
          </span>
        </div>
      </div>

      <div className="mt-2 flex items-center gap-5 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
          <span className="text-slate-600 dark:text-slate-300">
            Completed: <strong className="tabular-nums">{completed}</strong>
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-full bg-slate-200 dark:bg-slate-700"
            aria-hidden="true"
          />
          <span className="text-slate-600 dark:text-slate-300">
            Missed: <strong className="tabular-nums">{missed}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
