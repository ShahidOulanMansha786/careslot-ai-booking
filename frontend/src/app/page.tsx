import Link from 'next/link';
import { Logo } from '@/components/brand/logo';
import { PublicChatLauncher } from '@/components/chat/public-chat-launcher';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link href="/login">Log in</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/signup">Sign up</Link>
          </Button>
        </nav>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-16 sm:px-6">
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Book your clinic visit by chatting with our assistant.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">
          Say what you need, pick a free time, confirm. That is it.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/signup">Get started</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/login">I have an account</Link>
          </Button>
        </div>
      </main>
      <PublicChatLauncher />
    </div>
  );
}
