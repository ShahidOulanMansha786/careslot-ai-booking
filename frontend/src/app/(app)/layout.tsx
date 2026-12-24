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
          <div className="flex flex-1 flex-col sm:px-6 sm:pt-6 sm:pb-10">
            <main className="ruled sheet mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-28 sm:rounded-sm sm:px-10 sm:py-10">
              {children}
            </main>
          </div>
          <AppChatWidget />
        </ChatProvider>
      </RequireSession>
    </>
  );
}
