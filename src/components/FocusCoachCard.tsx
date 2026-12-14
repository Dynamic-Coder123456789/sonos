import { motion } from 'motion/react';

interface FocusCoachCardProps {
  remainingCount: number;
  longestStreak: number;
  onExploreInsights: () => void;
}

export function FocusCoachCard({
  remainingCount,
  longestStreak,
  onExploreInsights,
}: FocusCoachCardProps) {
  const quoteText =
    remainingCount === 0
      ? '“Every habit and daily goal is locked in for today.”'
      : `“Protect your ${longestStreak}-day streak — ${remainingCount} targets remain before midnight.”`;

  return (
    <section
      aria-label="Momentum Powered by Rhythm"
      className="helios-decisions-card relative h-full overflow-hidden rounded-[20px] px-4 xl:px-5 py-4 flex flex-col items-center justify-center text-center min-h-[168px] lg:min-h-0"
    >
      <div
        aria-hidden="true"
        className="helios-aura-breath pointer-events-none absolute inset-x-0 bottom-0 h-24 xl:h-28"
        style={{
          background:
            'radial-gradient(58% 95% at 50% 108%, rgba(226, 186, 214, 0.6) 0%, rgba(182, 134, 168, 0.38) 28%, rgba(128, 84, 114, 0.18) 54%, rgba(15, 10, 15, 0) 84%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center">
        <h2 className="text-[15.5px] xl:text-[16.5px] font-medium tracking-[-0.01em] text-[#F4EFF3]">
          Momentum Powered by Rhythm
        </h2>
        <p className="helios-hang-quote mt-1.5 xl:mt-2 max-w-[265px] text-[11.5px] leading-[1.42] text-[#CFC5CD]">
          {quoteText}
        </p>

        <motion.button
          type="button"
          whileHover={{ scale: 1.035, y: -1.5 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 450, damping: 24 }}
          onClick={onExploreInsights}
          className="helios-cta-pill mt-3.5 xl:mt-4 rounded-full px-5 xl:px-6 py-2 text-[12px] xl:text-[12.5px] font-medium text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90 focus-visible:ring-offset-2 focus-visible:ring-offset-[#150E14]"
        >
          Review Daily Plan
        </motion.button>
      </div>
    </section>
  );
}
