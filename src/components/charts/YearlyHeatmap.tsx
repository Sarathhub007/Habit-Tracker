import { useMemo } from 'react';
import { format } from 'date-fns';
import { parseDateKey } from '@/lib/streaks';
import type { HeatmapDay } from '@/types/habits';

interface YearlyHeatmapProps {
  data: HeatmapDay[];
}

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-slate-100 dark:bg-slate-800/80',
  1: 'bg-emerald-200 dark:bg-emerald-900/70',
  2: 'bg-emerald-300 dark:bg-emerald-700/80',
  3: 'bg-emerald-500 dark:bg-emerald-500',
  4: 'bg-emerald-600 dark:bg-emerald-400',
};

export function YearlyHeatmap({ data }: YearlyHeatmapProps) {
  const { weeks, monthLabels } = useMemo(() => {
    if (data.length === 0) return { weeks: [] as (HeatmapDay | null)[][], monthLabels: [] as { col: number; label: string }[] };

    const firstDate = parseDateKey(data[0].date);
    const leadingBlanks = firstDate.getDay(); // 0=Sun..6=Sat
    const padded: (HeatmapDay | null)[] = [
      ...Array.from({ length: leadingBlanks }, () => null),
      ...data,
    ];

    const groupedWeeks: (HeatmapDay | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      groupedWeeks.push(padded.slice(i, i + 7));
    }

    const labels: { col: number; label: string }[] = [];
    let lastMonth = -1;
    groupedWeeks.forEach((week, colIndex) => {
      const firstReal = week.find((d): d is HeatmapDay => d !== null);
      if (!firstReal) return;
      const month = parseDateKey(firstReal.date).getMonth();
      if (month !== lastMonth) {
        labels.push({ col: colIndex, label: format(parseDateKey(firstReal.date), 'MMM') });
        lastMonth = month;
      }
    });

    return { weeks: groupedWeeks, monthLabels: labels };
  }, [data]);

  const totalCompleted = useMemo(
    () => data.reduce((sum, d) => sum + d.completed, 0),
    [data]
  );

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>
          <strong className="font-semibold text-slate-900 tabular-nums dark:text-white">
            {totalCompleted}
          </strong>{' '}
          habit completions in the last 365 days
        </span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((level) => (
            <span
              key={level}
              className={`h-3 w-3 rounded-[3px] ${LEVEL_CLASSES[level]}`}
              aria-hidden="true"
            />
          ))}
          <span>More</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="inline-block min-w-max">
          {/* Month labels */}
          <div className="relative mb-1.5 ml-7 h-4">
            {monthLabels.map((m) => (
              <span
                key={`${m.label}-${m.col}`}
                style={{ left: `${m.col * 15}px` }}
                className="absolute top-0 text-[10px] font-medium text-slate-400 dark:text-slate-500"
              >
                {m.label}
              </span>
            ))}
          </div>

          <div className="flex gap-1.5">
            {/* Day labels */}
            <div className="flex w-5 flex-col justify-between py-0.5 text-[10px] text-slate-400 dark:text-slate-500">
              <span></span>
              <span>Mon</span>
              <span></span>
              <span>Wed</span>
              <span></span>
              <span>Fri</span>
              <span></span>
            </div>

            {/* Weeks grid */}
            <div className="flex gap-[3px]" role="grid" aria-label="Yearly habit activity heatmap">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-[3px]">
                  {week.map((day, dIdx) => {
                    if (!day) {
                      return (
                        <span
                          key={`empty-${wIdx}-${dIdx}`}
                          className="h-3 w-3 rounded-[3px] bg-transparent"
                          aria-hidden="true"
                        />
                      );
                    }
                    const readableDate = format(parseDateKey(day.date), 'MMM d, yyyy');
                    const title = `${readableDate}: ${day.completed}/${day.scheduled} completed (${day.rate}%)`;
                    return (
                      <div
                        key={day.date}
                        title={title}
                        aria-label={title}
                        className={`h-3 w-3 rounded-[3px] transition-transform hover:scale-125 ${LEVEL_CLASSES[day.level]}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
