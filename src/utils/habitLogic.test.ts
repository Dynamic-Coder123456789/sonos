import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHART_SERIES_BY_TIMEFRAME,
  COACH_SIGNALS,
  INITIAL_DAILY_GOALS,
  INITIAL_HABITS,
} from '../data/habitData';
import {
  answerCoachQuery,
  applyHabitToggle,
  buildSmoothChartPaths,
  calculateDailyMomentum,
  filterHabits,
  getGoalProgressPct,
  stepDailyGoal,
  validateDailyGoalInput,
  validateHabitInput,
} from './habitLogic';

test('calculateDailyMomentum computes weighted completion and remaining targets', () => {
  const stats = calculateDailyMomentum(INITIAL_HABITS, INITIAL_DAILY_GOALS);
  assert.equal(stats.habitsDone, 3);
  assert.equal(stats.habitsTotal, 6);
  assert.equal(stats.goalsTotal, 4);
  assert.equal(stats.longestStreak, 18);
  assert.ok(stats.scorePct > 0 && stats.scorePct <= 100);
});

test('applyHabitToggle increments and decrements streak and consistency accurately', () => {
  const undone = INITIAL_HABITS.find((h) => !h.completedToday)!;
  const done = applyHabitToggle(undone);
  assert.equal(done.completedToday, true);
  assert.equal(done.streakDays, undone.streakDays + 1);

  const reverted = applyHabitToggle(done);
  assert.equal(reverted.completedToday, false);
  assert.equal(reverted.streakDays, undone.streakDays);
});

test('stepDailyGoal increments currentValue and updates completion percentage', () => {
  const focus = INITIAL_DAILY_GOALS[0]; // 3.5 / 4h step 0.5
  const updated = stepDailyGoal(focus, 1);
  assert.equal(updated.currentValue, 4);
  assert.equal(getGoalProgressPct(updated), 100);
});

test('filterHabits Due Now surfaces incomplete habits ordered by priorityRank', () => {
  const due = filterHabits(INITIAL_HABITS, 'Due Now');
  assert.ok(due.length > 0);
  assert.ok(due.every((h) => !h.completedToday));
  assert.equal(due[0].id, 'hab-reading');
});

test('validateHabitInput and validateDailyGoalInput enforce blueprint boundaries', () => {
  const badHabit = validateHabitInput({
    name: '',
    codeLabel: 'X',
    category: 'Deep Work',
    cadence: 'Daily',
    iconKey: 'focus',
  });
  assert.equal(badHabit.ok, false);

  const goodGoal = validateDailyGoalInput({
    title: 'Meditation',
    codeTag: 'med-05',
    targetValue: 20,
    stepValue: 5,
    unit: 'min',
    iconKey: 'sun',
  });
  assert.equal(goodGoal.ok, true);
  if (goodGoal.ok) {
    assert.equal(goodGoal.value.codeTag, 'MED-05');
  }
});

test('buildSmoothChartPaths maps consistency series and answerCoachQuery matches habits', () => {
  const series = CHART_SERIES_BY_TIMEFRAME['1Y'];
  const { coords, linePath, areaPath } = buildSmoothChartPaths(
    series.points,
    800,
    200,
    series.minScale,
    series.maxScale,
  );
  assert.equal(coords.length, series.points.length);
  assert.ok(linePath.startsWith('M '));
  assert.ok(areaPath.endsWith('Z'));

  const answer = answerCoachQuery('Reading', INITIAL_HABITS, INITIAL_DAILY_GOALS, COACH_SIGNALS);
  assert.ok(answer.headline.includes('Evening Reading'));
});
