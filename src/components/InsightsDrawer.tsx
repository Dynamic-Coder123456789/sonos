import { Check, Minus, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState, type FormEvent } from 'react';
import type {
  ChartPoint,
  CoachSignalItem,
  DailyGoalItem,
  HabitCadence,
  HabitCategory,
  HabitItem,
  IconKey,
} from '../data/habitData';
import {
  answerCoachQuery,
  formatGoalValue,
  getGoalProgressPct,
  validateDailyGoalInput,
  validateHabitInput,
} from '../utils/habitLogic';
import { HabitIcon } from './BrandIcons';

export type DrawerPayload =
  | { kind: 'insights'; query?: string }
  | { kind: 'habit'; habitId: string }
  | { kind: 'goal'; goalId: string }
  | { kind: 'create'; mode: 'habit' | 'goal' }
  | { kind: 'chartPoint'; point: ChartPoint }
  | null;

interface InsightsDrawerProps {
  payload: DrawerPayload;
  habits: HabitItem[];
  goals: DailyGoalItem[];
  signals: CoachSignalItem[];
  onClose: () => void;
  onSwitchPayload: (next: DrawerPayload) => void;
  onToggleHabit: (habitId: string) => void;
  onDeleteHabit: (habitId: string) => void;
  onStepGoal: (goalId: string, multiplier: number) => void;
  onDeleteGoal: (goalId: string) => void;
  onCreateHabit: (input: {
    name: string;
    codeLabel: string;
    category: HabitCategory;
    cadence: HabitCadence;
    iconKey: IconKey;
  }) => Promise<void> | void;
  onCreateGoal: (input: {
    title: string;
    codeTag: string;
    targetValue: number;
    stepValue: number;
    unit: string;
    iconKey: IconKey;
  }) => Promise<void> | void;
}

const SPRING_BTN = { type: 'spring', stiffness: 450, damping: 28 } as const;
const CATEGORIES: HabitCategory[] = ['Deep Work', 'Health', 'Mindfulness', 'Learning', 'Routine'];
const CADENCES: HabitCadence[] = ['Daily', 'Weekdays', 'Weekends'];
const ICONS: IconKey[] = ['focus', 'flame', 'droplet', 'book', 'sun', 'bolt', 'heart'];

export function InsightsDrawer({
  payload,
  habits,
  goals,
  signals,
  onClose,
  onSwitchPayload,
  onToggleHabit,
  onDeleteHabit,
  onStepGoal,
  onDeleteGoal,
  onCreateHabit,
  onCreateGoal,
}: InsightsDrawerProps) {
  const [createMode, setCreateMode] = useState<'habit' | 'goal'>('habit');
  const [formError, setFormError] = useState<string | null>(null);

  // Habit fields
  const [habitName, setHabitName] = useState('');
  const [habitCode, setHabitCode] = useState('HAB-07 · 09:00');
  const [habitCategory, setHabitCategory] = useState<HabitCategory>('Deep Work');
  const [habitCadence, setHabitCadence] = useState<HabitCadence>('Daily');
  const [habitIcon, setHabitIcon] = useState<IconKey>('focus');

  // Goal fields
  const [goalTitle, setGoalTitle] = useState('');
  const [goalCode, setGoalCode] = useState('GOL-05');
  const [goalTarget, setGoalTarget] = useState('30');
  const [goalStep, setGoalStep] = useState('5');
  const [goalUnit, setGoalUnit] = useState('min');
  const [goalIcon, setGoalIcon] = useState<IconKey>('sun');

  useEffect(() => {
    if (payload?.kind === 'create') {
      setCreateMode(payload.mode);
      setFormError(null);
    }
  }, [payload]);

  const activeHabit =
    payload?.kind === 'habit' ? habits.find((h) => h.id === payload.habitId) ?? null : null;
  const activeGoal =
    payload?.kind === 'goal' ? goals.find((g) => g.id === payload.goalId) ?? null : null;

  const queryAnswer =
    payload?.kind === 'insights'
      ? answerCoachQuery(payload.query ?? '', habits, goals, signals)
      : null;

  const handleSubmitCreate = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (createMode === 'habit') {
      const result = validateHabitInput({
        name: habitName,
        codeLabel: habitCode,
        category: habitCategory,
        cadence: habitCadence,
        iconKey: habitIcon,
      });
      if (result.ok === false) {
        setFormError(result.error);
        return;
      }
      await onCreateHabit(result.value);
      setHabitName('');
      onClose();
      return;
    }

    const result = validateDailyGoalInput({
      title: goalTitle,
      codeTag: goalCode,
      targetValue: Number(goalTarget),
      stepValue: Number(goalStep),
      unit: goalUnit,
      iconKey: goalIcon,
    });
    if (result.ok === false) {
      setFormError(result.error);
      return;
    }
    await onCreateGoal(result.value);
    setGoalTitle('');
    onClose();
  };

  return (
    <AnimatePresence>
      {payload && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Sonos Habit & Goal Details"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-end bg-black/65 backdrop-blur-xs"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="h-full w-full max-w-[430px] border-l border-white/10 bg-[#0F0B10] p-6 shadow-[-16px_0_48px_rgba(14,6,13,0.75)] flex flex-col justify-between overflow-y-auto"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                <div className="flex items-center gap-2 text-[#EFEAEF]">
                  <Sparkles className="h-4 w-4 text-[#C494B2]" />
                  <span className="text-[15px] font-medium">
                    {payload.kind === 'insights'
                      ? 'Daily Plan & Coach'
                      : payload.kind === 'create'
                        ? createMode === 'habit'
                          ? 'Create Habit'
                          : 'Create Daily Goal'
                        : payload.kind === 'habit'
                          ? activeHabit?.name ?? 'Habit Details'
                          : payload.kind === 'goal'
                            ? activeGoal?.title ?? 'Goal Details'
                            : `Consistency · ${payload.point.dateLabel}`}
                  </span>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  transition={SPRING_BTN}
                  onClick={onClose}
                  aria-label="Close panel"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#CFC8CE] hover:text-white hover:border-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>

              {/* Insights / Daily Plan */}
              {payload.kind === 'insights' && queryAnswer && (
                <div className="mt-5 space-y-4">
                  <div className="helios-decisions-card rounded-2xl p-4">
                    <div className="text-[14px] font-medium text-white">{queryAnswer.headline}</div>
                    <p className="helios-hang-quote mt-1.5 text-[12.5px] leading-relaxed text-[#CFC5CD]">
                      “{queryAnswer.body}”
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSwitchPayload({ kind: 'create', mode: 'habit' })}
                      className="helios-pill-active flex-1 rounded-full py-2 text-[12px] font-medium text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
                    >
                      + New Habit
                    </button>
                    <button
                      type="button"
                      onClick={() => onSwitchPayload({ kind: 'create', mode: 'goal' })}
                      className="helios-pill-idle flex-1 rounded-full py-2 text-[12px] font-medium text-[#EFEAEF] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
                    >
                      + New Daily Goal
                    </button>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-[12.5px] font-medium text-[#B0A7AF]">Rhythm Signals</h3>
                    {signals.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-medium text-[#EFEAEF]">
                            {item.title}
                          </span>
                          <span className="helios-num text-[11.5px] font-medium text-[#C89AB8] whitespace-nowrap">
                            {item.metric}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[12px] leading-relaxed text-[#ABA2AA]">
                          {item.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Create Habit / Goal Form */}
              {payload.kind === 'create' && (
                <form onSubmit={handleSubmitCreate} className="mt-5 space-y-4">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCreateMode('habit');
                        setFormError(null);
                      }}
                      className={`flex-1 rounded-full py-1.5 text-[12px] font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9] ${
                        createMode === 'habit'
                          ? 'helios-pill-active text-white'
                          : 'helios-pill-idle text-[#CFC7CE]'
                      }`}
                    >
                      Habit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCreateMode('goal');
                        setFormError(null);
                      }}
                      className={`flex-1 rounded-full py-1.5 text-[12px] font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9] ${
                        createMode === 'goal'
                          ? 'helios-pill-active text-white'
                          : 'helios-pill-idle text-[#CFC7CE]'
                      }`}
                    >
                      Daily Goal
                    </button>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-[#E3727C]/40 bg-[#E3727C]/10 px-3.5 py-2.5 text-[12px] text-[#F5B5BC]"
                    >
                      {formError}
                    </div>
                  )}

                  {createMode === 'habit' ? (
                    <div className="space-y-3.5">
                      <div>
                        <label htmlFor="habit-name-input" className="block text-[12px] text-[#BFB5BD] mb-1">
                          Habit Name
                        </label>
                        <input
                          id="habit-name-input"
                          type="text"
                          value={habitName}
                          onChange={(e) => setHabitName(e.target.value)}
                          placeholder="e.g. Zero Caffeine After 14:00"
                          className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-[13px] text-white placeholder:text-[#8E848D] focus:border-[#C99BB9] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="habit-code-input" className="block text-[12px] text-[#BFB5BD] mb-1">
                            Schedule Tag
                          </label>
                          <input
                            id="habit-code-input"
                            type="text"
                            value={habitCode}
                            onChange={(e) => setHabitCode(e.target.value)}
                            className="helios-code-num w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-[12.5px] text-white focus:border-[#C99BB9] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label htmlFor="habit-cadence-select" className="block text-[12px] text-[#BFB5BD] mb-1">
                            Cadence
                          </label>
                          <select
                            id="habit-cadence-select"
                            value={habitCadence}
                            onChange={(e) => setHabitCadence(e.target.value as HabitCadence)}
                            className="w-full rounded-xl border border-white/15 bg-[#151116] px-3 py-2 text-[12.5px] text-white focus:border-[#C99BB9] focus:outline-none"
                          >
                            {CADENCES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="habit-category-select" className="block text-[12px] text-[#BFB5BD] mb-1">
                          Category
                        </label>
                        <select
                          id="habit-category-select"
                          value={habitCategory}
                          onChange={(e) => setHabitCategory(e.target.value as HabitCategory)}
                          className="w-full rounded-xl border border-white/15 bg-[#151116] px-3 py-2 text-[12.5px] text-white focus:border-[#C99BB9] focus:outline-none"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <span className="block text-[12px] text-[#BFB5BD] mb-1.5">Icon</span>
                        <div className="flex flex-wrap gap-2">
                          {ICONS.map((icon) => (
                            <button
                              key={icon}
                              type="button"
                              onClick={() => setHabitIcon(icon)}
                              aria-label={`Select ${icon} icon`}
                              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9] ${
                                habitIcon === icon
                                  ? 'helios-pill-active text-white'
                                  : 'border-white/15 bg-white/[0.03] text-[#ACA3AB]'
                              }`}
                            >
                              <HabitIcon iconKey={icon} className="h-4 w-4" />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      <div>
                        <label htmlFor="goal-title-input" className="block text-[12px] text-[#BFB5BD] mb-1">
                          Goal Title
                        </label>
                        <input
                          id="goal-title-input"
                          type="text"
                          value={goalTitle}
                          onChange={(e) => setGoalTitle(e.target.value)}
                          placeholder="e.g. Meditation Minutes"
                          className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-[13px] text-white placeholder:text-[#8E848D] focus:border-[#C99BB9] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="goal-code-input" className="block text-[12px] text-[#BFB5BD] mb-1">
                            Code Tag
                          </label>
                          <input
                            id="goal-code-input"
                            type="text"
                            value={goalCode}
                            onChange={(e) => setGoalCode(e.target.value)}
                            className="helios-code-num w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-[12.5px] text-white focus:border-[#C99BB9] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label htmlFor="goal-unit-input" className="block text-[12px] text-[#BFB5BD] mb-1">
                            Unit
                          </label>
                          <input
                            id="goal-unit-input"
                            type="text"
                            value={goalUnit}
                            onChange={(e) => setGoalUnit(e.target.value)}
                            placeholder="min, L, p, h"
                            className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-[12.5px] text-white focus:border-[#C99BB9] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="goal-target-input" className="block text-[12px] text-[#BFB5BD] mb-1">
                            Daily Target
                          </label>
                          <input
                            id="goal-target-input"
                            type="number"
                            step="any"
                            value={goalTarget}
                            onChange={(e) => setGoalTarget(e.target.value)}
                            className="helios-num w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-[12.5px] text-white focus:border-[#C99BB9] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label htmlFor="goal-step-input" className="block text-[12px] text-[#BFB5BD] mb-1">
                            Tap Step (+ / -)
                          </label>
                          <input
                            id="goal-step-input"
                            type="number"
                            step="any"
                            value={goalStep}
                            onChange={(e) => setGoalStep(e.target.value)}
                            className="helios-num w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-[12.5px] text-white focus:border-[#C99BB9] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <span className="block text-[12px] text-[#BFB5BD] mb-1.5">Icon</span>
                        <div className="flex flex-wrap gap-2">
                          {ICONS.map((icon) => (
                            <button
                              key={icon}
                              type="button"
                              onClick={() => setGoalIcon(icon)}
                              aria-label={`Select ${icon} icon`}
                              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9] ${
                                goalIcon === icon
                                  ? 'helios-pill-active text-white'
                                  : 'border-white/15 bg-white/[0.03] text-[#ACA3AB]'
                              }`}
                            >
                              <HabitIcon iconKey={icon} className="h-4 w-4" />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.97 }}
                    transition={SPRING_BTN}
                    className="helios-cta-pill w-full rounded-full py-2.5 text-[12.5px] font-medium text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90"
                  >
                    {createMode === 'habit' ? 'Save Habit' : 'Save Daily Goal'}
                  </motion.button>
                </form>
              )}

              {/* Habit Detail */}
              {payload.kind === 'habit' && activeHabit && (
                <div className="mt-5 space-y-4">
                  <div className="helios-subcard rounded-2xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] text-[#D1A3C2]">
                        <HabitIcon iconKey={activeHabit.iconKey} className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-[15px] font-medium text-white">{activeHabit.name}</div>
                        <div className="helios-code-num text-[11.5px] text-[#9A9098]">
                          {activeHabit.codeLabel}
                        </div>
                      </div>
                    </div>
                    <div className="helios-num text-right">
                      <div className="text-[16px] font-semibold text-white">
                        {activeHabit.streakDays}d streak
                      </div>
                      <div className="text-[12px] font-medium text-[#E4BDD7]">
                        {activeHabit.consistencyPct}% rate
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 text-[12.5px] text-[#BFB6BE] space-y-2">
                    <div className="flex justify-between">
                      <span>Category</span>
                      <span className="text-[#EFEAEF]">{activeHabit.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Cadence</span>
                      <span className="text-[#EFEAEF]">{activeHabit.cadence}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Today&apos;s Status</span>
                      <span className="text-[#E4BDD7]">
                        {activeHabit.completedToday ? 'Completed' : 'Pending check-in'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onToggleHabit(activeHabit.id)}
                      className="helios-cta-pill flex-1 inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-[12.5px] font-medium text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90"
                    >
                      <Check className="h-4 w-4" />
                      <span>
                        {activeHabit.completedToday ? 'Mark Incomplete' : 'Complete Today'}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${activeHabit.name}`}
                      onClick={() => {
                        onDeleteHabit(activeHabit.id);
                        onClose();
                      }}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E3727C]/35 bg-[#E3727C]/10 text-[#F29CA5] hover:bg-[#E3727C]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3727C]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Goal Detail */}
              {payload.kind === 'goal' && activeGoal && (
                <div className="mt-5 space-y-4">
                  <div className="helios-subcard rounded-2xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] text-[#D1A3C2]">
                        <HabitIcon iconKey={activeGoal.iconKey} className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-[15px] font-medium text-white">{activeGoal.title}</div>
                        <div className="helios-code-num text-[11.5px] text-[#9A9098]">
                          {activeGoal.codeTag}
                        </div>
                      </div>
                    </div>
                    <div className="helios-num text-right">
                      <div className="text-[16px] font-semibold text-white">
                        {formatGoalValue(activeGoal.currentValue)} /{' '}
                        {formatGoalValue(activeGoal.targetValue)}
                        {activeGoal.unit}
                      </div>
                      <div className="text-[12px] font-medium text-[#E4BDD7]">
                        {getGoalProgressPct(activeGoal)}% complete
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onStepGoal(activeGoal.id, -1)}
                      className="helios-pill-idle flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-[12.5px] font-medium text-[#EFEAEF] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                      <span>
                        -{activeGoal.stepValue}
                        {activeGoal.unit}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onStepGoal(activeGoal.id, 1)}
                      className="helios-cta-pill flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-[12.5px] font-medium text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>
                        +{activeGoal.stepValue}
                        {activeGoal.unit}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${activeGoal.title}`}
                      onClick={() => {
                        onDeleteGoal(activeGoal.id);
                        onClose();
                      }}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E3727C]/35 bg-[#E3727C]/10 text-[#F29CA5] hover:bg-[#E3727C]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3727C]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Chart Point */}
              {payload.kind === 'chartPoint' && (
                <div className="mt-5 space-y-4">
                  <div className="helios-holding-card rounded-2xl p-4">
                    <div className="text-[12px] text-[#A9A0A8]">{payload.point.dateLabel}</div>
                    <div className="helios-num mt-1 text-[24px] font-semibold text-white">
                      {payload.point.tooltipValue}
                    </div>
                    <div className="helios-num mt-1 text-[12.5px] font-medium text-[#E4BDD7]">
                      {payload.point.tooltipPct}
                    </div>
                  </div>
                  <p className="text-[12.5px] leading-relaxed text-[#B5ACB4]">
                    Recorded daily habit and goal completion score ({payload.point.valuePct}%).
                    Inspect any node along the rhythm curve to review consistency peaks.
                  </p>
                </div>
              )}
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.97 }}
              transition={SPRING_BTN}
              onClick={onClose}
              className="mt-6 w-full rounded-full border border-white/15 bg-white/[0.05] py-2.5 text-[12.5px] font-medium text-[#EFEAEF] hover:bg-white/[0.09] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
            >
              Back to Overview
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
