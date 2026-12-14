import {
  BookOpen,
  Droplets,
  Flame,
  HeartPulse,
  Sun,
  Target,
  Zap,
} from 'lucide-react';
import type { IconKey } from '../data/habitData';

export function HeliosLogoMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M4 4.5H8.2V10.1L10.5 12L8.2 13.9V19.5H4V4.5Z" fill="currentColor" />
      <path d="M20 4.5H15.8V10.1L13.5 12L15.8 13.9V19.5H20V4.5Z" fill="currentColor" />
      <rect x="8.2" y="10.7" width="7.6" height="2.6" fill="currentColor" />
    </svg>
  );
}

export function HabitIcon({
  iconKey,
  className = 'w-5 h-5',
}: {
  iconKey: IconKey;
  className?: string;
}) {
  switch (iconKey) {
    case 'focus':
      return <Target className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'flame':
      return <Flame className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'droplet':
      return <Droplets className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'sun':
      return <Sun className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'bolt':
      return <Zap className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'heart':
      return <HeartPulse className={className} strokeWidth={1.75} aria-hidden="true" />;
  }
}
