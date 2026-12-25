import Link from 'next/link';
import { cn } from '@/lib/utils';

// The clinic mark: an arched doorway with a cross, the same shape as the favicon
export function Mark({ className, light }: { className?: string; light?: boolean }) {
  const [base, door] = light
    ? ['var(--ivory)', 'var(--forest-deep)']
    : ['var(--forest)', 'var(--ivory)'];
  return (
    <svg viewBox="0 0 40 40" className={cn('shrink-0', className)} aria-hidden>
      <rect width="40" height="40" rx="10" fill={base} />
      <path d="M10.5 33V19a9.5 9.5 0 0 1 19 0v14z" fill={door} />
      <path d="M20 19.5v8M16 23.5h8" stroke={base} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({
  className,
  compact,
  light,
}: {
  className?: string;
  compact?: boolean;
  light?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn(
        'inline-flex items-center gap-2.5',
        light ? 'text-primary-foreground' : 'text-forest-deep',
        className,
      )}
      aria-label="CareSlot Family Clinic, home"
    >
      <Mark className="size-9" light={light} />
      <span className="leading-none">
        <span className="font-display block text-[1.4rem] font-medium">CareSlot</span>
        {!compact && (
          <span className="mt-0.5 block text-[0.7rem] font-medium text-stone">Family Clinic</span>
        )}
      </span>
    </Link>
  );
}
