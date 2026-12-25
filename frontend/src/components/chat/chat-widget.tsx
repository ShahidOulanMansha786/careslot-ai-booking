'use client';

import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ChatPanel } from './chat-panel';

// Floating launcher in the corner. On phones the chat opens full screen.
// The panel stays mounted when closed, so the conversation and scroll position are kept.
export function ChatWidget({
  className,
  launcherClassName,
}: {
  className?: string;
  launcherClassName?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className={className}>
      <ChatPanel
        onClose={() => setOpen(false)}
        className={cn(
          'fixed z-50 transition-[opacity,transform] duration-200',
          'inset-0 h-dvh w-full rounded-none border-0',
          'sm:inset-auto sm:right-6 sm:bottom-24 sm:h-[min(640px,calc(100dvh-8rem))] sm:w-96 sm:origin-bottom-right sm:rounded-3xl sm:border sm:shadow-lift',
          open ? 'scale-100 opacity-100' : 'pointer-events-none invisible scale-95 opacity-0',
        )}
      />
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Close chat' : 'Chat with the booking assistant'}
        className={cn(
          'fixed right-4 bottom-4 z-40 grid size-12 place-items-center sm:size-14 rounded-full bg-primary text-primary-foreground shadow-lift transition-transform hover:scale-105 hover:bg-primary-hover sm:right-6 sm:bottom-6',
          open && 'max-sm:hidden',
          launcherClassName,
        )}
      >
        <MessageCircle className="size-6" aria-hidden />
      </button>
    </div>
  );
}
