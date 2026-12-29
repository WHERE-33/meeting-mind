import React, { useState } from 'react';

export function WeeklyActivityChart({ data = [] }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const maxVal = Math.max(
    4,
    ...data.map((d) => Math.max(d.meetings || 0, d.actionItems || 0))
  );

  const chartHeight = 180;
  const chartWidth = 560;
  const paddingLeft = 32;
  const paddingRight = 16;
  const paddingTop = 16;
  const paddingBottom = 30;
  const plotHeight = chartHeight - paddingTop - paddingBottom;
  const plotWidth = chartWidth - paddingLeft - paddingRight;
  const groupWidth = data.length > 0 ? plotWidth / data.length : plotWidth;

  const yTicks = [0, Math.ceil(maxVal / 2), maxVal];

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Weekly Meeting Activity
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Meetings processed & action items generated over the past 7 days
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" />
            Meetings
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="h-2.5 w-2.5 rounded-sm bg-violet-300 dark:bg-violet-500/70" />
            Action Items
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full min-w-[360px] h-52 overflow-visible"
          role="img"
          aria-label="Weekly meeting activity chart"
        >
          {/* Horizontal grid lines */}
          {yTicks.map((tick) => {
            const y = paddingTop + plotHeight - (tick / maxVal) * plotHeight;
            return (
              <g key={tick}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={chartWidth - paddingRight}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeDasharray="4 4"
                />
                <text
                  x={paddingLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 dark:fill-slate-500 text-[10px]"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Grouped bars */}
          {data.map((day, idx) => {
            const cx = paddingLeft + idx * groupWidth + groupWidth / 2;
            const barWidth = Math.min(18, groupWidth * 0.28);
            const gap = 4;

            const mHeight = ((day.meetings || 0) / maxVal) * plotHeight;
            const tHeight = ((day.actionItems || 0) / maxVal) * plotHeight;

            const mY = paddingTop + plotHeight - mHeight;
            const tY = paddingTop + plotHeight - tHeight;
            const isHovered = hoveredIdx === idx;

            return (
              <g
                key={day.date}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                {/* Hover highlight column */}
                {isHovered && (
                  <rect
                    x={cx - groupWidth / 2 + 4}
                    y={paddingTop}
                    width={groupWidth - 8}
                    height={plotHeight}
                    rx={8}
                    className="fill-indigo-50/80 dark:fill-slate-800/60"
                  />
                )}

                {/* Meetings Bar */}
                <rect
                  x={cx - barWidth - gap / 2}
                  y={day.meetings > 0 ? mY : paddingTop + plotHeight - 3}
                  width={barWidth}
                  height={day.meetings > 0 ? Math.max(4, mHeight) : 3}
                  rx={4}
                  className={`transition-all duration-300 ${
                    day.meetings > 0
                      ? 'fill-indigo-500 hover:fill-indigo-600'
                      : 'fill-slate-200 dark:fill-slate-800'
                  }`}
                />

                {/* Action Items Bar */}
                <rect
                  x={cx + gap / 2}
                  y={day.actionItems > 0 ? tY : paddingTop + plotHeight - 3}
                  width={barWidth}
                  height={day.actionItems > 0 ? Math.max(4, tHeight) : 3}
                  rx={4}
                  className={`transition-all duration-300 ${
                    day.actionItems > 0
                      ? 'fill-violet-300 dark:fill-violet-500/75'
                      : 'fill-slate-200 dark:fill-slate-800'
                  }`}
                />

                {/* X-axis label */}
                <text
                  x={cx}
                  y={chartHeight - 8}
                  textAnchor="middle"
                  className={`text-[11px] font-medium ${
                    isHovered
                      ? 'fill-indigo-600 dark:fill-indigo-400 font-semibold'
                      : 'fill-slate-500 dark:fill-slate-400'
                  }`}
                >
                  {day.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Tooltip strip */}
      <div className="mt-2 min-h-[24px] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2.5">
        {hoveredIdx !== null && data[hoveredIdx] ? (
          <span>
            <strong className="text-slate-800 dark:text-slate-200">{data[hoveredIdx].date}</strong>:{' '}
            {data[hoveredIdx].meetings} meeting{data[hoveredIdx].meetings === 1 ? '' : 's'},{' '}
            {data[hoveredIdx].actionItems} action item
            {data[hoveredIdx].actionItems === 1 ? '' : 's'}
          </span>
        ) : (
          <span>Hover any day to inspect daily counts</span>
        )}
        <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
          Last 7 days
        </span>
      </div>
    </div>
  );
}
