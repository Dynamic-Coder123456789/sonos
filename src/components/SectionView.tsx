import {
  ArrowLeft,
  Camera,
  Check,
  Download,
  HardDrive,
  Plus,
  RotateCcw,
  Sunrise,
  Trash2,
  Upload,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import type {
  DailyGoalItem,
  DailyHistoryEntry,
  HabitItem,
  NavSection,
  WorkspaceTab,
} from '../data/habitData';
import { processProfileAvatarFile } from '../lib/avatarUpload';
import { calculateDailyMomentum, formatGoalValue, getGoalProgressPct } from '../utils/habitLogic';
import { HabitIcon } from './BrandIcons';

interface SectionViewProps {
  section: NavSection;
  workspaceTab: WorkspaceTab;
  profileName: string;
  profileAvatar: string | null;
  habits: HabitItem[];
  goals: DailyGoalItem[];
  history: DailyHistoryEntry[];
  statusMessage: string | null;
  onBackToDashboard: () => void;
  onToggleHabit: (habitId: string) => void;
  onIncrementGoal: (goalId: string) => void;
  onSelectHabit: (habit: HabitItem) => void;
  onSelectGoal: (goal: DailyGoalItem) => void;
  onOpenCreate: (mode: 'habit' | 'goal') => void;
  onUpdateProfileName: (name: string) => void;
  onUpdateProfileAvatar: (avatarDataUrl: string | null) => void;
  onStartNewDay: () => void;
  onRestoreStarter: () => void;
  onExportBackup: () => void;
  onImportBackupJson: (raw: string) => { ok: boolean; error?: string };
}

const SPRING_BTN = { type: 'spring', stiffness: 450, damping: 28 } as const;

export function SectionView({
  section,
  workspaceTab,
  profileName,
  profileAvatar,
  habits,
  goals,
  history,
  statusMessage,
  onBackToDashboard,
  onToggleHabit,
  onIncrementGoal,
  onSelectHabit,
  onSelectGoal,
  onOpenCreate,
  onUpdateProfileName,
  onUpdateProfileAvatar,
  onStartNewDay,
  onRestoreStarter,
  onExportBackup,
  onImportBackupJson,
}: SectionViewProps) {
  const [nameDraft, setNameDraft] = useState(profileName);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [avatarPreviewFailed, setAvatarPreviewFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const summary = calculateDailyMomentum(habits, goals);
  const title = section === 'Overview' ? `${workspaceTab} Workspace` : section;

  useEffect(() => {
    setNameDraft(profileName);
  }, [profileName]);

  useEffect(() => {
    setAvatarPreviewFailed(false);
  }, [profileAvatar]);

  const handleSaveName = (e: FormEvent) => {
    e.preventDefault();
    onUpdateProfileName(nameDraft);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    onImportBackupJson(text);
    e.target.value = '';
  };

  const handleAvatarFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarError(null);
    try {
      const dataUrl = await processProfileAvatarFile(file);
      onUpdateProfileAvatar(dataUrl);
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Could not process image.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <section aria-label={title} className="space-y-3 pb-1">
      <div className="helios-card rounded-[20px] p-4 flex flex-wrap items-center justify-between gap-3">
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

      {/* Free Local Vault & Backup Panel (Settings & Support) */}
      {(section === 'Settings' || section === 'Support') && (
        <div className="helios-decisions-card rounded-[20px] p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 max-w-xl">
              <div className="flex items-center gap-2 text-[15px] font-medium text-white">
                <HardDrive className="h-4 w-4 text-[#E4BDD7]" />
                <span>Free Local Vault (IndexedDB + JSON Backup)</span>
              </div>
              <p className="text-[12.5px] text-[#CFC5CD]">
                All habits, streaks, daily goals, and {history.length} archived daily snapshots are
                stored privately in your browser with zero server fees or database limits. Export a
                JSON file anytime to back up or move between devices.
              </p>
              {statusMessage && (
                <p role="status" className="text-[12px] font-medium text-[#E4BDD7]">
                  {statusMessage}
                </p>
              )}
              {avatarError && (
                <p role="alert" className="text-[12px] font-medium text-[#F4A6B8]">
                  {avatarError}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onExportBackup}
                className="helios-cta-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-medium text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Backup</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 text-[12px] font-medium text-[#EFEAEF] hover:border-white/40 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Import Backup</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Choose JSON backup file"
              />
            </div>
          </div>

          <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-3">
              {/* Personal Profile Picture Upload */}
              <div className="flex items-center gap-2.5">
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white/20 bg-[#2A2229] flex items-center justify-center">
                  {!avatarPreviewFailed ? (
                    <img
                      src={profileAvatar || '/assets/nadia-avatar.png'}
                      alt={`${profileName} avatar`}
                      onError={() => setAvatarPreviewFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-xs font-semibold text-[#EADCE6]">
                      {profileName.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  aria-label="Upload personal profile picture"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-3.5 py-1.5 text-[12px] font-medium text-white hover:border-[#C99BB9] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
                >
                  <Camera className="h-3.5 w-3.5 text-[#E4BDD7]" />
                  <span>Upload Photo</span>
                </button>
                {profileAvatar && (
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarError(null);
                      onUpdateProfileAvatar(null);
                    }}
                    aria-label="Remove custom profile picture"
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.03] px-3 py-1.5 text-[12px] font-medium text-[#BFB5BD] hover:text-white hover:border-white/30 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                )}
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleAvatarFileChange}
                  className="hidden"
                  aria-label="Choose profile picture file"
                />
              </div>

              <form onSubmit={handleSaveName} className="flex flex-wrap items-center gap-2">
                <label htmlFor="local-profile-name" className="text-[12px] text-[#CFC5CD]">
                  Display Name
                </label>
                <input
                  id="local-profile-name"
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="w-[132px] rounded-full border border-white/20 bg-[#0D0A0E] px-3 py-1.5 text-[12px] text-white focus:border-[#C99BB9] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full border border-white/20 bg-white/[0.06] px-3.5 py-1.5 text-[12px] font-medium text-white hover:border-white/40 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
                >
                  Save Name
                </button>
              </form>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onStartNewDay}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.05] px-3.5 py-1.5 text-[12px] font-medium text-[#EFEAEF] hover:border-[#C99BB9] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
              >
                <Sunrise className="h-3.5 w-3.5" />
                <span>Start New Day</span>
              </button>

              <button
                type="button"
                onClick={onRestoreStarter}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-1.5 text-[12px] font-medium text-[#BFB5BD] hover:text-white hover:border-white/30 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restore Starter</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {section === 'Settings' || section === 'Support' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div className="helios-card rounded-[20px] p-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.08]">
              <h3 className="text-[14.5px] font-medium text-[#EFEAEF]">Daily Rollover History</h3>
              <span className="helios-num text-[12px] text-[#C699B7]">
                {history.length} {history.length === 1 ? 'snapshot' : 'snapshots'}
              </span>
            </div>
            <div className="mt-2.5 space-y-2">
              {history.length === 0 ? (
                <p className="py-4 text-center text-[12px] text-[#A298A0]">
                  No archived days yet. Progress rolls over automatically at midnight or via Start New Day.
                </p>
              ) : (
                history.slice(0, 5).map((entry, idx) => (
                  <div
                    key={`${entry.dateKey}-${idx}`}
                    className="helios-subcard rounded-[14px] px-3.5 py-2 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="helios-code-num text-[12px] font-medium text-white">
                        {entry.dateKey}
                      </div>
                      <div className="helios-num text-[11px] text-[#A298A0]">
                        {entry.habitsDone}/{entry.habitsTotal} habits · {entry.goalsDone}/
                        {entry.goalsTotal} goals
                      </div>
                    </div>
                    <span className="helios-num rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#E4BDD7]">
                      {entry.scorePct}%
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="helios-card rounded-[20px] p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.08]">
                <h3 className="text-[14.5px] font-medium text-[#EFEAEF]">How Local Storage Works</h3>
                <span className="text-[11px] font-medium text-[#C699B7]">Vercel Static Ready</span>
              </div>
              <ul className="mt-2.5 space-y-2 text-[12px] text-[#BFB5BD]">
                <li className="helios-subcard rounded-[14px] px-3 py-2">
                  <span className="font-medium text-white">Instant Device Vault:</span> Every toggle
                  and goal step writes straight to IndexedDB with a synchronous localStorage mirror.
                </li>
                <li className="helios-subcard rounded-[14px] px-3 py-2">
                  <span className="font-medium text-white">Zero Fees or Logins:</span> Runs 100% in
                  your browser on Vercel with no backend quotas, API keys, or domain allowlists.
                </li>
                <li className="helios-subcard rounded-[14px] px-3 py-2">
                  <span className="font-medium text-white">Portable JSON Backups:</span> Use Export
                  Backup to move your streaks and daily snapshots between browsers or devices.
                </li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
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
      )}
    </section>
  );
}
