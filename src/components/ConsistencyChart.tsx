import { MoreHorizontal, TrendingUp } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import {
  CHART_SERIES_BY_TIMEFRAME,
  type ChartPoint,
  type ChartTimeframe,
} from '../data/habitData';
import { buildSmoothChartPaths } from '../utils/habitLogic';

interface ConsistencyChartProps {
  timeframe: ChartTimeframe;
  onSelectTimeframe: (tf: ChartTimeframe) => void;
  liveScorePct: number;
  onInspectPoint: (point: ChartPoint) => void;
}

const TIMEFRAMES: ChartTimeframe[] = ['1D', '1W', '1M', '6M', '1Y'];
const VIEWBOX_W = 860;
const VIEWBOX_H = 178;
const SPRING_BTN = { type: 'spring', stiffness: 450, damping: 28 } as const;
const SPRING_PILL = { type: 'spring', stiffness: 400, damping: 30 } as const;
const SPRING_MARKER = { type: 'spring', stiffness: 360, damping: 28 } as const;

export function ConsistencyChart({
  timeframe,
  onSelectTimeframe,
  liveScorePct,
  onInspectPoint,
}: ConsistencyChartProps) {
  const baseSeries = CHART_SERIES_BY_TIMEFRAME[timeframe];

  // Reflect today's live completion score in the latest point for short intervals
  const points = useMemo(() => {
    if (timeframe === '1D' || timeframe === '1W' || timeframe === '1M') {
      return baseSeries.points.map((pt, idx) =>
        idx === baseSeries.points.length - 1
          ? {
              ...pt,
              valuePct: liveScorePct,
              tooltipValue: `${liveScorePct}% Done`,
            }
          : pt,
      );
    }
    return baseSeries.points;
  }, [baseSeries.points, liveScorePct, timeframe]);

  const [selectedIndex, setSelectedIndex] = useState<number>(baseSeries.defaultSelectedIndex);

  useEffect(() => {
    setSelectedIndex(baseSeries.defaultSelectedIndex);
  }, [timeframe, baseSeries.defaultSelectedIndex]);

  const { coords, linePath, areaPath } = buildSmoothChartPaths(
    points,
    VIEWBOX_W,
    VIEWBOX_H,
    baseSeries.minScale,
    baseSeries.maxScale,
    10,
    10,
  );

  const safeIndex = Math.min(Math.max(selectedIndex, 0), Math.max(0, coords.length - 1));
  const activeCoord = coords[safeIndex];

  const rawLeftPct = activeCoord ? (activeCoord.x / VIEWBOX_W) * 100 : 45.6;
  const clampedLeftPct = Math.min(Math.max(rawLeftPct, 11), 89);
  const topPct = activeCoord ? (activeCoord.y / VIEWBOX_H) * 100 : 44;

  const gridYPositions = [10, 49.5, 89, 128.5, 168];

  return (
    <section
      aria-label="Consistency Rhythm"
      className="helios-chart-card h-full min-h-0 rounded-[20px] px-5 sm:px-6 py-3.5 xl:py-4 flex flex-col justify-between"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <h2 className="text-[14.5px] xl:text-[15.5px] font-normal text-[#EFEAEF] whitespace-nowrap">
          Consistency Rhythm
        </h2>

        <div role="tablist" aria-label="Chart timeframe" className="flex items-center gap-1.5">
          {TIMEFRAMES.map((tf) => {
            const isActive = timeframe === tf;
            return (
              <motion.button
                key={tf}
                type="button"
                role="tab"
                aria-selected={isActive}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.94 }}
                transition={SPRING_BTN}
                onClick={() => onSelectTimeframe(tf)}
                className={`relative rounded-full px-3.5 py-1 text-[11px] xl:text-[11.5px] font-medium whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9] ${
                  isActive
                    ? 'text-white'
                    : 'border border-white/20 bg-transparent text-[#DAD4D9] hover:border-white/35 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="chart-timeframe-pill"
                    transition={SPRING_PILL}
                    aria-hidden="true"
                    className="helios-pill-active absolute inset-0 rounded-full"
                  />
                )}
                <span className="relative z-10">{tf}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="mt-3 flex-1 min-h-0 flex gap-3 sm:gap-4 items-stretch">
        <div
          aria-hidden="true"
          className="helios-num flex flex-col justify-between pb-6 pt-1 text-[11px] text-[#A298A0] select-none w-9 text-right shrink-0"
        >
          {baseSeries.yTicks.map((tick) => (
            <span key={tick} className="leading-none">
              {tick}
            </span>
          ))}
        </div>

        <div className="relative flex-1 min-w-0 min-h-0 flex flex-col justify-between">
          <div
            className="relative flex-1 min-h-[155px] lg:min-h-0 w-full"
            data-testid="consistency-chart-canvas"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={timeframe}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="h-full w-full"
              >
                <svg
                  viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
                  preserveAspectRatio="none"
                  className="h-full w-full overflow-visible"
                  role="img"
                  aria-label={`Habit consistency area chart for ${timeframe}`}
                >
                  <defs>
                    <linearGradient id="heliosAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#BC8EAD" stopOpacity="0.46" />
                      <stop offset="25%" stopColor="#A67898" stopOpacity="0.3" />
                      <stop offset="55%" stopColor="#865B78" stopOpacity="0.14" />
                      <stop offset="82%" stopColor="#4A3042" stopOpacity="0.04" />
                      <stop offset="100%" stopColor="#261A23" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  {gridYPositions.map((yPos) => (
                    <line
                      key={yPos}
                      x1={0}
                      y1={yPos}
                      x2={VIEWBOX_W}
                      y2={yPos}
                      stroke="rgba(242,226,238,0.05)"
                      strokeWidth="1"
                    />
                  ))}

                  <path d={areaPath} fill="url(#heliosAreaGrad)" />

                  <motion.path
                    d={linePath}
                    fill="none"
                    stroke="#C59EB9"
                    strokeWidth="1.85"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0.35, opacity: 0.5 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  />

                  {coords.map((c, idx) => (
                    <rect
                      key={c.point.id}
                      x={Math.max(0, c.x - VIEWBOX_W / Math.max(coords.length * 2, 12))}
                      y={0}
                      width={VIEWBOX_W / Math.max(coords.length, 6)}
                      height={VIEWBOX_H}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => {
                        setSelectedIndex(idx);
                        onInspectPoint(c.point);
                      }}
                    />
                  ))}
                </svg>

                {activeCoord && (
                  <>
                    <motion.div
                      aria-hidden="true"
                      animate={{
                        left: `${rawLeftPct}%`,
                        top: `${topPct}%`,
                      }}
                      transition={SPRING_MARKER}
                      style={{ bottom: '2px' }}
                      className="pointer-events-none absolute -translate-x-1/2 border-l border-dashed border-white/40"
                    />
                    <motion.div
                      aria-hidden="true"
                      animate={{
                        left: `${rawLeftPct}%`,
                        top: `${topPct}%`,
                      }}
                      transition={SPRING_MARKER}
                      className="pointer-events-none absolute z-10 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/95 bg-[#F9D8ED] shadow-[0_0_16px_4px_rgba(246,200,230,0.68)]"
                    />

                    <motion.div
                      data-testid="chart-tooltip"
                      animate={{
                        left: `${clampedLeftPct}%`,
                        top: `${Math.max(topPct - 6, 4)}%`,
                      }}
                      transition={SPRING_MARKER}
                      style={{ transform: 'translate(-50%, -100%)' }}
                      className="pointer-events-auto absolute z-20 min-w-[162px] rounded-[12px] border border-white/12 bg-[#1B171D]/95 px-3.5 py-2.5 shadow-[0_14px_30px_rgba(14,6,13,0.75)] backdrop-blur-xs"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[11px] font-normal text-[#ECE6EB] whitespace-nowrap">
                          {activeCoord.point.dateLabel}
                        </span>
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.15 }}
                          whileTap={{ scale: 0.9 }}
                          aria-label="Inspect consistency checkpoint"
                          onClick={() => onInspectPoint(activeCoord.point)}
                          className="text-[#9E959D] hover:text-white transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
                        >
                          <MoreHorizontal className="h-3.5 w-3.5" />
                        </motion.button>
                      </div>

                      <div className="mt-1.5 flex items-center justify-between gap-3">
                        <span className="helios-num text-[13.5px] font-semibold text-white whitespace-nowrap">
                          {activeCoord.point.tooltipValue}
                        </span>
                        <span className="helios-num inline-flex items-center gap-1 rounded-[6px] border border-[#C99BB9]/35 bg-[#3B2635]/85 px-1.5 py-0.5 text-[11px] font-medium text-[#F0D3E6] whitespace-nowrap">
                          <TrendingUp className="h-2.5 w-2.5" strokeWidth={2.2} />
                          {activeCoord.point.tooltipPct}
                        </span>
                      </div>

                      <div
                        aria-hidden="true"
                        className="absolute left-1/2 -bottom-[6px] h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-white/12 bg-[#1B171D]"
                      />
                    </motion.div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] text-[#A298A0] select-none px-1">
            {baseSeries.xLabels.map((label) => (
              <span key={label} className="whitespace-nowrap">
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
