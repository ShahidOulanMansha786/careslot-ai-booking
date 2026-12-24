'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Logo } from '@/components/brand/logo';
import { Button } from '@/components/ui/button';
import { useLogout, useSession } from '@/hooks/use-session';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/appointments', label: 'Appointments' },
];

export function AppHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const logout = useLogout();

  const onLogout = async () => {
    try {
      await logout.mutateAsync();
      router.replace('/login');
    } catch {
      toast.error('Could not log out. Please try again.');
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b-[3px] border-double border-letterhead bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 sm:flex">
          {NAV.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded-md px-3 py-1.5 text-sm font-medium text-pencil transition-colors hover:text-letterhead',
                  active && 'bg-primary-soft text-letterhead',
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        {session && (
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link href="/appointments/new">
                <Plus aria-hidden />
                Book
              </Link>
            </Button>
            <div className="hidden text-right md:block">
              <p className="text-sm leading-tight font-medium">{session.user.fullName}</p>
              <p className="text-xs text-muted-foreground">{session.business.name}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onLogout}
              loading={logout.isPending}
              aria-label="Log out"
              title="Log out"
            >
              {!logout.isPending && <LogOut aria-hidden />}
            </Button>
          </div>
        )}
      </div>
      <nav aria-label="Main" className="flex gap-1 border-t px-4 py-2 sm:hidden">
        {[...NAV, { href: '/appointments/new', label: 'Book' }].map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? 'page' : undefined}
            className={cn(
              'flex-1 rounded-md py-1.5 text-center text-sm font-medium text-muted-foreground',
              pathname === href && 'bg-muted text-foreground',
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
