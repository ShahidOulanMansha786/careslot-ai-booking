'use client';

import { useState } from 'react';
import type { AppointmentScope } from '@careslot/shared';
import { AppointmentList } from '@/components/appointments/appointment-list';
import { cn } from '@/lib/utils';

const TABS: { scope: AppointmentScope; label: string }[] = [
  { scope: 'upcoming', label: 'Upcoming' },
  { scope: 'past', label: 'Past' },
  { scope: 'cancelled', label: 'Cancelled' },
];

export default function AppointmentsPage() {
  const [scope, setScope] = useState<AppointmentScope>('upcoming');

  return (
    <div className="space-y-8">
      <h1 className="font-display text-4xl text-forest-deep sm:text-5xl">My appointments</h1>

      <div
        role="tablist"
        aria-label="Appointments"
        className="inline-flex rounded-full bg-linen p-1"
      >
        {TABS.map((tab) => (
          <button
            key={tab.scope}
            role="tab"
            id={`tab-${tab.scope}`}
            aria-selected={scope === tab.scope}
            aria-controls="appointments-panel"
            onClick={() => setScope(tab.scope)}
            className={cn(
              'rounded-full px-4 py-2 text-sm font-medium text-stone transition-colors hover:text-forest-deep',
              scope === tab.scope && 'bg-card text-forest-deep shadow-soft',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div id="appointments-panel" role="tabpanel" aria-labelledby={`tab-${scope}`}>
        <AppointmentList key={scope} scope={scope} />
      </div>
    </div>
  );
}
