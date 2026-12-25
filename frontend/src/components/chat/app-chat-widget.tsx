'use client';

import { usePathname } from 'next/navigation';
import { ChatWidget } from './chat-widget';

// The dashboard docks the chat on large screens, so the floating button is only needed below that.
// On phones the booking form has a sticky confirm bar and time buttons everywhere, so the button steps aside.
export function AppChatWidget() {
  const pathname = usePathname();
  return (
    <ChatWidget
      className={pathname === '/dashboard' ? 'lg:hidden' : undefined}
      launcherClassName={pathname === '/appointments/new' ? 'max-sm:hidden' : undefined}
    />
  );
}
