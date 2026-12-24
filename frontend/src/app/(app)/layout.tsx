import { AppChatWidget } from '@/components/chat/app-chat-widget';
import { ChatProvider } from '@/components/chat/chat-provider';
import { AppHeader } from '@/components/layout/app-header';
import { RequireSession } from '@/components/layout/require-session';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AppHeader />
      <RequireSession>
        <ChatProvider>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
          <AppChatWidget />
        </ChatProvider>
      </RequireSession>
    </>
  );
}
