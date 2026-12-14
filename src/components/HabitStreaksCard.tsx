import { Check, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { HabitFilter, HabitItem } from '../data/habitData';
import { HabitIcon } from './BrandIcons';

interface HabitStreaksCardProps {
  habits: HabitItem[];
  activeFilter: HabitFilter;
  onSelectFilter: (filter: HabitFilter) => void;
  onToggleHabit: (habitId: string) => void;
  onSelectHabit: (habit: HabitItem) => void;
  onAddHabit: () => void;
}

const FILTERS: HabitFilter[] = ['All', 'On Track', 'Due Now'];
const SPRING_BTN = { type: 'spring', stiffness: 450, damping: 28 } as const;
const SPRING_PILL = { type: 'spring', stiffness: 400, damping: 30 } as const;

export function HabitStreaksCard({
  habits,
  activeFilter,
  onSelectFilter,
  onToggleHabit,
  onSelectHabit,
  onAddHabit,
}: HabitStreaksCardProps) {
  return (
    <section
      aria-label="Habit Streaks"
      className="helios-card rounded-[20px] px-5 py-3.5 xl:py-4 flex flex-col h-full min-h-0"
    >
      <div className="shrink-0">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[14.5px] xl:text-[15.5px] font-normal text-[#EFEAEF] whitespace-nowrap">
            Habit Streaks
          </h2>
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_BTN}
            onClick={onAddHabit}
            aria-label="Create new habit"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-white/[0.03] text-[#ECE7EC] hover:border-white/40 hover:bg-white/[0.07] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.9} />
          </motion.button>
        </div>

        <div role="tablist" aria-label="Habit filter" className="mt-2.5 flex items-center gap-1.5">
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <motion.button
                key={filter}
                type="button"
                role="tab"
                aria-selected={isActive}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.95 }}
                transition={SPRING_BTN}
                onClick={() => onSelectFilter(filter)}
                className={`relative rounded-full px-3 xl:px-3.5 py-1 text-[11px] xl:text-[11.5px] font-medium whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9] ${
                  isActive
                    ? 'text-white'
                    : 'border border-white/20 bg-transparent text-[#DAD4D9] hover:border-white/35 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="habits-active-pill"
                    transition={SPRING_PILL}
                    aria-hidden="true"
                    className="helios-pill-active absolute inset-0 rounded-full"
                  />
                )}
                <span className="relative z-10">{filter}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.ul
          key={activeFilter}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="mt-2.5 xl:mt-3.5 flex-1 min-h-0 flex flex-col justify-between gap-1"
          data-testid="habit-streaks-rows"
        >
          {habits.length === 0 ? (
            <li className="py-8 text-center text-[12px] text-[#A298A0]">
              No matching habits for this filter.
            </li>
          ) : (
            habits.map((habit) => (
              <li
                key={habit.id}
                className="group flex w-full items-center justify-between gap-2 rounded-xl px-1 py-1 transition-colors hover:bg-white/[0.035]"
              >
                <motion.button
                  type="button"
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.985 }}
                  transition={SPRING_BTN}
                  onClick={() => onSelectHabit(habit)}
                  className="flex flex-1 items-center gap-2.5 min-w-0 text-left rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
                >
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-[#8E848D] group-hover:text-[#D1A3C2] transition-colors">
                    <HabitIcon iconKey={habit.iconKey} className="h-[17px] w-[17px]" />
                  </div>
                  <div className="min-w-0 leading-tight">
                    <div className="text-[12.5px] xl:text-[13px] font-medium text-[#EFEAEF] truncate">
                      {habit.name}
                    </div>
                    <div className="helios-code-num mt-0.5 text-[11px] font-normal text-[#A298A0] truncate">
                      {habit.codeLabel}
                    </div>
                  </div>
                </motion.button>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="helios-num text-right leading-tight">
                    <div className="text-[12.5px] font-medium text-[#EFEAEF]">
                      {habit.streakDays}d streak
                    </div>
                    <div
                      className={`mt-0.5 text-[11px] font-medium ${
                        habit.completedToday ? 'text-[#E4BDD7]' : 'text-[#A298A0]'
                      }`}
                    >
                      {habit.completedToday ? `${habit.consistencyPct}% · Done` : 'Due today'}
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.9 }}
                    transition={SPRING_BTN}
                    onClick={() => onToggleHabit(habit.id)}
                    aria-pressed={habit.completedToday}
                    aria-label={
                      habit.completedToday
                        ? `Mark ${habit.name} incomplete`
                        : `Complete ${habit.name}`
                    }
                    className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9] ${
                      habit.completedToday
                        ? 'helios-pill-active text-white'
                        : 'border-white/20 bg-white/[0.03] text-[#ABA1AA] hover:border-[#C99BB9]/60 hover:text-white'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={2.3} />
                  </motion.button>
                </div>
              </li>
            ))
          )}
        </motion.ul>
      </AnimatePresence>
    </section>
  );
}
