import type { User } from 'firebase/auth';
import { ArrowLeft, Check, Cloud, LogIn, LogOut, Plus, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import type { DailyGoalItem, HabitItem, NavSection, WorkspaceTab } from '../data/habitData';
import { calculateDailyMomentum, formatGoalValue, getGoalProgressPct } from '../utils/habitLogic';
import { HabitIcon } from './BrandIcons';

interface SectionViewProps {
  section: NavSection;
  workspaceTab: WorkspaceTab;
  user: User | null;
  authError: string | null;
  habits: HabitItem[];
  goals: DailyGoalItem[];
  onBackToDashboard: () => void;
  onToggleHabit: (habitId: string) => void;
  onIncrementGoal: (goalId: string) => void;
  onSelectHabit: (habit: HabitItem) => void;
  onSelectGoal: (goal: DailyGoalItem) => void;
  onOpenCreate: (mode: 'habit' | 'goal') => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onImportStarter: () => void;
}

const SPRING_BTN = { type: 'spring', stiffness: 450, damping: 28 } as const;

export function SectionView({
  section,
  workspaceTab,
  user,
  authError,
  habits,
  goals,
  onBackToDashboard,
  onToggleHabit,
  onIncrementGoal,
  onSelectHabit,
  onSelectGoal,
  onOpenCreate,
  onSignIn,
  onSignOut,
  onImportStarter,
}: SectionViewProps) {
  const summary = calculateDailyMomentum(habits, goals);
  const title = section === 'Overview' ? `${workspaceTab} Workspace` : section;

  return (
    <section aria-label={title} className="space-y-4 pb-2">
      <div className="helios-card rounded-[20px] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-[18px] font-medium text-[#EFEAEF]">{title}</h2>
          <p className="helios-num mt-1 text-[12.5px] text-[#A298A0]">
            Momentum: {summary.scorePct}% · {summary.habitsDone}/{summary.habitsTotal} habits ·{' '}
            {summary.goalsCompleted}/{summary.goalsTotal} daily goals
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_BTN}
            onClick={() => onOpenCreate(section === 'Goals' ? 'goal' : 'habit')}
            className="helios-pill-active inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-medium text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{section === 'Goals' ? 'New Goal' : 'New Habit'}</span>
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03, x: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_BTN}
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-4 py-2 text-[12px] font-medium text-[#EFEAEF] hover:border-white/35 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Overview</span>
          </motion.button>
        </div>
      </div>

      {/* Cloud Sync & Google Authentication Card (prominent in Settings or when cloud is empty) */}
      {(section === 'Settings' || (user && habits.length === 0 && goals.length === 0)) && (
        <div className="helios-decisions-card rounded-[20px] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <div className="flex items-center gap-2 text-[15px] font-medium text-white">
              <Cloud className="h-4 w-4 text-[#E4BDD7]" />
              <span>
                {user ? `Cloud Sync Active · ${user.email}` : 'Sync Habits & Goals Across Devices'}
              </span>
            </div>
            <p className="text-[12.5px] text-[#CFC5CD]">
              {user
                ? 'Your habits, streaks, and daily goal targets are backed by Firebase Firestore in real time.'
                : 'Sign in with Google to save your streaks and daily goals to your private cloud workspace.'}
            </p>
            {authError && (
              <p role="alert" className="text-[12px] text-[#F5B5BC]">
                {authError}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {user ? (
              <>
                {habits.length === 0 && goals.length === 0 && (
                  <button
                    type="button"
                    onClick={onImportStarter}
                    className="helios-cta-pill inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[12px] font-medium text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Load Starter Routine</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 text-[12px] font-medium text-[#EFEAEF] hover:border-white/40 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="helios-cta-pill inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[12px] font-medium text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign in with Google</span>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* All Daily Goals */}
        <div className="helios-card rounded-[20px] p-5">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
            <h3 className="text-[14.5px] font-medium text-[#EFEAEF]">Daily Goals</h3>
            <button
              type="button"
              onClick={() => onOpenCreate('goal')}
              className="helios-num text-[12px] font-medium text-[#C699B7] hover:text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9] rounded"
            >
              + Add Goal
            </button>
          </div>
          <div className="mt-3 space-y-2.5">
            {goals.length === 0 ? (
              <p className="py-6 text-center text-[12.5px] text-[#A298A0]">
                No daily goals yet. Add a target to start tracking.
              </p>
            ) : (
              goals.map((g) => (
                <div
                  key={g.id}
                  className="helios-subcard w-full rounded-[14px] px-4 py-3 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onSelectGoal(g)}
                    className="flex items-center gap-3 text-left min-w-0 flex-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
                  >
                    <HabitIcon iconKey={g.iconKey} className="h-5 w-5 text-[#C496B5] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-white truncate">{g.title}</div>
                      <div className="helios-code-num text-[11px] text-[#9A9098]">
                        {g.codeTag} · {getGoalProgressPct(g)}% complete
                      </div>
                    </div>
                  </button>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="helios-num text-[13px] font-semibold text-white">
                      {formatGoalValue(g.currentValue)} / {formatGoalValue(g.targetValue)}
                      {g.unit}
                    </span>
                    <button
                      type="button"
                      onClick={() => onIncrementGoal(g.id)}
                      aria-label={`Log +${g.stepValue}${g.unit} for ${g.title}`}
                      className="helios-num rounded-full border border-white/20 bg-white/[0.05] px-2.5 py-1 text-[11px] font-medium text-white hover:border-[#C99BB9] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
                    >
                      +{g.stepValue}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* All Habits */}
        <div className="helios-card rounded-[20px] p-5">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
            <h3 className="text-[14.5px] font-medium text-[#EFEAEF]">Tracked Habits</h3>
            <button
              type="button"
              onClick={() => onOpenCreate('habit')}
              className="helios-num text-[12px] font-medium text-[#C699B7] hover:text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9] rounded"
            >
              + Add Habit
            </button>
          </div>
          <div className="mt-3 space-y-2.5">
            {habits.length === 0 ? (
              <p className="py-6 text-center text-[12.5px] text-[#A298A0]">
                No habits configured yet. Create your first routine anchor.
              </p>
            ) : (
              habits.map((h) => (
                <div
                  key={h.id}
                  className="helios-subcard w-full rounded-[14px] px-4 py-3 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onSelectHabit(h)}
                    className="flex items-center gap-3 text-left min-w-0 flex-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
                  >
                    <HabitIcon iconKey={h.iconKey} className="h-5 w-5 text-[#C496B5] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-white truncate">{h.name}</div>
                      <div className="helios-code-num text-[11px] text-[#9A9098]">
                        {h.codeLabel} · {h.cadence}
                      </div>
                    </div>
                  </button>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="helios-num text-right">
                      <div className="text-[13px] font-medium text-white">{h.streakDays}d streak</div>
                      <div className="text-[11px] text-[#C496B5]">{h.consistencyPct}% rate</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleHabit(h.id)}
                      aria-pressed={h.completedToday}
                      aria-label={
                        h.completedToday ? `Mark ${h.name} incomplete` : `Complete ${h.name}`
                      }
                      className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9] ${
                        h.completedToday
                          ? 'helios-pill-active text-white'
                          : 'border-white/20 bg-white/[0.04] text-[#ABA1AA] hover:text-white'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
