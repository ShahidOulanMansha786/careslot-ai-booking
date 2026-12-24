'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useSession } from '@/hooks/use-session';
import { savePendingRequest } from '@/lib/pending';

// The patient writes their request on the pad's line, in their own words.
// Signed-in patients go straight to the chat; others sign up first and the request waits for them.
export function RequestLine() {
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
    <form onSubmit={submit} className="group relative">
      <label htmlFor="request" className="block text-sm leading-8 font-medium text-letterhead">
        What do you need?
      </label>
      <div className="flex h-16 items-end gap-3 border-b-2 border-ballpoint/70 transition-colors focus-within:border-ballpoint">
        <input
          id="request"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          autoComplete="off"
          placeholder="checkup tomorrow morning"
          className="font-hand min-w-0 flex-1 bg-transparent pt-2 pb-1.5 text-xl text-ballpoint outline-none placeholder:text-ballpoint/85 sm:text-[1.7rem]"
        />
        <button
          type="submit"
          className="mb-1.5 inline-flex shrink-0 items-center gap-1.5 rounded-md bg-letterhead px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-letterhead-deep disabled:opacity-50"
          disabled={!text.trim()}
        >
          Send
          <ArrowRight className="size-4" aria-hidden />
        </button>
      </div>
      <p className="text-sm leading-8 text-pencil">
        English or Roman Urdu is fine. Nothing is booked until you confirm.
      </p>
    </form>
  );
}
