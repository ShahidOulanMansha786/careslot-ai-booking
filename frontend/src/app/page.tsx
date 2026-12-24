import Link from 'next/link';
import { ClippedPhoto } from '@/components/brand/clipped-photo';
import { Logo } from '@/components/brand/logo';
import { PublicChatLauncher } from '@/components/chat/public-chat-launcher';
import { FeesAndHours } from '@/components/landing/fees-and-hours';
import { HowItWorks } from '@/components/landing/how-it-works';
import { Masthead } from '@/components/landing/masthead';
import { NextSlips } from '@/components/landing/next-slips';
import { RequestLine } from '@/components/landing/request-line';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-desk sm:px-6 sm:py-6 lg:px-10 lg:py-10">
      <main className="ruled sheet mx-auto max-w-[1280px] overflow-hidden sm:rounded-sm">
        <Masthead />

        {/* First sheet: write a request or tap a real free time */}
        <section className="grid gap-16 px-5 pt-16 pb-16 sm:px-10 lg:grid-cols-12 lg:gap-10 lg:px-14 lg:pt-16 lg:pb-24">
          <div className="space-y-8 lg:col-span-7">
            <h1 className="font-letterhead max-w-[13ch] text-[2.75rem] leading-[64px] text-letterhead-deep sm:text-6xl sm:leading-[64px] lg:text-[5.25rem] lg:leading-[96px]">
              Book your visit in one message.
            </h1>
            <RequestLine />
            <NextSlips />
          </div>
          <div className="mx-auto w-full max-w-[22rem] pt-4 sm:max-w-sm lg:col-span-5 lg:mx-0 lg:max-w-none lg:pt-10 lg:pl-8">
            <ClippedPhoto
              src="/images/doctor-writing.webp"
              alt="A doctor writes notes on a clipboard during a visit"
              caption="written down properly, before you arrive"
              width={1000}
              height={1253}
              priority
              sizes="(min-width: 1024px) 420px, 90vw"
            />
          </div>
        </section>

        <HowItWorks />

        {/* Quiet passage: the waiting room nobody has to sit in */}
        <section
          aria-labelledby="queue-heading"
          className="grid items-center gap-16 px-5 py-16 sm:px-10 lg:grid-cols-12 lg:gap-10 lg:px-14 lg:py-24"
        >
          <div className="mx-auto w-full max-w-md lg:col-span-6 lg:max-w-none lg:pr-8">
            <ClippedPhoto
              src="/images/waiting-room.webp"
              alt="Empty rows of teal chairs in a bright clinic waiting area"
              caption="the waiting room, mostly empty"
              tilt="left"
              width={1800}
              height={1200}
              sizes="(min-width: 1024px) 560px, 90vw"
            />
          </div>
          <div className="lg:col-span-6">
            <h2
              id="queue-heading"
              className="font-letterhead max-w-xl text-4xl leading-[48px] text-letterhead-deep sm:text-5xl sm:leading-[64px]"
            >
              Come at your time, not your token number.
            </h2>
            <p className="mt-8 max-w-lg leading-8 text-pencil">
              Choose a free time before you leave home. Move or cancel it from your phone if your
              day changes.
            </p>
          </div>
        </section>

        <FeesAndHours />

        <footer className="border-t-[3px] border-double border-letterhead px-5 pt-14 pb-10 sm:px-10 lg:px-14">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-letterhead max-w-lg text-4xl leading-tight text-letterhead-deep sm:text-5xl">
                Your next visit is one message away.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link href="/signup">Book a visit</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/login">I have an account</Link>
                </Button>
              </div>
            </div>
            <p className="font-hand max-w-xs text-lg leading-snug text-ballpoint">
              Trying the demo? Log in with demo@careslot.test and Demo@1234.
            </p>
          </div>
          <div className="mt-14 flex flex-col gap-3 border-t border-rule pt-6 text-xs text-pencil sm:flex-row sm:items-center sm:justify-between">
            <Logo compact />
            <p>Times shown in Pakistan time · Fees in PKR</p>
            <p>
              Photos by Vitaly Gariev and Greg Rosenke on{' '}
              <a href="https://unsplash.com" className="underline hover:text-letterhead">
                Unsplash
              </a>
            </p>
          </div>
        </footer>
      </main>
      <PublicChatLauncher waitFor="request" />
    </div>
  );
}
