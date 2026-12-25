'use client';

import { useEffect, useRef, useState } from 'react';
import { Mark } from '@/components/brand/logo';
import { ConfirmedSeal } from '@/components/brand/seal';

const STEPS = [
  { title: 'You ask', text: 'Write what you need, the way you would say it at the front desk.' },
  {
    title: 'We offer real times',
    text: "Every time comes straight from the clinic's diary, so it is really free.",
  },
  {
    title: 'You confirm',
    text: 'Nothing is booked until you press Confirm. Move or cancel any time.',
  },
];

const EXAMPLE_TIMES = ['10:00 AM', '10:15 AM', '10:30 AM', '10:45 AM'];

// A sample conversation in the real chat style. The seal draws in when the card is seen.
export function HowItWorks() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="how" aria-labelledby="how-heading" className="scroll-mt-6 bg-linen">
      <div className="mx-auto grid grid-cols-1 max-w-7xl gap-14 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:py-28">
        <div className="lg:col-span-5">
          <h2
            id="how-heading"
            className="font-display text-4xl leading-[1.08] text-forest-deep sm:text-5xl"
          >
            As easy as messaging <em>the front desk</em>
          </h2>
          <ol className="mt-10 space-y-7">
            {STEPS.map((step) => (
              <li key={step.title} className="flex gap-4">
                <span className="mt-2 size-2 shrink-0 rounded-full bg-clay" aria-hidden />
                <div>
                  <p className="font-medium text-forest-deep">{step.title}</p>
                  <p className="mt-1 max-w-sm text-stone">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <div
            aria-label="Example: a patient asks for an eye exam on Saturday morning, picks 10:30 AM, and the visit is booked."
            role="img"
            className="rounded-3xl border border-sand bg-ivory p-5 shadow-lift sm:p-7"
          >
            <div className="flex justify-end">
              <p className="max-w-[80%] rounded-2xl rounded-br-md bg-forest px-4 py-2.5 text-sm text-primary-foreground">
                Eye exam on Saturday morning please
              </p>
            </div>

            <div className="mt-5 flex gap-3">
              <Mark className="size-8" />
              <div className="min-w-0 flex-1 space-y-3">
                <p className="w-fit rounded-2xl rounded-bl-md border border-sand bg-card px-4 py-2.5 text-sm">
                  Here are free times for an Eye Exam on Saturday morning:
                </p>
                <div className="flex flex-wrap gap-2">
                  {EXAMPLE_TIMES.map((t, i) => (
                    <span
                      key={t}
                      className={
                        i === 2
                          ? 'rounded-full bg-forest px-3.5 py-1.5 text-sm font-medium text-primary-foreground'
                          : 'rounded-full border border-sand-strong bg-card px-3.5 py-1.5 text-sm text-forest-deep'
                      }
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <div
                  ref={cardRef}
                  className="flex max-w-sm items-center justify-between gap-4 rounded-2xl border border-sand bg-card p-4 shadow-soft"
                >
                  <div>
                    <p className="font-medium text-forest-deep">Eye Exam</p>
                    <p className="mt-0.5 text-sm text-stone">Saturday at 10:30 AM · Rs 2,000</p>
                    <p className="mt-2 text-sm font-medium text-forest">Booked. See you then.</p>
                  </div>
                  {seen ? <ConfirmedSeal animate /> : <span className="size-11" aria-hidden />}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
