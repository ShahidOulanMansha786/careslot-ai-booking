'use client';

import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { Logo } from '@/components/brand/logo';
import { Button } from '@/components/ui/button';
import { useLogout, useSession } from '@/hooks/use-session';

export function AppHeader() {
  const router = useRouter();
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
    <header className="sticky top-0 z-30 border-b bg-card/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        {session && (
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium leading-tight">{session.user.fullName}</p>
              <p className="text-xs text-muted-foreground">{session.business.name}</p>
            </div>
            <Button variant="outline" size="sm" onClick={onLogout} loading={logout.isPending}>
              {!logout.isPending && <LogOut aria-hidden />}
              Log out
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
