import Link from 'next/link';
import { cn } from '@/lib/utils';

// Wordmark set like the clinic's printed letterhead, with a small stamp-ring monogram.
export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <Link
      href="/"
      className={cn('group inline-flex items-center gap-2.5 text-letterhead', className)}
      aria-label="CareSlot Family Clinic, home"
    >
      <Monogram className="size-9" />
      <span className="leading-none">
        <span className="font-letterhead block text-[1.35rem]">CareSlot</span>
        {!compact && (
          <span className="mt-1 block text-[0.62rem] font-semibold tracking-[0.18em] text-pencil uppercase">
            Family Clinic
          </span>
        )}
      </span>
    </Link>
  );
}

// The stamp-ring monogram on its own, used wherever the clinic speaks (chat avatar, launcher)
export function Monogram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('shrink-0', className)} aria-hidden>
      <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="20" cy="20" r="14.5" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <path
        d="M25.5 14.2a8 8 0 1 0 0 11.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M18 20h7.5M21.75 16.25v7.5"
        stroke="var(--stamp)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
