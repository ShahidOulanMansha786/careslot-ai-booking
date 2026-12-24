'use client';

import { CalendarDays } from 'lucide-react';
import { useSession } from '@/hooks/use-session';

export default function DashboardPage() {
  const { data: session } = useSession();
  const firstName = session?.user.fullName.split(' ')[0];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Hi {firstName}</h1>
        <p className="mt-1 text-muted-foreground">
          Here are your appointments at {session?.business.name}.
        </p>
      </div>

      <section className="grid place-items-center rounded-xl border border-dashed bg-card px-6 py-16 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary">
          <CalendarDays className="size-6" aria-hidden />
        </span>
        <h2 className="mt-4 font-medium">Your appointments will show here</h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Booking is coming in the next step.
        </p>
      </section>
    </div>
  );
}
