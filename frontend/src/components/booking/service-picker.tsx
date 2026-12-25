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
    <div role="radiogroup" aria-label="Service" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
              'flex items-start justify-between gap-3 rounded-2xl border border-sand bg-card p-4 text-left transition-[border-color,box-shadow,background-color] duration-200 hover:border-forest/40 hover:shadow-soft',
              selected && 'border-forest bg-forest-soft/50 ring-1 ring-forest',
            )}
          >
            <span className="min-w-0">
              <span className="block font-medium text-forest-deep">{s.name}</span>
              <span className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="size-3.5" aria-hidden />
                {s.durationMin} min · {formatPrice(s.priceCents, currency)}
              </span>
            </span>
            <span
              className={cn(
                'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border',
                selected ? 'border-forest bg-forest text-primary-foreground' : 'border-input',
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
