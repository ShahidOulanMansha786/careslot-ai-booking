'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { Monogram } from '@/components/brand/logo';
import { Button } from '@/components/ui/button';
import { useSession } from '@/hooks/use-session';
import { cn } from '@/lib/utils';

// Chat widget for the public site. Booking needs an account, so it asks visitors to sign in first.
export function PublicChatLauncher({ waitFor }: { waitFor?: string }) {
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();
  // The hero has its own request line, so the launcher waits until that element scrolls away
  const [targetInView, setTargetInView] = useState(Boolean(waitFor));

  useEffect(() => {
    const target = waitFor && document.getElementById(waitFor);
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setTargetInView(entry.isIntersecting));
    observer.observe(target);
    return () => observer.disconnect();
  }, [waitFor]);
  const hidden = targetInView && !open;

  return (
    <div
      className={cn(
        'fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 transition-[opacity,transform] duration-300 sm:right-6 sm:bottom-6',
        hidden && 'pointer-events-none invisible translate-y-3 opacity-0',
      )}
    >
      <div
        role="dialog"
        aria-label="Booking assistant"
        className={cn(
          'w-[calc(100vw-2rem)] origin-bottom-right rounded-2xl border bg-card p-5 shadow-xl transition-[opacity,transform] duration-200 sm:w-80',
          open ? 'scale-100 opacity-100' : 'pointer-events-none invisible scale-95 opacity-0',
        )}
      >
        <div className="flex items-start gap-3">
          <Monogram className="size-9 text-letterhead" />
          <div className="flex-1">
            <p className="font-medium">Hi! I can book your visit.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {session
                ? 'Your chat is waiting in your dashboard.'
                : 'Log in or create a free account so I can save your booking.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-muted-foreground hover:text-foreground"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="mt-4 flex gap-2">
          {session ? (
            <Button asChild className="flex-1">
              <Link href="/dashboard">Open chat</Link>
            </Button>
          ) : (
            <>
              <Button asChild className="flex-1">
                <Link href="/signup?next=/dashboard">Sign up</Link>
              </Button>
              <Button asChild variant="outline" className="flex-1">
                <Link href="/login?next=/dashboard">Log in</Link>
              </Button>
            </>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Close chat' : 'Chat with the booking assistant'}
        className="grid size-12 place-items-center sm:size-14 rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 hover:bg-primary-hover"
      >
        <MessageCircle className="size-6" aria-hidden />
      </button>
    </div>
  );
}
