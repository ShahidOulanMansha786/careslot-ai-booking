'use client';

import { Check, Clock } from 'lucide-react';
import type { Service } from '@careslot/shared';
import { formatPrice } from '@/lib/datetime';
import { cn } from '@/lib/utils';

interface ServicePickerProps {
  services: Service[];
  currency: string;
  value?: string;
  onChange: (id: string) => void;
}

export function ServicePicker({ services, currency, value, onChange }: ServicePickerProps) {
  return (
    <div role="radiogroup" aria-label="Service" className="grid gap-2 sm:grid-cols-2">
      {services.map((s) => {
        const selected = s.id === value;
        return (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(s.id)}
            className={cn(
              'slip flex min-h-16 items-start justify-between gap-3 rounded-sm p-3 text-left transition-[border-color,background-color] duration-200 hover:border-solid hover:border-stamp',
              selected && 'border-solid border-stamp bg-stamp-soft',
            )}
          >
            <span className="min-w-0">
              <span className={cn('block font-medium text-letterhead', selected && 'text-stamp')}>
                {s.name}
              </span>
              <span className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="size-3.5" aria-hidden />
                {s.durationMin} min · {formatPrice(s.priceCents, currency)}
              </span>
            </span>
            <span
              className={cn(
                'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border',
                selected ? 'border-stamp bg-stamp text-white' : 'border-input',
              )}
            >
              {selected && <Check className="size-3" aria-hidden />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
