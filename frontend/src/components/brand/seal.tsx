import { cn } from '@/lib/utils';

interface SealProps {
  size?: number;
  /** Draws the check once when it first appears */
  animate?: boolean;
  className?: string;
}

// Shown only where a visit is really booked
export function ConfirmedSeal({ size = 44, animate, className }: SealProps) {
  return (
    <span
      role="img"
      aria-label="Confirmed"
      className={cn(
        'inline-grid shrink-0 place-items-center rounded-full bg-forest text-primary-foreground shadow-soft',
        animate && 'motion-safe:animate-[seal-in_420ms_cubic-bezier(.16,1,.3,1)_both]',
        className,
      )}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 24 24" width={size * 0.5} height={size * 0.5} aria-hidden>
        <path
          d="M5 12.5l4.5 4.5L19 7.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="24"
          className={cn(
            animate && 'motion-safe:animate-[check-draw_500ms_cubic-bezier(.16,1,.3,1)_220ms_both]',
          )}
        />
      </svg>
    </span>
  );
}
