import { Bell, Menu, Plus, Search, Settings } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState, type FormEvent } from 'react';
import type {
  DailyGoalItem,
  HabitItem,
  NavSection,
  WorkspaceTab,
} from '../data/habitData';
import { formatGoalValue } from '../utils/habitLogic';

interface HeaderProps {
  profileName: string;
  profileAvatar: string | null;
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSubmitQuery: (q: string) => void;
  onOpenNewModal: () => void;
  onOpenSection: (section: NavSection) => void;
  onOpenMobileMenu: () => void;
  notificationsOpen: boolean;
  onToggleNotifications: () => void;
  habits: HabitItem[];
  goals: DailyGoalItem[];
}

const WORKSPACE_TABS: WorkspaceTab[] = ['Today', 'Focus', 'Routines'];
const SPRING_BTN = { type: 'spring', stiffness: 460, damping: 28 } as const;
const SPRING_PILL = { type: 'spring', stiffness: 400, damping: 30 } as const;

export function Header({
  profileName,
  profileAvatar,
  activeTab,
  onSelectTab,
  searchQuery,
  onSearchChange,
  onSubmitQuery,
  onOpenNewModal,
  onOpenSection,
  onOpenMobileMenu,
  notificationsOpen,
  onToggleNotifications,
  habits,
  goals,
}: HeaderProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [profileAvatar]);

  const firstName = profileName.split(' ')[0] || 'Nadia';
  const initials = profileName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'NR';

  const dueHabits = habits.filter((h) => !h.completedToday);
  const openGoals = goals.filter((g) => g.currentValue < g.targetValue);
  const reminderCount = dueHabits.length + openGoals.length;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmitQuery(searchQuery);
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-2.5 shrink-0"
    >
      {/* Row 1: Greeting + Reminders/Settings/Profile */}
      <div className="flex items-start justify-between gap-2 sm:gap-4">
        <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0C090C] border border-white/[0.08] text-[#EAE5E9] hover:border-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
          >
            <Menu className="h-4 w-4" />
          </motion.button>

          <div className="min-w-0">
            <h1 className="text-[18.5px] sm:text-[24px] font-normal tracking-[-0.015em] leading-[1.15] text-[#EFEAEF] whitespace-nowrap">
              Welcome, <span className="font-medium text-[#B88BA9]">{firstName}</span>
            </h1>
            <p className="mt-0.5 text-[11px] sm:text-[12px] text-[#A69CA4] truncate">
              Here&apos;s your daily habit &amp; goal overview
            </p>
          </div>
        </div>

        {/* Right Controls */}
        <div className="relative flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.94 }}
            transition={SPRING_BTN}
            onClick={onOpenNewModal}
            aria-label="Add habit or goal"
            className="helios-pill-active hidden sm:inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-medium text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
            <span>New Target</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.05, y: -1 }}
            whileTap={{ scale: 0.93 }}
            transition={SPRING_BTN}
            onClick={onToggleNotifications}
            aria-label="View daily habit reminders"
            aria-expanded={notificationsOpen}
            className={`relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9] ${
              notificationsOpen
                ? 'bg-[#1D161C] border-[#B489A6]/50 text-white'
                : 'bg-[#0B090B] border-white/[0.08] text-[#E6E0E5] hover:border-white/25'
            }`}
          >
            <Bell className="h-4 w-4 sm:h-[17px] sm:w-[17px]" strokeWidth={1.7} />
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.05, rotate: 28 }}
            whileTap={{ scale: 0.93 }}
            transition={SPRING_BTN}
            onClick={() => onOpenSection('Settings')}
            aria-label="Open local storage and backup settings"
            className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-[#0B090B] border border-white/[0.08] text-[#E6E0E5] hover:border-white/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
          >
            <Settings className="h-4 w-4 sm:h-[17px] sm:w-[17px]" strokeWidth={1.7} />
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={SPRING_BTN}
            onClick={() => onOpenSection('Settings')}
            aria-label={`${profileName} local profile and backup`}
            className="flex items-center gap-2.5 rounded-full py-0.5 pl-0.5 sm:pl-1 pr-0.5 sm:pr-1 text-left transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
          >
            <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-full border border-white/15 bg-[#2A2229] flex items-center justify-center">
              {!avatarFailed ? (
                <img
                  src={profileAvatar || '/assets/nadia-avatar.png'}
                  alt={profileName}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-xs font-semibold text-[#EADCE6]">{initials}</span>
              )}
            </div>
            <div className="hidden sm:block leading-tight">
              <div className="text-[13px] font-medium text-[#EFEAEF] whitespace-nowrap">
                {profileName}
              </div>
              <div className="mt-0.5 text-[11px] text-[#A69CA4] whitespace-nowrap max-w-[140px] truncate">
                Saved on this device
              </div>
            </div>
          </motion.button>

          {/* Reminders Dropdown (fades as single group) */}
          <AnimatePresence>
            {notificationsOpen && (
              <motion.div
                role="region"
                aria-label="Daily reminders"
                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="absolute right-0 top-12 z-40 w-[290px] sm:w-[305px] rounded-[18px] border border-white/12 bg-[#120E13] p-4 shadow-[0_18px_40px_rgba(14,6,13,0.75)]"
              >
                <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.08]">
                  <span className="text-[13px] font-medium text-[#EFEAEF]">Due Before Midnight</span>
                  <span className="helios-num text-[11px] font-medium text-[#C496B5]">
                    {reminderCount} remaining
                  </span>
                </div>
                <ul className="mt-2.5 space-y-2 text-[12px]">
                  {dueHabits.slice(0, 2).map((h) => (
                    <li key={h.id} className="rounded-xl bg-white/[0.035] p-2.5">
                      <div className="font-medium text-[#ECE7EC]">{h.name}</div>
                      <div className="helios-code-num mt-0.5 text-[11px] text-[#A69CA4]">
                        {h.codeLabel} · Protect {h.streakDays}d streak
                      </div>
                    </li>
                  ))}
                  {openGoals.slice(0, 1).map((g) => (
                    <li key={g.id} className="rounded-xl bg-white/[0.035] p-2.5">
                      <div className="font-medium text-[#ECE7EC]">{g.title}</div>
                      <div className="helios-num mt-0.5 text-[11px] text-[#A69CA4]">
                        {formatGoalValue(g.currentValue)} / {formatGoalValue(g.targetValue)}
                        {g.unit} logged today
                      </div>
                    </li>
                  ))}
                  {reminderCount === 0 && (
                    <li className="rounded-xl bg-white/[0.035] p-2.5 text-[#C89BB8]">
                      All habits and daily goals are locked in for today.
                    </li>
                  )}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Row 2: Workspace Mode Pills + Search/Plan Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div role="tablist" aria-label="Workspace mode" className="flex items-center gap-2">
          {WORKSPACE_TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <motion.button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.95 }}
                transition={SPRING_BTN}
                onClick={() => onSelectTab(tab)}
                className={`relative rounded-full px-5 py-2 text-[12.5px] font-medium whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9] ${
                  isActive ? 'text-white' : 'helios-pill-idle text-[#D8D2D7]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="workspace-active-pill"
                    transition={SPRING_PILL}
                    aria-hidden="true"
                    className="helios-pill-active absolute inset-0 rounded-full"
                  />
                )}
                <span className="relative z-10">{tab}</span>
              </motion.button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="w-full sm:w-[290px] md:w-[320px]">
          <label htmlFor="helios-habit-search" className="sr-only">
            Search habits, goals, or daily plan
          </label>
          <div className="flex h-[38px] items-center gap-2.5 rounded-full bg-[#0C090D] border border-white/[0.08] px-4 transition-colors focus-within:border-[#C99BB9]/60 focus-within:ring-1 focus-within:ring-[#C99BB9]/35">
            <Search className="h-[15px] w-[15px] shrink-0 text-[#968D95]" strokeWidth={1.7} />
            <input
              id="helios-habit-search"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search habits, goals, or plan"
              className="w-full bg-transparent text-[12.5px] text-[#EFEAEF] placeholder:text-[#9A9098] focus:outline-none"
            />
          </div>
        </form>
      </div>
    </motion.header>
  );
}
