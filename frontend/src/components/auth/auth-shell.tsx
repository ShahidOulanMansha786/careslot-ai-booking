import { ArchPhoto } from '@/components/brand/arch-photo';
import { Logo } from '@/components/brand/logo';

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
    <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between bg-linen px-14 py-12 lg:flex">
        <Logo />
        <div className="mx-auto w-full max-w-md">
          <ArchPhoto
            src="/images/doctor-smiling.webp"
            alt="A smiling doctor in a white coat with a stethoscope"
            width={1000}
            height={1250}
            sizes="28rem"
            priority
            className="aspect-4/5 max-h-[56vh]"
          />
          <p className="font-display mt-10 text-3xl leading-snug text-forest-deep">
            Real free times from the clinic&apos;s diary, <em>booked when you say so.</em>
          </p>
        </div>
        <p className="text-sm text-stone">
          Mon–Fri 9 am–5 pm · Sat 10 am–2 pm · Sunday closed · Pakistan time
        </p>
      </aside>

      <main className="flex min-w-0 flex-col px-5 py-8 sm:px-10 lg:justify-center lg:px-16">
        <div className="mx-auto w-full max-w-sm">
          <Logo className="mb-14 lg:hidden" />
          <h1 className="font-display text-4xl text-forest-deep sm:text-[2.75rem]">{title}</h1>
          <p className="mt-3 text-stone">{subtitle}</p>
          <div className="mt-10">{children}</div>
        </div>
      </main>
    </div>
  );
}
