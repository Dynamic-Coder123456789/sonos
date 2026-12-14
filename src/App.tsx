import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { ConsistencyChart } from './components/ConsistencyChart';
import { DailyGoalsCard } from './components/DailyGoalsCard';
import { DailyScoreCard } from './components/DailyScoreCard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FocusCoachCard } from './components/FocusCoachCard';
import { HabitStreaksCard } from './components/HabitStreaksCard';
import { Header } from './components/Header';
import { InsightsDrawer, type DrawerPayload } from './components/InsightsDrawer';
import { SectionView } from './components/SectionView';
import { Sidebar } from './components/Sidebar';
import {
  COACH_SIGNALS,
  type ChartTimeframe,
  type HabitFilter,
  type NavSection,
  type ScorePeriod,
  type WorkspaceTab,
} from './data/habitData';
import { useHabitStore } from './hooks/useHabitStore';
import { calculateDailyMomentum, filterHabits } from './utils/habitLogic';

const PANEL_EASE = [0.16, 1, 0.3, 1] as const;

function HabitDashboard() {
  const {
    profileName,
    profileAvatar,
    habits,
    goals,
    history,
    statusMessage,
    clearStatusMessage,
    toggleHabit,
    incrementGoal,
    createHabit,
    createGoal,
    deleteHabit,
    deleteGoal,
    updateProfileName,
    updateProfileAvatar,
    startNewDay,
    restoreStarterRoutine,
    exportBackup,
    importBackupJson,
  } = useHabitStore();

  const [activeSection, setActiveSection] = useState<NavSection>('Overview');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('Today');
  const [scorePeriod, setScorePeriod] = useState<ScorePeriod>('Today');
  const [habitFilter, setHabitFilter] = useState<HabitFilter>('All');
  const [chartTimeframe, setChartTimeframe] = useState<ChartTimeframe>('1Y');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [drawerPayload, setDrawerPayload] = useState<DrawerPayload>(null);

  const momentum = useMemo(() => calculateDailyMomentum(habits, goals), [habits, goals]);

  const visibleHabits = useMemo(
    () => filterHabits(habits, habitFilter, searchQuery, 4),
    [habits, habitFilter, searchQuery],
  );

  const visibleGoals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return goals;
    const filtered = goals.filter(
      (g) => g.title.toLowerCase().includes(q) || g.codeTag.toLowerCase().includes(q),
    );
    return filtered.length > 0 ? filtered : goals;
  }, [goals, searchQuery]);

  const isMainDashboard = activeSection === 'Overview' && activeTab === 'Today';

  return (
    <MotionConfig reducedMotion="user">
      <div className="helios-canvas min-h-svh lg:h-svh lg:overflow-hidden overflow-x-hidden w-full p-2.5 sm:p-3.5 flex justify-center">
        <div className="w-full max-w-[1440px] lg:h-full flex flex-col lg:flex-row gap-3.5 lg:gap-4 items-stretch min-h-0">
          <Sidebar
            activeSection={activeSection}
            onSelectSection={(section) => {
              setActiveSection(section);
              if (section === 'Overview') {
                setActiveTab('Today');
              }
              setNotificationsOpen(false);
              clearStatusMessage();
            }}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />

          <main className="flex-1 min-w-0 min-h-0 flex flex-col justify-between gap-3 py-0.5 pr-0 sm:pr-0.5">
            <Header
              profileName={profileName}
              profileAvatar={profileAvatar}
              activeTab={activeTab}
              onSelectTab={(tab) => {
                setActiveTab(tab);
                setActiveSection('Overview');
                setNotificationsOpen(false);
              }}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSubmitQuery={(q) => setDrawerPayload({ kind: 'insights', query: q })}
              onOpenNewModal={() => setDrawerPayload({ kind: 'create', mode: 'habit' })}
              onOpenSection={(section) => {
                setActiveSection(section);
                setNotificationsOpen(false);
                clearStatusMessage();
              }}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
              notificationsOpen={notificationsOpen}
              onToggleNotifications={() => setNotificationsOpen((prev) => !prev)}
              habits={habits}
              goals={goals}
            />

            <AnimatePresence mode="wait">
              {isMainDashboard ? (
                <motion.div
                  key="main-dashboard"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.24, ease: PANEL_EASE }}
                  className="flex-1 min-h-0 grid grid-cols-1 lg:grid-rows-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-3"
                >
                  <div className="min-h-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[0.92fr_1.06fr_1.02fr] gap-3 items-stretch">
                    <div className="min-h-0 grid grid-rows-[auto_1fr] lg:grid-rows-[0.41fr_0.59fr] gap-3">
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.32, delay: 0.04, ease: PANEL_EASE }}
                        className="min-h-0"
                      >
                        <DailyScoreCard
                          period={scorePeriod}
                          onSelectPeriod={setScorePeriod}
                          liveScorePct={momentum.scorePct}
                          habitsDone={momentum.habitsDone}
                          habitsTotal={momentum.habitsTotal}
                          goalsCompleted={momentum.goalsCompleted}
                          goalsTotal={momentum.goalsTotal}
                        />
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.32, delay: 0.09, ease: PANEL_EASE }}
                        className="min-h-0"
                      >
                        <FocusCoachCard
                          remainingCount={momentum.remainingCount}
                          longestStreak={momentum.longestStreak}
                          onExploreInsights={() =>
                            setDrawerPayload({ kind: 'insights', query: searchQuery })
                          }
                        />
                      </motion.div>
                    </div>

                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.34, delay: 0.12, ease: PANEL_EASE }}
                      className="min-h-0"
                    >
                      <HabitStreaksCard
                        habits={visibleHabits}
                        activeFilter={habitFilter}
                        onSelectFilter={setHabitFilter}
                        onToggleHabit={toggleHabit}
                        onSelectHabit={(habit) =>
                          setDrawerPayload({ kind: 'habit', habitId: habit.id })
                        }
                        onAddHabit={() => setDrawerPayload({ kind: 'create', mode: 'habit' })}
                      />
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.34, delay: 0.16, ease: PANEL_EASE }}
                      className="min-h-0 md:col-span-2 lg:col-span-1"
                    >
                      <DailyGoalsCard
                        goals={visibleGoals}
                        onSeeAll={() => setActiveSection('Goals')}
                        onIncrementGoal={(id) => incrementGoal(id, 1)}
                        onSelectGoal={(goal) =>
                          setDrawerPayload({ kind: 'goal', goalId: goal.id })
                        }
                        onAddGoal={() => setDrawerPayload({ kind: 'create', mode: 'goal' })}
                      />
                    </motion.div>
                  </div>

                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.36, delay: 0.2, ease: PANEL_EASE }}
                    className="min-h-0"
                  >
                    <ConsistencyChart
                      timeframe={chartTimeframe}
                      onSelectTimeframe={setChartTimeframe}
                      liveScorePct={momentum.scorePct}
                      onInspectPoint={(point) => setDrawerPayload({ kind: 'chartPoint', point })}
                    />
                  </motion.div>
                </motion.div>
              ) : (
                <motion.div
                  key={`section-${activeSection}-${activeTab}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.24, ease: PANEL_EASE }}
                  className="flex-1 min-h-0 overflow-y-auto"
                >
                  <SectionView
                    section={activeSection}
                    workspaceTab={activeTab}
                    profileName={profileName}
                    profileAvatar={profileAvatar}
                    habits={habits}
                    goals={goals}
                    history={history}
                    statusMessage={statusMessage}
                    onBackToDashboard={() => {
                      setActiveSection('Overview');
                      setActiveTab('Today');
                    }}
                    onToggleHabit={toggleHabit}
                    onIncrementGoal={(id) => incrementGoal(id, 1)}
                    onSelectHabit={(habit) =>
                      setDrawerPayload({ kind: 'habit', habitId: habit.id })
                    }
                    onSelectGoal={(goal) =>
                      setDrawerPayload({ kind: 'goal', goalId: goal.id })
                    }
                    onOpenCreate={(mode) => setDrawerPayload({ kind: 'create', mode })}
                    onUpdateProfileName={updateProfileName}
                    onUpdateProfileAvatar={updateProfileAvatar}
                    onStartNewDay={startNewDay}
                    onRestoreStarter={restoreStarterRoutine}
                    onExportBackup={exportBackup}
                    onImportBackupJson={importBackupJson}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>

        <InsightsDrawer
          payload={drawerPayload}
          habits={habits}
          goals={goals}
          signals={COACH_SIGNALS}
          onClose={() => setDrawerPayload(null)}
          onSwitchPayload={setDrawerPayload}
          onToggleHabit={toggleHabit}
          onDeleteHabit={deleteHabit}
          onStepGoal={incrementGoal}
          onDeleteGoal={deleteGoal}
          onCreateHabit={createHabit}
          onCreateGoal={createGoal}
        />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <HabitDashboard />
    </ErrorBoundary>
  );
}
