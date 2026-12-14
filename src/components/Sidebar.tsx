import {
  Activity,
  CheckCircle2,
  Flame,
  Headphones,
  LayoutGrid,
  Settings,
  Target,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { NavSection } from '../data/habitData';
import { HeliosLogoMark } from './BrandIcons';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const PRIMARY_ITEMS: Array<{ id: NavSection; label: string; icon: typeof LayoutGrid }> = [
  { id: 'Overview', label: 'Overview', icon: LayoutGrid },
  { id: 'Habits', label: 'Habits', icon: CheckCircle2 },
  { id: 'Goals', label: 'Daily Goals', icon: Target },
  { id: 'Analytics', label: 'Analytics', icon: Activity },
  { id: 'Streaks', label: 'Streaks', icon: Flame },
];

const UTILITY_ITEMS: Array<{ id: NavSection; label: string; icon: typeof Settings }> = [
  { id: 'Settings', label: 'Settings', icon: Settings },
  { id: 'Support', label: 'Support', icon: Headphones },
];

const SPRING_NAV = { type: 'spring', stiffness: 380, damping: 32 } as const;
const SPRING_BTN = { type: 'spring', stiffness: 450, damping: 28 } as const;

export function Sidebar({
  activeSection,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const renderNavItem = (
    item: { id: NavSection; label: string; icon: typeof LayoutGrid },
    layoutGroup: string,
    compact = false,
  ) => {
    const Icon = item.icon;
    const isActive = activeSection === item.id;
    return (
      <motion.button
        key={item.id}
        type="button"
        aria-current={isActive ? 'page' : undefined}
        whileHover={{ x: isActive ? 0 : 3 }}
        whileTap={{ scale: 0.97 }}
        transition={SPRING_BTN}
        onClick={() => {
          onSelectSection(item.id);
          onCloseMobile();
        }}
        className={`relative group flex w-full items-center gap-3.5 rounded-[14px] px-4 ${
          compact ? 'py-2 xl:py-2.5' : 'py-2.5 xl:py-3'
        } text-[13.5px] font-medium whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9] focus-visible:ring-offset-1 focus-visible:ring-offset-[#090709] ${
          isActive ? 'text-white' : 'text-[#D6D0D5] hover:text-white'
        }`}
      >
        {isActive && (
          <motion.span
            layoutId={layoutGroup}
            transition={SPRING_NAV}
            aria-hidden="true"
            className="helios-nav-active absolute inset-0 rounded-[14px]"
          />
        )}
        <Icon
          className={`relative z-10 h-[17px] w-[17px] shrink-0 transition-colors ${
            isActive ? 'text-white' : 'text-[#ACA3AB] group-hover:text-white'
          }`}
          strokeWidth={1.75}
        />
        <span className="relative z-10">{item.label}</span>
      </motion.button>
    );
  };

  const renderNavContent = (layoutGroup: string) => (
    <div className="flex h-full flex-col justify-between py-4 xl:py-5">
      <div>
        <div className="flex items-center justify-between px-5 xl:px-6 pb-5 xl:pb-7 pt-1">
          <motion.button
            type="button"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.97 }}
            transition={SPRING_BTN}
            onClick={() => {
              onSelectSection('Overview');
              onCloseMobile();
            }}
            className="flex items-center gap-2.5 text-left text-[#F4EFF3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9] rounded-lg whitespace-nowrap shrink-0"
          >
            <HeliosLogoMark className="h-[18px] w-[18px] text-white shrink-0" />
            <span className="text-[15px] xl:text-[15.5px] font-semibold tracking-[-0.01em] whitespace-nowrap">
              Sonos Habits
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-lg text-[#ACA3AA] hover:text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99BB9]"
          >
            <X className="h-4 w-4" />
          </motion.button>
        </div>

        <nav aria-label="Primary navigation" className="space-y-1 px-3">
          {PRIMARY_ITEMS.map((item) => renderNavItem(item, layoutGroup, false))}
        </nav>
      </div>

      <nav aria-label="Account navigation" className="space-y-1 px-3 pt-4">
        {UTILITY_ITEMS.map((item) => renderNavItem(item, layoutGroup, true))}
      </nav>
    </div>
  );

  return (
    <>
      <motion.aside
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className="hidden lg:flex lg:w-[235px] xl:w-[275px] shrink-0 flex-col helios-sidebar rounded-[22px] overflow-hidden"
      >
        {renderNavContent('sidebar-active-desktop')}
      </motion.aside>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex lg:hidden"
          >
            <button
              type="button"
              aria-label="Dismiss navigation backdrop"
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative z-10 flex w-[275px] max-w-[82vw] flex-col helios-sidebar rounded-r-[22px]"
            >
              {renderNavContent('sidebar-active-mobile')}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
