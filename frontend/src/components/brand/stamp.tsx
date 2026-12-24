'use client';

import { useId } from 'react';
import { cn } from '@/lib/utils';

interface StampProps {
  /** Centre word, e.g. CONFIRMED */
  label?: string;
  /** Small line under the label, e.g. the visit date */
  detail?: string;
  size?: number;
  /** Plays the press animation once when mounted */
  animate?: boolean;
  className?: string;
}

// The clinic's rubber stamp. Used only where something is really confirmed.
export function Stamp({ label = 'CONFIRMED', detail, size = 132, animate, className }: StampProps) {
  const id = useId().replace(/:/g, '');
  const ring = `stamp-ring-${id}`;
  const rough = `stamp-rough-${id}`;

  return (
    <span
      className={cn('relative inline-grid place-items-center text-stamp select-none', className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={detail ? `${label}, ${detail}` : label}
    >
      {animate && (
        <span
          aria-hidden
          className="absolute inset-[18%] rounded-full bg-stamp/25 opacity-0 mix-blend-multiply motion-reduce:hidden motion-safe:animate-[ink-bloom_700ms_cubic-bezier(.16,1,.3,1)_180ms_both]"
        />
      )}
      <svg
        viewBox="0 0 200 200"
        width={size}
        height={size}
        aria-hidden
        className={cn(
          'relative mix-blend-multiply [--stamp-rest:-11deg]',
          animate
            ? 'motion-safe:animate-[stamp-press_620ms_cubic-bezier(.16,1,.3,1)_both]'
            : 'rotate-[-11deg]',
        )}
      >
        <defs>
          <filter id={rough} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed="7" />
            <feDisplacementMap in="SourceGraphic" scale="4" />
            <feComponentTransfer>
              <feFuncA type="discrete" tableValues="0 .45 .85 1 .6 .95 1 .75" />
            </feComponentTransfer>
          </filter>
          <path id={ring} d="M100,100 m-70,0 a70,70 0 1,1 140,0 a70,70 0 1,1 -140,0" />
        </defs>
        <g filter={`url(#${rough})`} fill="none" stroke="currentColor">
          <circle cx="100" cy="100" r="94" strokeWidth="5" />
          <circle cx="100" cy="100" r="84" strokeWidth="1.5" />
          <circle cx="100" cy="100" r="54" strokeWidth="1.5" />
          <text fill="currentColor" stroke="none" fontSize="13" fontWeight="700">
            <textPath href={`#${ring}`} startOffset="0" textLength="432" lengthAdjust="spacing">
              CARESLOT FAMILY CLINIC · BOOKED BY THE PATIENT ·
            </textPath>
          </text>
          <text
            x="100"
            y={detail ? 102 : 108}
            textAnchor="middle"
            fill="currentColor"
            stroke="none"
            fontSize={label.length > 8 ? 15 : 19}
            fontWeight="800"
            letterSpacing="0.8"
          >
            {label}
          </text>
          {detail && (
            <text
              x="100"
              y="124"
              textAnchor="middle"
              fill="currentColor"
              stroke="none"
              fontSize="12"
              fontWeight="600"
              letterSpacing="1"
            >
              {detail}
            </text>
          )}
        </g>
      </svg>
    </span>
  );
}
