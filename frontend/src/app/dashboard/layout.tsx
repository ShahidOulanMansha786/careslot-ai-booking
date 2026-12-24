import { AppHeader } from '@/components/layout/app-header';
import { RequireSession } from '@/components/layout/require-session';

export default function DashboardLayout({ children }: LayoutProps<'/dashboard'>) {
  return (
    <>
      <AppHeader />
      <RequireSession>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
      </RequireSession>
    </>
  );
}
