'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useSession } from '@/hooks/use-session';
import { savePendingRequest } from '@/lib/pending';

// The patient writes their request in their own words.
// Signed-in patients go straight to the chat; others sign up first and the request waits for them.
export function RequestBox() {
  const router = useRouter();
  const { data: session } = useSession();
  const [text, setText] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const request = text.trim();
    if (!request) return;
    savePendingRequest(request);
    router.push(session ? '/dashboard' : '/signup?next=/dashboard');
  };

  return (
    <form onSubmit={submit}>
      <label htmlFor="request" className="text-sm font-medium text-forest-deep">
        What do you need?
      </label>
      <div className="mt-2 flex items-center gap-2 rounded-full border border-sand-strong bg-card p-1.5 pl-5 shadow-soft transition-[border-color,box-shadow] duration-200 focus-within:border-forest focus-within:shadow-[0_0_0_4px_rgb(31_74_61/0.12),var(--shadow-lift)]">
        <Sparkles className="size-4 shrink-0 text-clay" aria-hidden />
        <input
          id="request"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          autoComplete="off"
          placeholder="A checkup tomorrow morning"
          // The pill shows the focus, so the field itself draws no ring
          className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none focus-visible:shadow-none"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-forest px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-forest-deep disabled:opacity-55"
        >
          <span className="hidden sm:inline">Find a time</span>
          <span className="sm:hidden">Send</span>
          <ArrowRight className="size-4" aria-hidden />
        </button>
      </div>
      <p className="mt-3 text-sm text-stone">
        English or Roman Urdu is fine. Nothing is booked until you confirm.
      </p>
    </form>
  );
}
