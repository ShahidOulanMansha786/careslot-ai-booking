'use client';

import { usePathname } from 'next/navigation';
import { ChatWidget } from './chat-widget';

// The dashboard docks the chat on large screens, so the floating button is only needed below that.
export function AppChatWidget() {
  const pathname = usePathname();
  return <ChatWidget className={pathname === '/dashboard' ? 'lg:hidden' : undefined} />;
}
