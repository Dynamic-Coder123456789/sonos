export type NavSection =
  | 'Overview'
  | 'Habits'
  | 'Goals'
  | 'Analytics'
  | 'Streaks'
  | 'Settings'
  | 'Support';

export type WorkspaceTab = 'Today' | 'Focus' | 'Routines';

export type HabitFilter = 'All' | 'On Track' | 'Due Now';

export type ScorePeriod = 'Today' | '7D' | '30D' | '1Y';

export type ChartTimeframe = '1D' | '1W' | '1M' | '6M' | '1Y';

export type HabitCategory = 'Deep Work' | 'Health' | 'Mindfulness' | 'Learning' | 'Routine';

export type HabitCadence = 'Daily' | 'Weekdays' | 'Weekends';

export type IconKey = 'focus' | 'flame' | 'droplet' | 'book' | 'sun' | 'bolt' | 'heart';

/**
 * Validation constants synchronized verbatim with firebase-blueprint.json
 * and firestore.rules volumetric bounds.
 */
export const BLUEPRINT_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMaxLength: 128,
  habitNameMax: 64,
  habitCodeMax: 24,
  habitCodeMin: 2,
  goalTitleMax: 48,
  goalCodeMax: 16,
  goalCodeMin: 2,
  goalUnitMax: 16,
  goalMaxTarget: 100000,
  goalMinTarget: 1,
  goalMaxStep: 1000,
  displayNameMax: 80,
} as const;

export interface HabitItem {
  id: string;
  ownerId: string;
  name: string;
  codeLabel: string;
  category: HabitCategory;
  iconKey: IconKey;
  cadence: HabitCadence;
  completedToday: boolean;
  streakDays: number;
  consistencyPct: number;
  priorityRank: number;
}

export interface DailyGoalItem {
  id: string;
  ownerId: string;
  title: string;
  codeTag: string;
  iconKey: IconKey;
  currentValue: number;
  targetValue: number;
  stepValue: number;
  unit: string;
  status: 'active' | 'archived';
}

export interface ChartPoint {
  id: string;
  xIndex: number; // 0..1 normalized across chart width
  valuePct: number; // 0..100 completion consistency %
  dateLabel: string;
  tooltipValue: string;
  tooltipPct: string;
  isPositive: boolean;
  monthLabel?: string;
}

export interface TimeframeSeries {
  timeframe: ChartTimeframe;
  yTicks: string[];
  minScale: number;
  maxScale: number;
  xLabels: string[];
  defaultSelectedIndex: number;
  points: ChartPoint[];
}

export interface CoachSignalItem {
  id: string;
  title: string;
  summary: string;
  metric: string;
  category: 'Streak' | 'Focus' | 'Balance';
}

export interface DailyHistoryEntry {
  dateKey: string; // YYYY-MM-DD
  scorePct: number;
  habitsDone: number;
  habitsTotal: number;
  goalsDone: number;
  goalsTotal: number;
}

export interface LocalBackupPayload {
  version: 1;
  exportedAt: string;
  profileName: string;
  profileAvatar?: string | null;
  habits: HabitItem[];
  goals: DailyGoalItem[];
  history: DailyHistoryEntry[];
}

export const HISTORICAL_SCORE_BY_PERIOD: Record<
  Exclude<ScorePeriod, 'Today'>,
  { scorePct: number; subtitle: string }
> = {
  '7D': { scorePct: 86, subtitle: '+4% vs prior week' },
  '30D': { scorePct: 82, subtitle: '25 of 30 green days' },
  '1Y': { scorePct: 79, subtitle: '288 active check-ins' },
};

export const INITIAL_HABITS: HabitItem[] = [
  {
    id: 'hab-deep-work',
    ownerId: 'local',
    name: 'Deep Work Block',
    codeLabel: 'HAB-01 · 08:30',
    category: 'Deep Work',
    iconKey: 'focus',
    cadence: 'Weekdays',
    completedToday: true,
    streakDays: 18,
    consistencyPct: 94,
    priorityRank: 1,
  },
  {
    id: 'hab-mobility',
    ownerId: 'local',
    name: 'Morning Mobility',
    codeLabel: 'HAB-02 · 07:00',
    category: 'Health',
    iconKey: 'flame',
    cadence: 'Daily',
    completedToday: true,
    streakDays: 14,
    consistencyPct: 91,
    priorityRank: 2,
  },
  {
    id: 'hab-reading',
    ownerId: 'local',
    name: 'Evening Reading',
    codeLabel: 'HAB-03 · 21:00',
    category: 'Learning',
    iconKey: 'book',
    cadence: 'Daily',
    completedToday: false,
    streakDays: 9,
    consistencyPct: 84,
    priorityRank: 3,
  },
  {
    id: 'hab-mindful',
    ownerId: 'local',
    name: 'Breathwork Reset',
    codeLabel: 'HAB-04 · 13:30',
    category: 'Mindfulness',
    iconKey: 'sun',
    cadence: 'Daily',
    completedToday: false,
    streakDays: 11,
    consistencyPct: 88,
    priorityRank: 4,
  },
  {
    id: 'hab-inbox-zero',
    ownerId: 'local',
    name: 'Shutdown Ritual',
    codeLabel: 'HAB-05 · 18:00',
    category: 'Routine',
    iconKey: 'bolt',
    cadence: 'Weekdays',
    completedToday: true,
    streakDays: 7,
    consistencyPct: 79,
    priorityRank: 5,
  },
  {
    id: 'hab-cardio',
    ownerId: 'local',
    name: 'Zone 2 Cardio',
    codeLabel: 'HAB-06 · 17:30',
    category: 'Health',
    iconKey: 'heart',
    cadence: 'Daily',
    completedToday: false,
    streakDays: 5,
    consistencyPct: 73,
    priorityRank: 6,
  },
];

export const INITIAL_DAILY_GOALS: DailyGoalItem[] = [
  {
    id: 'goal-focus',
    ownerId: 'local',
    title: 'Focus Hours',
    codeTag: 'FOC-01',
    iconKey: 'focus',
    currentValue: 3.5,
    targetValue: 4,
    stepValue: 0.5,
    unit: 'h',
    status: 'active',
  },
  {
    id: 'goal-hydration',
    ownerId: 'local',
    title: 'Hydration',
    codeTag: 'HYD-02',
    iconKey: 'droplet',
    currentValue: 2.0,
    targetValue: 2.5,
    stepValue: 0.25,
    unit: 'L',
    status: 'active',
  },
  {
    id: 'goal-pages',
    ownerId: 'local',
    title: 'Pages Read',
    codeTag: 'RDG-03',
    iconKey: 'book',
    currentValue: 20,
    targetValue: 30,
    stepValue: 5,
    unit: 'p',
    status: 'active',
  },
  {
    id: 'goal-steps',
    ownerId: 'local',
    title: 'Daily Steps',
    codeTag: 'STP-04',
    iconKey: 'flame',
    currentValue: 8.0,
    targetValue: 10,
    stepValue: 1,
    unit: 'k',
    status: 'active',
  },
];

export const CHART_SERIES_BY_TIMEFRAME: Record<ChartTimeframe, TimeframeSeries> = {
  '1Y': {
    timeframe: '1Y',
    yTicks: ['100%', '75%', '50%', '25%', '0%'],
    minScale: 0,
    maxScale: 100,
    xLabels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    defaultSelectedIndex: 15,
    points: [
      { id: 'jan-1', xIndex: 0.0, valuePct: 92, dateLabel: '1st Jan 2025', tooltipValue: '92% Done', tooltipPct: '+18% streak', isPositive: true, monthLabel: 'Jan' },
      { id: 'jan-2', xIndex: 0.032, valuePct: 84, dateLabel: '12th Jan 2025', tooltipValue: '84% Done', tooltipPct: '+12% streak', isPositive: true },
      { id: 'jan-3', xIndex: 0.062, valuePct: 76, dateLabel: '24th Jan 2025', tooltipValue: '76% Done', tooltipPct: '+9% streak', isPositive: true },
      { id: 'feb-1', xIndex: 0.09, valuePct: 79, dateLabel: '2nd Feb 2025', tooltipValue: '79% Done', tooltipPct: '+11% streak', isPositive: true, monthLabel: 'Feb' },
      { id: 'feb-2', xIndex: 0.122, valuePct: 64, dateLabel: '14th Feb 2025', tooltipValue: '64% Done', tooltipPct: '+5% streak', isPositive: true },
      { id: 'feb-3', xIndex: 0.155, valuePct: 68, dateLabel: '26th Feb 2025', tooltipValue: '68% Done', tooltipPct: '+7% streak', isPositive: true },
      { id: 'mar-1', xIndex: 0.184, valuePct: 75, dateLabel: '4th Mar 2025', tooltipValue: '75% Done', tooltipPct: '+10% streak', isPositive: true, monthLabel: 'Mar' },
      { id: 'mar-2', xIndex: 0.22, valuePct: 74, dateLabel: '16th Mar 2025', tooltipValue: '74% Done', tooltipPct: '+10% streak', isPositive: true },
      { id: 'mar-3', xIndex: 0.25, valuePct: 71, dateLabel: '28th Mar 2025', tooltipValue: '71% Done', tooltipPct: '+8% streak', isPositive: true },
      { id: 'apr-1', xIndex: 0.275, valuePct: 66, dateLabel: '6th Apr 2025', tooltipValue: '66% Done', tooltipPct: '+6% streak', isPositive: true, monthLabel: 'Apr' },
      { id: 'apr-2', xIndex: 0.315, valuePct: 72, dateLabel: '18th Apr 2025', tooltipValue: '72% Done', tooltipPct: '+9% streak', isPositive: true },
      { id: 'apr-3', xIndex: 0.345, valuePct: 71, dateLabel: '29th Apr 2025', tooltipValue: '71% Done', tooltipPct: '+8% streak', isPositive: true },
      { id: 'may-1', xIndex: 0.37, valuePct: 67, dateLabel: '5th May 2025', tooltipValue: '67% Done', tooltipPct: '+7% streak', isPositive: true, monthLabel: 'May' },
      { id: 'may-2', xIndex: 0.405, valuePct: 77, dateLabel: '16th May 2025', tooltipValue: '77% Done', tooltipPct: '+12% streak', isPositive: true },
      { id: 'may-3', xIndex: 0.435, valuePct: 72, dateLabel: '26th May 2025', tooltipValue: '72% Done', tooltipPct: '+10% streak', isPositive: true },
      { id: 'jun-1', xIndex: 0.456, valuePct: 78, dateLabel: '1st Jun 2025', tooltipValue: '78% Done', tooltipPct: '+15% streak', isPositive: true, monthLabel: 'Jun' },
      { id: 'jun-2', xIndex: 0.486, valuePct: 82, dateLabel: '14th Jun 2025', tooltipValue: '82% Done', tooltipPct: '+14% streak', isPositive: true },
      { id: 'jun-3', xIndex: 0.514, valuePct: 75, dateLabel: '25th Jun 2025', tooltipValue: '75% Done', tooltipPct: '+11% streak', isPositive: true },
      { id: 'jul-1', xIndex: 0.545, valuePct: 80, dateLabel: '4th Jul 2025', tooltipValue: '80% Done', tooltipPct: '+13% streak', isPositive: true, monthLabel: 'Jul' },
      { id: 'jul-2', xIndex: 0.568, valuePct: 78, dateLabel: '16th Jul 2025', tooltipValue: '78% Done', tooltipPct: '+12% streak', isPositive: true },
      { id: 'jul-3', xIndex: 0.59, valuePct: 89, dateLabel: '28th Jul 2025', tooltipValue: '89% Done', tooltipPct: '+17% streak', isPositive: true },
      { id: 'aug-1', xIndex: 0.625, valuePct: 92, dateLabel: '8th Aug 2025', tooltipValue: '92% Done', tooltipPct: '+19% streak', isPositive: true, monthLabel: 'Aug' },
      { id: 'aug-2', xIndex: 0.652, valuePct: 90, dateLabel: '22nd Aug 2025', tooltipValue: '90% Done', tooltipPct: '+17% streak', isPositive: true },
      { id: 'sep-1', xIndex: 0.682, valuePct: 68, dateLabel: '5th Sep 2025', tooltipValue: '68% Done', tooltipPct: '+8% streak', isPositive: true, monthLabel: 'Sep' },
      { id: 'sep-2', xIndex: 0.715, valuePct: 72, dateLabel: '16th Sep 2025', tooltipValue: '72% Done', tooltipPct: '+9% streak', isPositive: true },
      { id: 'sep-3', xIndex: 0.742, valuePct: 64, dateLabel: '28th Sep 2025', tooltipValue: '64% Done', tooltipPct: '+6% streak', isPositive: true },
      { id: 'oct-1', xIndex: 0.77, valuePct: 66, dateLabel: '3rd Oct 2025', tooltipValue: '66% Done', tooltipPct: '+7% streak', isPositive: true, monthLabel: 'Oct' },
      { id: 'oct-2', xIndex: 0.785, valuePct: 58, dateLabel: '14th Oct 2025', tooltipValue: '58% Done', tooltipPct: '+4% streak', isPositive: true },
      { id: 'oct-3', xIndex: 0.822, valuePct: 62, dateLabel: '26th Oct 2025', tooltipValue: '62% Done', tooltipPct: '+6% streak', isPositive: true },
      { id: 'nov-1', xIndex: 0.855, valuePct: 69, dateLabel: '4th Nov 2025', tooltipValue: '69% Done', tooltipPct: '+8% streak', isPositive: true, monthLabel: 'Nov' },
      { id: 'nov-2', xIndex: 0.885, valuePct: 66, dateLabel: '16th Nov 2025', tooltipValue: '66% Done', tooltipPct: '+7% streak', isPositive: true },
      { id: 'nov-3', xIndex: 0.918, valuePct: 74, dateLabel: '27th Nov 2025', tooltipValue: '74% Done', tooltipPct: '+10% streak', isPositive: true },
      { id: 'dec-1', xIndex: 0.942, valuePct: 78, dateLabel: '4th Dec 2025', tooltipValue: '78% Done', tooltipPct: '+12% streak', isPositive: true, monthLabel: 'Dec' },
      { id: 'dec-2', xIndex: 0.975, valuePct: 81, dateLabel: '15th Dec 2025', tooltipValue: '81% Done', tooltipPct: '+13% streak', isPositive: true },
      { id: 'dec-3', xIndex: 1.0, valuePct: 84, dateLabel: '28th Dec 2025', tooltipValue: '84% Done', tooltipPct: '+14% streak', isPositive: true },
    ],
  },
  '6M': {
    timeframe: '6M',
    yTicks: ['100%', '75%', '50%', '25%', '0%'],
    minScale: 0,
    maxScale: 100,
    xLabels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    defaultSelectedIndex: 2,
    points: [
      { id: '6m-1', xIndex: 0.0, valuePct: 76, dateLabel: '1st Jul 2025', tooltipValue: '76% Done', tooltipPct: '+11% streak', isPositive: true },
      { id: '6m-2', xIndex: 0.16, valuePct: 88, dateLabel: '24th Jul 2025', tooltipValue: '88% Done', tooltipPct: '+16% streak', isPositive: true },
      { id: '6m-3', xIndex: 0.32, valuePct: 92, dateLabel: '15th Aug 2025', tooltipValue: '92% Done', tooltipPct: '+19% streak', isPositive: true },
      { id: '6m-4', xIndex: 0.48, valuePct: 71, dateLabel: '10th Sep 2025', tooltipValue: '71% Done', tooltipPct: '+9% streak', isPositive: true },
      { id: '6m-5', xIndex: 0.66, valuePct: 64, dateLabel: '14th Oct 2025', tooltipValue: '64% Done', tooltipPct: '+6% streak', isPositive: true },
      { id: '6m-6', xIndex: 0.83, valuePct: 74, dateLabel: '18th Nov 2025', tooltipValue: '74% Done', tooltipPct: '+10% streak', isPositive: true },
      { id: '6m-7', xIndex: 1.0, valuePct: 84, dateLabel: '14th Dec 2025', tooltipValue: '84% Done', tooltipPct: '+14% streak', isPositive: true },
    ],
  },
  '1M': {
    timeframe: '1M',
    yTicks: ['100%', '75%', '50%', '25%', '0%'],
    minScale: 0,
    maxScale: 100,
    xLabels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'],
    defaultSelectedIndex: 3,
    points: [
      { id: '1m-1', xIndex: 0.0, valuePct: 68, dateLabel: 'Week 1', tooltipValue: '68% Done', tooltipPct: '+4% streak', isPositive: true },
      { id: '1m-2', xIndex: 0.2, valuePct: 75, dateLabel: 'Week 2', tooltipValue: '75% Done', tooltipPct: '+8% streak', isPositive: true },
      { id: '1m-3', xIndex: 0.4, valuePct: 72, dateLabel: 'Mid-Month', tooltipValue: '72% Done', tooltipPct: '+6% streak', isPositive: true },
      { id: '1m-4', xIndex: 0.6, valuePct: 86, dateLabel: 'Week 3', tooltipValue: '86% Done', tooltipPct: '+12% streak', isPositive: true },
      { id: '1m-5', xIndex: 0.8, valuePct: 81, dateLabel: 'Day 25', tooltipValue: '81% Done', tooltipPct: '+10% streak', isPositive: true },
      { id: '1m-6', xIndex: 1.0, valuePct: 88, dateLabel: 'Today', tooltipValue: '88% Done', tooltipPct: '+14% streak', isPositive: true },
    ],
  },
  '1W': {
    timeframe: '1W',
    yTicks: ['100%', '75%', '50%', '25%', '0%'],
    minScale: 0,
    maxScale: 100,
    xLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    defaultSelectedIndex: 4,
    points: [
      { id: '1w-1', xIndex: 0.0, valuePct: 74, dateLabel: 'Monday', tooltipValue: '74% Done', tooltipPct: '+3% streak', isPositive: true },
      { id: '1w-2', xIndex: 0.17, valuePct: 80, dateLabel: 'Tuesday', tooltipValue: '80% Done', tooltipPct: '+6% streak', isPositive: true },
      { id: '1w-3', xIndex: 0.34, valuePct: 76, dateLabel: 'Wednesday', tooltipValue: '76% Done', tooltipPct: '+4% streak', isPositive: true },
      { id: '1w-4', xIndex: 0.5, valuePct: 88, dateLabel: 'Thursday', tooltipValue: '88% Done', tooltipPct: '+9% streak', isPositive: true },
      { id: '1w-5', xIndex: 0.67, valuePct: 92, dateLabel: 'Friday', tooltipValue: '92% Done', tooltipPct: '+12% streak', isPositive: true },
      { id: '1w-6', xIndex: 0.84, valuePct: 84, dateLabel: 'Saturday', tooltipValue: '84% Done', tooltipPct: '+8% streak', isPositive: true },
      { id: '1w-7', xIndex: 1.0, valuePct: 86, dateLabel: 'Today', tooltipValue: '86% Done', tooltipPct: '+10% streak', isPositive: true },
    ],
  },
  '1D': {
    timeframe: '1D',
    yTicks: ['100%', '75%', '50%', '25%', '0%'],
    minScale: 0,
    maxScale: 100,
    xLabels: ['07:00', '10:00', '13:00', '16:00', '19:00', '22:00'],
    defaultSelectedIndex: 3,
    points: [
      { id: '1d-1', xIndex: 0.0, valuePct: 24, dateLabel: 'Today · 07:00', tooltipValue: '24% Done', tooltipPct: 'Morning start', isPositive: true },
      { id: '1d-2', xIndex: 0.2, valuePct: 48, dateLabel: 'Today · 10:00', tooltipValue: '48% Done', tooltipPct: '+24% pace', isPositive: true },
      { id: '1d-3', xIndex: 0.4, valuePct: 62, dateLabel: 'Today · 13:00', tooltipValue: '62% Done', tooltipPct: '+14% pace', isPositive: true },
      { id: '1d-4', xIndex: 0.6, valuePct: 74, dateLabel: 'Today · 16:00', tooltipValue: '74% Done', tooltipPct: '+12% pace', isPositive: true },
      { id: '1d-5', xIndex: 0.8, valuePct: 82, dateLabel: 'Today · 19:00', tooltipValue: '82% Done', tooltipPct: '+8% pace', isPositive: true },
      { id: '1d-6', xIndex: 1.0, valuePct: 88, dateLabel: 'Target · 22:00', tooltipValue: '88% Goal', tooltipPct: 'On track', isPositive: true },
    ],
  },
};

export const COACH_SIGNALS: CoachSignalItem[] = [
  {
    id: 'sig-1',
    title: 'Morning Anchor Streak Intact',
    summary:
      'Deep Work Block (18d) and Morning Mobility (14d) drive 68% of your weekly consistency momentum.',
    metric: '18d best',
    category: 'Streak',
  },
  {
    id: 'sig-2',
    title: 'Finish Focus & Hydration Before 18:00',
    summary:
      'Only 0.5h Focus and 0.5L Hydration stand between you and two full daily goal badges.',
    metric: '2 close',
    category: 'Focus',
  },
  {
    id: 'sig-3',
    title: 'Evening Wind-Down Opportunity',
    summary:
      'Checking off Breathwork Reset and Evening Reading lifts today’s score above your 30-day average.',
    metric: '+16% lift',
    category: 'Balance',
  },
];
