import Image from 'next/image';
import Link from 'next/link';
import { Clock } from 'lucide-react';
import { ArchPhoto } from '@/components/brand/arch-photo';
import { Logo } from '@/components/brand/logo';
import { PublicChatLauncher } from '@/components/chat/public-chat-launcher';
import { FeesAndHours } from '@/components/landing/fees-and-hours';
import { HowItWorks } from '@/components/landing/how-it-works';
import { NextTimes } from '@/components/landing/next-times';
import { RequestBox } from '@/components/landing/request-box';
import { SiteHeader } from '@/components/landing/site-header';
import { Button } from '@/components/ui/button';

const settle = 'motion-safe:animate-[settle_900ms_cubic-bezier(.16,1,.3,1)_both]';

export default function HomePage() {
  return (
    <div className="min-h-dvh">
      <SiteHeader />

      <main>
        <section className="mx-auto grid grid-cols-1 max-w-7xl gap-14 px-5 pt-8 pb-20 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:pt-14 lg:pb-28">
          <div className="space-y-10 lg:col-span-7 lg:pt-10">
            <div className={settle} style={{ animationDelay: '250ms' }}>
              <h1 className="font-display max-w-[14ch] text-[2.85rem] leading-[1.02] text-forest-deep sm:text-6xl lg:text-[5rem]">
                Book your visit in <em>one message.</em>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-stone">
                Tell us what you need in your own words. We find a real free time at CareSlot Family
                Clinic, and nothing is booked until you confirm.
              </p>
            </div>
            <div className={settle} style={{ animationDelay: '400ms' }}>
              <RequestBox />
            </div>
            <div className={settle} style={{ animationDelay: '550ms' }}>
              <NextTimes />
            </div>
          </div>

          <div className="mx-auto w-full max-w-sm sm:max-w-md lg:col-span-5 lg:max-w-none">
            <ArchPhoto
              src="/images/doctor-smiling.webp"
              alt="A smiling doctor in a white coat with a stethoscope"
              width={1000}
              height={1250}
              sizes="(min-width: 1024px) 460px, 90vw"
              priority
              reveal
              className="aspect-4/5"
            >
              <figcaption className="absolute bottom-5 left-5 flex items-center gap-2 rounded-full bg-card/95 px-4 py-2 text-sm text-forest-deep shadow-soft backdrop-blur-sm">
                <Clock className="size-4 text-clay" aria-hidden />
                Mon–Fri 9–5 · Sat 10–2
              </figcaption>
            </ArchPhoto>
          </div>
        </section>

        <HowItWorks />

        <section
          aria-labelledby="queue-heading"
          className="mx-auto grid grid-cols-1 max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:py-28"
        >
          <div className="overflow-hidden rounded-3xl shadow-lift lg:col-span-7">
            <Image
              src="/images/waiting-room.webp"
              alt="Empty rows of chairs in a bright clinic waiting area"
              width={1800}
              height={1200}
              sizes="(min-width: 1024px) 700px, 100vw"
              className="aspect-3/2 w-full object-cover"
            />
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <h2
              id="queue-heading"
              className="font-display text-4xl leading-[1.08] text-forest-deep sm:text-5xl"
            >
              Come at your time, <em>not your token number.</em>
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-stone">
              Choose a free time before you leave home. Move or cancel it from your phone if your
              day changes.
            </p>
          </div>
        </section>

        <div className="border-t border-sand">
          <FeesAndHours />
        </div>
      </main>

      <footer className="bg-forest-deep text-primary-foreground">
        <div className="mx-auto max-w-7xl px-5 pt-20 pb-10 sm:px-8">
          <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-display max-w-xl text-4xl leading-[1.08] sm:text-5xl">
                Your next visit is <em>one message away.</em>
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  asChild
                  size="lg"
                  className="bg-ivory text-forest-deep shadow-none hover:bg-white"
                >
                  <Link href="/signup">Book a visit</Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-white/30 bg-transparent text-primary-foreground hover:border-white/60 hover:bg-white/5"
                >
                  <Link href="/login">I have an account</Link>
                </Button>
              </div>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-white/75">
              Trying the demo? Log in with <span className="text-white">demo@careslot.test</span>{' '}
              and <span className="text-white">Demo@1234</span>.
            </p>
          </div>
          <div className="mt-16 flex flex-col gap-4 border-t border-white/15 pt-6 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between">
            <Logo compact light />
            <p>Times shown in Pakistan time · Fees in PKR</p>
            <p>
              Photos by Vitaly Gariev and Greg Rosenke on{' '}
              <a href="https://unsplash.com" className="underline hover:text-white">
                Unsplash
              </a>
            </p>
          </div>
        </div>
      </footer>
      <PublicChatLauncher waitFor="request" />
    </div>
  );
}
