'use client';

import Link from 'next/link';
import { ArrowRight, Plus } from 'lucide-react';
import { AppointmentList } from '@/components/appointments/appointment-list';
import { ChatPanel } from '@/components/chat/chat-panel';
import { Button } from '@/components/ui/button';
import { useSession } from '@/hooks/use-session';

export default function DashboardPage() {
  const { data: session } = useSession();
  const firstName = session?.user.fullName.split(' ')[0];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-letterhead text-4xl text-letterhead-deep sm:text-5xl">
              Hi {firstName}
            </h1>
            <p className="mt-1 text-muted-foreground">
              Your upcoming visits at {session?.business.name}.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/appointments/new">
              <Plus aria-hidden />
              Book with a form
            </Link>
          </Button>
        </div>

        <section aria-labelledby="upcoming-heading" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 id="upcoming-heading" className="font-letterhead text-2xl text-letterhead-deep">
              Upcoming
            </h2>
            <Link
              href="/appointments"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              See all
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          <AppointmentList scope="upcoming" limit={5} highlightFirst showMore={false} />
        </section>
      </div>

      <ChatPanel className="sticky top-24 hidden h-[calc(100dvh-8rem)] max-h-[720px] lg:flex" />
    </div>
  );
}
