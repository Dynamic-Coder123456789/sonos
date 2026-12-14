import {
  BLUEPRINT_LIMITS,
  type ChartPoint,
  type CoachSignalItem,
  type DailyGoalItem,
  type DailyHistoryEntry,
  type HabitCadence,
  type HabitCategory,
  type HabitFilter,
  type HabitItem,
  type IconKey,
  type LocalBackupPayload,
} from '../data/habitData';

export function calculateDailyMomentum(
  habits: HabitItem[],
  goals: DailyGoalItem[],
): {
  scorePct: number;
  habitsDone: number;
  habitsTotal: number;
  goalsCompleted: number;
  goalsTotal: number;
  longestStreak: number;
  remainingCount: number;
} {
  const activeGoals = goals.filter((g) => g.status === 'active');
  const habitsTotal = habits.length;
  const habitsDone = habits.filter((h) => h.completedToday).length;
  const goalsTotal = activeGoals.length;

  const habitRatio = habitsTotal > 0 ? habitsDone / habitsTotal : 1;
  const goalRatios = activeGoals.map((g) =>
    Math.min(1, Math.max(0, g.currentValue / Math.max(1, g.targetValue))),
  );
  const avgGoalRatio =
    goalRatios.length > 0
      ? goalRatios.reduce((sum, r) => sum + r, 0) / goalRatios.length
      : 1;

  const goalsCompleted = activeGoals.filter((g) => g.currentValue >= g.targetValue).length;
  const totalWeight = (habitsTotal > 0 ? 1 : 0) + (goalsTotal > 0 ? 1 : 0);
  const rawScore =
    totalWeight === 0
      ? 0
      : (((habitsTotal > 0 ? habitRatio : 0) + (goalsTotal > 0 ? avgGoalRatio : 0)) /
          totalWeight) *
        100;

  const longestStreak = habits.reduce((max, h) => Math.max(max, h.streakDays), 0);
  const remainingCount = Math.max(0, habitsTotal - habitsDone) + Math.max(0, goalsTotal - goalsCompleted);

  return {
    scorePct: Math.round(rawScore),
    habitsDone,
    habitsTotal,
    goalsCompleted,
    goalsTotal,
    longestStreak,
    remainingCount,
  };
}

export function filterHabits(
  habits: HabitItem[],
  filter: HabitFilter,
  query = '',
  limitCount = 4,
): HabitItem[] {
  const q = query.trim().toLowerCase();
  let list = habits.filter((h) => {
    if (!q) return true;
    return (
      h.name.toLowerCase().includes(q) ||
      h.codeLabel.toLowerCase().includes(q) ||
      h.category.toLowerCase().includes(q)
    );
  });

  if (filter === 'On Track') {
    list = list
      .filter((h) => h.completedToday || h.consistencyPct >= 85)
      .sort((a, b) => Number(b.completedToday) - Number(a.completedToday) || b.streakDays - a.streakDays);
  } else if (filter === 'Due Now') {
    const due = list
      .filter((h) => !h.completedToday)
      .sort((a, b) => a.priorityRank - b.priorityRank);
    list = due.length > 0 ? due : [...list].sort((a, b) => a.priorityRank - b.priorityRank);
  } else {
    list = [...list].sort((a, b) => a.priorityRank - b.priorityRank);
  }

  return q ? list : list.slice(0, limitCount);
}

export function applyHabitToggle(habit: HabitItem): HabitItem {
  const nextCompleted = !habit.completedToday;
  const nextStreak = nextCompleted
    ? habit.streakDays + 1
    : Math.max(0, habit.streakDays - 1);
  const nextPct = nextCompleted
    ? Math.min(100, habit.consistencyPct + 2)
    : Math.max(0, habit.consistencyPct - 2);

  return {
    ...habit,
    completedToday: nextCompleted,
    streakDays: nextStreak,
    consistencyPct: nextPct,
  };
}

export function stepDailyGoal(goal: DailyGoalItem, deltaMultiplier = 1): DailyGoalItem {
  if (goal.status === 'archived') return goal;
  const nextRaw = goal.currentValue + goal.stepValue * deltaMultiplier;
  const clamped = Math.min(goal.targetValue * 2, Math.max(0, Number(nextRaw.toFixed(2))));
  return {
    ...goal,
    currentValue: clamped,
  };
}

export function formatGoalValue(val: number): string {
  return Number.isInteger(val) ? String(val) : val.toFixed(val % 0.25 === 0 && val % 0.5 !== 0 ? 2 : 1);
}

export function getGoalProgressPct(goal: DailyGoalItem): number {
  if (goal.targetValue <= 0) return 0;
  return Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100));
}

export function validateHabitInput(input: {
  name: string;
  codeLabel: string;
  category: HabitCategory;
  cadence: HabitCadence;
  iconKey: IconKey;
}): { ok: true; value: typeof input } | { ok: false; error: string } {
  const name = input.name.trim();
  const codeLabel = input.codeLabel.trim();

  if (name.length < 1 || name.length > BLUEPRINT_LIMITS.habitNameMax) {
    return {
      ok: false,
      error: `Habit name must be 1–${BLUEPRINT_LIMITS.habitNameMax} characters.`,
    };
  }
  if (
    codeLabel.length < BLUEPRINT_LIMITS.habitCodeMin ||
    codeLabel.length > BLUEPRINT_LIMITS.habitCodeMax
  ) {
    return {
      ok: false,
      error: `Habit code must be ${BLUEPRINT_LIMITS.habitCodeMin}–${BLUEPRINT_LIMITS.habitCodeMax} characters.`,
    };
  }
  return {
    ok: true,
    value: {
      name,
      codeLabel,
      category: input.category,
      cadence: input.cadence,
      iconKey: input.iconKey,
    },
  };
}

export function validateDailyGoalInput(input: {
  title: string;
  codeTag: string;
  targetValue: number;
  stepValue: number;
  unit: string;
  iconKey: IconKey;
}): { ok: true; value: typeof input } | { ok: false; error: string } {
  const title = input.title.trim();
  const codeTag = input.codeTag.trim().toUpperCase();
  const unit = input.unit.trim();

  if (title.length < 1 || title.length > BLUEPRINT_LIMITS.goalTitleMax) {
    return {
      ok: false,
      error: `Goal title must be 1–${BLUEPRINT_LIMITS.goalTitleMax} characters.`,
    };
  }
  if (
    codeTag.length < BLUEPRINT_LIMITS.goalCodeMin ||
    codeTag.length > BLUEPRINT_LIMITS.goalCodeMax
  ) {
    return {
      ok: false,
      error: `Code tag must be ${BLUEPRINT_LIMITS.goalCodeMin}–${BLUEPRINT_LIMITS.goalCodeMax} characters.`,
    };
  }
  if (
    !Number.isFinite(input.targetValue) ||
    input.targetValue < BLUEPRINT_LIMITS.goalMinTarget ||
    input.targetValue > BLUEPRINT_LIMITS.goalMaxTarget
  ) {
    return {
      ok: false,
      error: `Target must be between ${BLUEPRINT_LIMITS.goalMinTarget} and ${BLUEPRINT_LIMITS.goalMaxTarget}.`,
    };
  }
  if (
    !Number.isFinite(input.stepValue) ||
    input.stepValue <= 0 ||
    input.stepValue > BLUEPRINT_LIMITS.goalMaxStep
  ) {
    return {
      ok: false,
      error: `Step must be greater than 0 and up to ${BLUEPRINT_LIMITS.goalMaxStep}.`,
    };
  }
  if (unit.length < 1 || unit.length > BLUEPRINT_LIMITS.goalUnitMax) {
    return {
      ok: false,
      error: `Unit must be 1–${BLUEPRINT_LIMITS.goalUnitMax} characters.`,
    };
  }
  return {
    ok: true,
    value: {
      title,
      codeTag,
      targetValue: Number(input.targetValue),
      stepValue: Number(input.stepValue),
      unit,
      iconKey: input.iconKey,
    },
  };
}

/**
 * Archives today's momentum snapshot into history and resets daily completion/goal progress for a fresh day.
 */
export function advanceToNewDay(
  habits: HabitItem[],
  goals: DailyGoalItem[],
  history: DailyHistoryEntry[],
  dateKey: string,
): {
  habits: HabitItem[];
  goals: DailyGoalItem[];
  history: DailyHistoryEntry[];
} {
  const summary = calculateDailyMomentum(habits, goals);
  const entry: DailyHistoryEntry = {
    dateKey,
    scorePct: summary.scorePct,
    habitsDone: summary.habitsDone,
    habitsTotal: summary.habitsTotal,
    goalsDone: summary.goalsCompleted,
    goalsTotal: summary.goalsTotal,
  };

  const nextHistory = [
    ...history.filter((item) => item.dateKey !== dateKey),
    entry,
  ].slice(-365);

  const nextHabits = habits.map((h) => ({
    ...h,
    streakDays: h.completedToday ? h.streakDays : 0,
    completedToday: false,
  }));

  const nextGoals = goals.map((g) => ({
    ...g,
    currentValue: 0,
  }));

  return {
    habits: nextHabits,
    goals: nextGoals,
    history: nextHistory,
  };
}

const SAFE_AVATAR_DATA_URL_RE =
  /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

export function sanitizeAvatarDataUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed.length > 450_000) return null;
  return SAFE_AVATAR_DATA_URL_RE.test(trimmed) ? trimmed : null;
}

export function serializeBackupPayload(
  profileName: string,
  habits: HabitItem[],
  goals: DailyGoalItem[],
  history: DailyHistoryEntry[],
  profileAvatar: string | null = null,
): string {
  const payload: LocalBackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    profileName,
    profileAvatar: sanitizeAvatarDataUrl(profileAvatar),
    habits,
    goals,
    history,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseAndValidateBackupPayload(
  rawJson: string,
): { ok: true; data: LocalBackupPayload } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson) as Partial<LocalBackupPayload>;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return { ok: false, error: 'Invalid backup file format (expected Sonos Habits v1 JSON).' };
    }
    if (!Array.isArray(parsed.habits) || !Array.isArray(parsed.goals)) {
      return { ok: false, error: 'Backup file is missing habits or daily goals lists.' };
    }

    const safeProfileName =
      typeof parsed.profileName === 'string' && parsed.profileName.trim().length > 0
        ? parsed.profileName.trim().slice(0, BLUEPRINT_LIMITS.displayNameMax)
        : 'Nadia Rachel';

    const safeHabits: HabitItem[] = parsed.habits
      .filter((h): h is HabitItem => Boolean(h && typeof h.id === 'string' && typeof h.name === 'string'))
      .slice(0, 50)
      .map((h, idx) => ({
        id: h.id.slice(0, BLUEPRINT_LIMITS.idMaxLength),
        ownerId: 'local',
        name: h.name.trim().slice(0, BLUEPRINT_LIMITS.habitNameMax) || `Habit ${idx + 1}`,
        codeLabel: (typeof h.codeLabel === 'string' ? h.codeLabel : `HAB-0${idx + 1}`).slice(0, BLUEPRINT_LIMITS.habitCodeMax),
        category: h.category ?? 'Routine',
        iconKey: h.iconKey ?? 'focus',
        cadence: h.cadence ?? 'Daily',
        completedToday: Boolean(h.completedToday),
        streakDays: Math.max(0, Math.min(3650, Math.round(Number(h.streakDays) || 0))),
        consistencyPct: Math.max(0, Math.min(100, Math.round(Number(h.consistencyPct) || 0))),
        priorityRank: Math.max(1, Math.round(Number(h.priorityRank) || idx + 1)),
      }));

    const safeGoals: DailyGoalItem[] = parsed.goals
      .filter((g): g is DailyGoalItem => Boolean(g && typeof g.id === 'string' && typeof g.title === 'string'))
      .slice(0, 50)
      .map((g, idx) => ({
        id: g.id.slice(0, BLUEPRINT_LIMITS.idMaxLength),
        ownerId: 'local',
        title: g.title.trim().slice(0, BLUEPRINT_LIMITS.goalTitleMax) || `Goal ${idx + 1}`,
        codeTag: (typeof g.codeTag === 'string' ? g.codeTag : `GOL-0${idx + 1}`).slice(0, BLUEPRINT_LIMITS.goalCodeMax),
        iconKey: g.iconKey ?? 'focus',
        currentValue: Math.max(0, Number(g.currentValue) || 0),
        targetValue: Math.max(1, Number(g.targetValue) || 1),
        stepValue: Math.max(0.1, Number(g.stepValue) || 1),
        unit: (typeof g.unit === 'string' && g.unit.trim() ? g.unit.trim() : 'x').slice(0, BLUEPRINT_LIMITS.goalUnitMax),
        status: g.status === 'archived' ? 'archived' : 'active',
      }));

    const safeHistory: DailyHistoryEntry[] = Array.isArray(parsed.history)
      ? parsed.history
          .filter((e): e is DailyHistoryEntry => Boolean(e && typeof e.dateKey === 'string'))
          .slice(-365)
      : [];

    return {
      ok: true,
      data: {
        version: 1,
        exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
        profileName: safeProfileName,
        profileAvatar: sanitizeAvatarDataUrl(parsed.profileAvatar),
        habits: safeHabits,
        goals: safeGoals,
        history: safeHistory,
      },
    };
  } catch {
    return { ok: false, error: 'Could not parse JSON backup file.' };
  }
}

/**
 * Converts normalized chart points into smooth SVG cubic bezier path and area path.
 */
export function buildSmoothChartPaths(
  points: ChartPoint[],
  width: number,
  height: number,
  minScale: number,
  maxScale: number,
  padTop = 10,
  padBottom = 8,
): {
  coords: Array<{ x: number; y: number; point: ChartPoint }>;
  linePath: string;
  areaPath: string;
} {
  if (points.length === 0) {
    return { coords: [], linePath: '', areaPath: '' };
  }

  const usableHeight = Math.max(1, height - padTop - padBottom);
  const coords = points.map((point) => {
    const x = point.xIndex * width;
    const clamped = Math.min(maxScale, Math.max(minScale, point.valuePct));
    const ratio = (clamped - minScale) / Math.max(1, maxScale - minScale);
    const y = padTop + (1 - ratio) * usableHeight;
    return { x, y, point };
  });

  if (coords.length === 1) {
    const p = coords[0];
    return {
      coords,
      linePath: `M ${p.x.toFixed(2)} ${p.y.toFixed(2)}`,
      areaPath: `M ${p.x.toFixed(2)} ${height} L ${p.x.toFixed(2)} ${p.y.toFixed(2)} L ${p.x.toFixed(2)} ${height} Z`,
    };
  }

  let linePath = `M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`;
  const tension = 0.25;

  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i === 0 ? i : i - 1];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[i + 2 < coords.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;

    linePath += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }

  const first = coords[0];
  const last = coords[coords.length - 1];
  const areaPath = `${linePath} L ${last.x.toFixed(2)} ${height.toFixed(2)} L ${first.x.toFixed(2)} ${height.toFixed(2)} Z`;

  return { coords, linePath, areaPath };
}

export function answerCoachQuery(
  query: string,
  habits: HabitItem[],
  goals: DailyGoalItem[],
  signals: CoachSignalItem[],
): { headline: string; body: string } {
  const q = query.trim().toLowerCase();
  const summary = calculateDailyMomentum(habits, goals);

  if (!q) {
    const nextHabit = habits.find((h) => !h.completedToday);
    return {
      headline:
        summary.remainingCount === 0
          ? 'All Daily Targets Locked In'
          : `${summary.remainingCount} Targets Left Today`,
      body: nextHabit
        ? `Prioritize “${nextHabit.name}” (${nextHabit.streakDays}d streak) next to push daily momentum past ${Math.min(100, summary.scorePct + 12)}%.`
        : signals[0]?.summary ?? 'Keep your streaks unbroken through midnight.',
    };
  }

  const matchedHabit = habits.find(
    (h) =>
      h.name.toLowerCase().includes(q) ||
      h.category.toLowerCase().includes(q) ||
      h.codeLabel.toLowerCase().includes(q),
  );
  if (matchedHabit) {
    return {
      headline: `${matchedHabit.name} · ${matchedHabit.streakDays}d Streak`,
      body: `${matchedHabit.completedToday ? 'Completed today.' : 'Due today.'} Consistency holds at ${matchedHabit.consistencyPct}% on a ${matchedHabit.cadence.toLowerCase()} cadence.`,
    };
  }

  const matchedGoal = goals.find(
    (g) => g.title.toLowerCase().includes(q) || g.codeTag.toLowerCase().includes(q),
  );
  if (matchedGoal) {
    const pct = getGoalProgressPct(matchedGoal);
    return {
      headline: `${matchedGoal.title} (${matchedGoal.codeTag})`,
      body: `Currently at ${formatGoalValue(matchedGoal.currentValue)} / ${formatGoalValue(matchedGoal.targetValue)}${matchedGoal.unit} (${pct}%). Each check-in logs +${matchedGoal.stepValue}${matchedGoal.unit}.`,
    };
  }

  return {
    headline: `Daily Plan Focus · ${summary.scorePct}% Momentum`,
    body: `${summary.habitsDone} of ${summary.habitsTotal} habits and ${summary.goalsCompleted} of ${summary.goalsTotal} daily goals are complete. Longest active streak: ${summary.longestStreak} days.`,
  };
}
