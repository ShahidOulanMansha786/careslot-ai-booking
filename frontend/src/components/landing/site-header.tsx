'use client';

import Link from 'next/link';
import { Logo } from '@/components/brand/logo';
import { Button } from '@/components/ui/button';
import { useSession } from '@/hooks/use-session';

const link =
  'rounded-full px-3.5 py-2 text-sm font-medium text-stone transition-colors hover:text-forest-deep';

export function SiteHeader() {
  const { data: session } = useSession();

  return (
    <header className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
      <Logo />
      <nav aria-label="Main" className="flex items-center gap-1">
        <a href="#how" className={`${link} hidden md:inline`}>
          How it works
        </a>
        <a href="#fees" className={`${link} hidden md:inline`}>
          Fees &amp; hours
        </a>
        {session ? (
          <Button asChild size="sm" className="ml-2">
            <Link href="/dashboard">My appointments</Link>
          </Button>
        ) : (
          <>
            <Link href="/login" className={link}>
              Log in
            </Link>
            <Button asChild size="sm" className="ml-1">
              <Link href="/signup">Book a visit</Link>
            </Button>
          </>
        )}
      </nav>
    </header>
  );
}
