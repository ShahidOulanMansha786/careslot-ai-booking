import { Bot, Clock3, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/brand/logo';

const points = [
  { icon: Bot, text: 'Tell the assistant what you need in your own words.' },
  { icon: Clock3, text: 'See real free times and book in seconds.' },
  { icon: ShieldCheck, text: 'Nothing is booked until you confirm.' },
];

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(0,560px)]">
      <aside className="relative hidden overflow-hidden bg-primary-soft lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Logo />
        <div className="max-w-md space-y-8">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight text-balance">
            Book your clinic visit as easily as sending a message.
          </h2>
          <ul className="space-y-4">
            {points.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-muted-foreground">
                <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-card text-primary shadow-xs">
                  <Icon className="size-4" aria-hidden />
                </span>
                {text}
              </li>
            ))}
          </ul>
          <ChatPreview />
        </div>
        <p className="text-xs text-muted-foreground">CareSlot Family Clinic · Open Mon–Sat</p>
      </aside>

      <main className="flex min-w-0 flex-col px-4 py-8 sm:px-8 lg:justify-center lg:px-16">
        <div className="mx-auto w-full max-w-sm">
          <Logo className="mb-10 lg:hidden" />
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

function ChatPreview() {
  return (
    <div aria-hidden className="space-y-2 rounded-xl border bg-card p-4 text-sm shadow-sm">
      <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-primary-foreground">
        I need a dental cleaning next Tuesday afternoon
      </p>
      <p className="w-fit max-w-[85%] rounded-2xl rounded-bl-sm bg-muted px-3 py-2">
        Tuesday has 2:00, 2:45 and 3:30 free. Which one suits you?
      </p>
    </div>
  );
}
