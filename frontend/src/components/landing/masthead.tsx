'use client';

import Link from 'next/link';
import { Logo } from '@/components/brand/logo';
import { Button } from '@/components/ui/button';
import { useSession } from '@/hooks/use-session';

// The printed letterhead across the top of the pad doubles as navigation
export function Masthead() {
  const { data: session } = useSession();

  return (
    <header className="double-rule bg-paper">
      <div className="flex h-[61px] items-center justify-between gap-4 px-5 sm:px-10 lg:px-14">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          <a
            href="#how"
            className="hidden rounded-md px-3 py-2 text-sm font-medium text-letterhead hover:bg-primary-soft md:inline"
          >
            How it works
          </a>
          <a
            href="#fees"
            className="hidden rounded-md px-3 py-2 text-sm font-medium text-letterhead hover:bg-primary-soft md:inline"
          >
            Fees &amp; hours
          </a>
          {session ? (
            <Button asChild size="sm">
              <Link href="/dashboard">My appointments</Link>
            </Button>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-md px-3 py-2 text-sm font-medium text-letterhead hover:bg-primary-soft"
              >
                Log in
              </Link>
              <Button asChild size="sm">
                <Link href="/signup">Book a visit</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
      <p className="flex h-8 items-center justify-between gap-4 border-t border-rule px-5 text-xs tracking-wide text-pencil sm:px-10 lg:px-14">
        <span className="hidden sm:inline">
          General practice · Dental · Eye care · Vaccinations
        </span>
        <span className="truncate sm:hidden">Mon–Fri 9–5 · Sat 10–2 · Sun closed</span>
        <span className="hidden sm:inline">Mon–Fri 9 am–5 pm · Sat 10 am–2 pm · Sunday closed</span>
      </p>
    </header>
  );
}
