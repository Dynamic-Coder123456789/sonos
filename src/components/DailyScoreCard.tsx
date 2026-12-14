import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { HISTORICAL_SCORE_BY_PERIOD, type ScorePeriod } from '../data/habitData';

interface DailyScoreCardProps {
  period: ScorePeriod;
  onSelectPeriod: (period: ScorePeriod) => void;
  liveScorePct: number;
  habitsDone: number;
  habitsTotal: number;
  goalsCompleted: number;
  goalsTotal: number;
}

const PERIODS: ScorePeriod[] = ['Today', '7D', '30D', '1Y'];
const SPRING_BTN = { type: 'spring', stiffness: 450, damping: 28 } as const;

export function DailyScoreCard({
  period,
  onSelectPeriod,
  liveScorePct,
  habitsDone,
  habitsTotal,
  goalsCompleted,
  goalsTotal,
}: DailyScoreCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const scorePct =
    period === 'Today' ? liveScorePct : HISTORICAL_SCORE_BY_PERIOD[period].scorePct;
  const subLabel =
    period === 'Today'
      ? `${habitsDone}/${habitsTotal} habits · ${goalsCompleted}/${goalsTotal} goals`
      : HISTORICAL_SCORE_BY_PERIOD[period].subtitle;

  return (
    <section
      aria-label="Daily Momentum"
      className="helios-holding-card relative h-full rounded-[20px] px-5 py-3.5 xl:py-4 flex flex-col justify-between min-h-[124px] lg:min-h-0"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[14.5px] xl:text-[15px] font-normal text-[#EDE8EC] whitespace-nowrap">
          Daily Momentum
        </h2>

        <div className="relative flex items-center gap-1.5 shrink-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            transition={SPRING_BTN}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={`Momentum period ${period}`}
            aria-expanded={menuOpen}
            className="rounded-full border border-white/20 bg-white/[0.04] px-3.5 py-1 text-[12px] font-normal text-[#ECE7EC] hover:border-white/40 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
          >
            {period}
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_BTN}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Choose momentum period"
            aria-expanded={menuOpen}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-white/[0.04] text-[#ECE7EC] hover:border-white/40 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
          >
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                menuOpen ? 'rotate-180' : ''
              }`}
              strokeWidth={1.8}
            />
          </motion.button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                role="menu"
                aria-label="Momentum period options"
                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="absolute right-0 top-9 z-30 w-24 rounded-xl border border-white/15 bg-[#151116] p-1 shadow-[0_14px_30px_rgba(14,6,13,0.7)]"
              >
                {PERIODS.map((p) => (
                  <motion.button
                    key={p}
                    type="button"
                    role="menuitemradio"
                    aria-checked={period === p}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      onSelectPeriod(p);
                      setMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[12px] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9] ${
                      period === p
                        ? 'bg-[#B489A6]/25 text-white font-medium'
                        : 'text-[#CFC8CE] hover:bg-white/[0.06]'
                    }`}
                  >
                    <span>{p}</span>
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="pt-2 flex items-baseline justify-between gap-2 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${period}-${scorePct}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            data-testid="daily-momentum-score"
            className="helios-num text-[26px] xl:text-[30px] font-semibold tracking-[-0.02em] leading-none text-white"
          >
            {scorePct}%
          </motion.div>
        </AnimatePresence>
        <span className="helios-num text-[11.5px] font-medium text-[#C89BB8] whitespace-nowrap truncate">
          {subLabel}
        </span>
      </div>
    </section>
  );
}
