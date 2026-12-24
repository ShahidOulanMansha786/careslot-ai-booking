import { ClippedPhoto } from '@/components/brand/clipped-photo';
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
    <div className="grid min-h-dvh bg-desk lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)]">
      <aside className="ruled relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:px-14 lg:py-12">
        <div className="double-rule -mx-14 -mt-12 bg-paper px-14 pt-12 pb-5">
          <Logo />
        </div>
        <div className="grid grid-cols-[1fr_15rem] items-center gap-10 xl:grid-cols-[1fr_18rem]">
          <div>
            <p className="font-letterhead text-5xl leading-[1.05] text-letterhead-deep xl:text-6xl">
              Your visit, on the clinic&apos;s own pad.
            </p>
            <p className="font-hand mt-8 max-w-sm text-2xl leading-snug text-ballpoint">
              Write what you need. Pick a real free time. It&apos;s booked when you confirm.
            </p>
          </div>
          <ClippedPhoto
            src="/images/doctor-writing.webp"
            alt="A doctor writes notes on a clipboard"
            width={1000}
            height={1253}
            sizes="18rem"
            priority
          />
        </div>
        <p className="text-xs text-pencil">
          Mon–Fri 9 am–5 pm · Sat 10 am–2 pm · Sunday closed · Pakistan time
        </p>
      </aside>

      <main className="flex min-w-0 flex-col bg-paper px-5 py-10 sm:px-10 lg:justify-center lg:px-16 lg:shadow-[-24px_0_50px_-30px_rgb(10_58_62/0.35)]">
        <div className="mx-auto w-full max-w-sm">
          <div className="double-rule mb-10 pb-4 lg:hidden">
            <Logo />
          </div>
          <h1 className="font-letterhead text-4xl text-letterhead-deep">{title}</h1>
          <p className="mt-2 text-pencil">{subtitle}</p>
          <div className="mt-9">{children}</div>
        </div>
      </main>
    </div>
  );
}
