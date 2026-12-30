import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '@/context/ThemeContext';
import type { DailyProgressPoint } from '@/types/habits';

interface WeeklyBarChartProps {
  data: DailyProgressPoint[];
  todayKey?: string;
  accentColor?: string;
  height?: number;
}

export function WeeklyBarChart({
  data,
  todayKey,
  accentColor = '#6366f1',
  height = 240,
}: WeeklyBarChartProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const maxVal = Math.max(1, ...data.map((d) => Math.max(d.completed, d.scheduled)));

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke={isDark ? '#1e293b' : '#e2e8f0'}
          />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }}
          />
          <YAxis
            allowDecimals={false}
            domain={[0, maxVal]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: isDark ? 'rgba(99,102,241,0.08)' : 'rgba(99,102,241,0.06)' }}
            contentStyle={{
              backgroundColor: isDark ? '#0f172a' : '#ffffff',
              borderColor: isDark ? '#334155' : '#e2e8f0',
              borderRadius: '12px',
              color: isDark ? '#f8fafc' : '#0f172a',
              fontSize: '12px',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15)',
            }}
            formatter={(value: number, _name, item) => {
              const point = item?.payload as DailyProgressPoint | undefined;
              return [
                `${value} / ${point?.scheduled ?? 0} habits (${point?.rate ?? 0}%)`,
                'Completed',
              ];
            }}
            labelFormatter={(_label, payload) => {
              const point = payload?.[0]?.payload as DailyProgressPoint | undefined;
              return point?.fullLabel ?? '';
            }}
          />
          <Bar dataKey="completed" radius={[8, 8, 4, 4]} maxBarSize={42}>
            {data.map((entry) => {
              const isToday = entry.date === todayKey;
              return (
                <Cell
                  key={entry.date}
                  fill={
                    entry.completed === 0
                      ? isDark
                        ? '#1e293b'
                        : '#e2e8f0'
                      : isToday
                        ? accentColor
                        : `${accentColor}cc`
                  }
                />
              );
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
