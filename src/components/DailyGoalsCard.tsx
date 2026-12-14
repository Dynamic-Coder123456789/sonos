import { ArrowUpRight, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import type { DailyGoalItem } from '../data/habitData';
import { formatGoalValue, getGoalProgressPct } from '../utils/habitLogic';
import { HabitIcon } from './BrandIcons';

interface DailyGoalsCardProps {
  goals: DailyGoalItem[];
  onSeeAll: () => void;
  onIncrementGoal: (goalId: string) => void;
  onSelectGoal: (goal: DailyGoalItem) => void;
  onAddGoal: () => void;
}

const SPRING_BTN = { type: 'spring', stiffness: 450, damping: 28 } as const;

export function DailyGoalsCard({
  goals,
  onSeeAll,
  onIncrementGoal,
  onSelectGoal,
  onAddGoal,
}: DailyGoalsCardProps) {
  return (
    <section
      aria-label="Daily Goals"
      className="helios-card rounded-[20px] px-5 py-3.5 xl:py-4 flex flex-col h-full min-h-0"
    >
      <div className="flex items-center justify-between gap-2 shrink-0">
        <h2 className="text-[14.5px] xl:text-[15.5px] font-normal text-[#EFEAEF] whitespace-nowrap">
          Daily Goals
        </h2>

        <div className="flex items-center gap-1.5 shrink-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            transition={SPRING_BTN}
            onClick={onSeeAll}
            className="rounded-full border border-white/20 bg-white/[0.03] px-3.5 py-1 text-[11.5px] xl:text-[12px] font-normal text-[#ECE7EC] hover:border-white/40 hover:bg-white/[0.07] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
          >
            See all
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_BTN}
            onClick={onAddGoal}
            aria-label="Create new daily goal"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-white/[0.03] text-[#ECE7EC] hover:border-white/40 hover:bg-white/[0.07] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.9} />
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.08, rotate: 12 }}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_BTN}
            onClick={onSeeAll}
            aria-label="Expand daily goals"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-white/[0.03] text-[#ECE7EC] hover:border-white/40 hover:bg-white/[0.07] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
          >
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
          </motion.button>
        </div>
      </div>

      <div
        className="mt-2.5 xl:mt-3 flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-2.5 xl:gap-3"
        data-testid="daily-goals-grid"
      >
        {goals.slice(0, 4).map((goal) => {
          const pct = getGoalProgressPct(goal);
          const isMet = goal.currentValue >= goal.targetValue;
          return (
            <div
              key={goal.id}
              className="helios-subcard group rounded-[16px] px-3.5 py-2.5 xl:py-3 transition-colors flex flex-col justify-between min-h-[104px] lg:min-h-0"
            >
              <div className="flex items-start justify-between gap-1.5">
                <button
                  type="button"
                  onClick={() => onSelectGoal(goal)}
                  className="helios-num text-left min-w-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
                >
                  <div className="text-[14px] xl:text-[15px] font-semibold tracking-[-0.01em] text-white whitespace-nowrap">
                    {formatGoalValue(goal.currentValue)} / {formatGoalValue(goal.targetValue)}
                    {goal.unit}
                  </div>
                  <div
                    className={`mt-0.5 text-[11px] font-medium whitespace-nowrap ${
                      isMet ? 'text-[#E4BDD7]' : 'text-[#C496B5]'
                    }`}
                  >
                    {isMet ? '100% · Target met' : `${pct}% complete`}
                  </div>
                </button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.9 }}
                  transition={SPRING_BTN}
                  onClick={() => onIncrementGoal(goal.id)}
                  aria-label={`Log +${goal.stepValue}${goal.unit} for ${goal.title}`}
                  className="helios-num flex h-6 px-2 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[11px] font-medium text-[#EFEAEF] hover:border-[#C99BB9]/60 hover:bg-[#B489A6]/25 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
                >
                  +{goal.stepValue}
                </motion.button>
              </div>

              <button
                type="button"
                onClick={() => onSelectGoal(goal)}
                className="mt-1.5 xl:mt-2 w-full text-left rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[#857A83] group-hover:text-[#D1A3C2] transition-colors">
                    <HabitIcon iconKey={goal.iconKey} className="h-[18px] w-[18px] xl:h-[20px] xl:w-[20px]" />
                  </div>
                  <span className="helios-code-num text-[11px] text-[#9B929A] whitespace-nowrap">
                    {goal.codeTag}
                  </span>
                </div>

                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <span className="text-[11.5px] font-medium text-[#E6DFE5] truncate">
                    {goal.title}
                  </span>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
