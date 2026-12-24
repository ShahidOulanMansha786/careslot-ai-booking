'use client';

import { useEffect, useRef, useState } from 'react';
import { Stamp } from '@/components/brand/stamp';

const EXAMPLE_TIMES = ['10:00', '10:15', '10:30', '10:45'];

// A worked example on the pad. The stamp presses once when the slip scrolls into view.
export function HowItWorks() {
  const slipRef = useRef<HTMLDivElement>(null);
  const [stamped, setStamped] = useState(false);

  useEffect(() => {
    const el = slipRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setStamped(true);
          observer.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="how"
      aria-labelledby="how-heading"
      className="scroll-mt-6 px-5 py-16 sm:px-10 lg:px-14 lg:py-24"
    >
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2
            id="how-heading"
            className="font-letterhead text-4xl leading-[1.1] text-letterhead-deep sm:text-5xl"
          >
            How a booking is written
          </h2>
          <p className="mt-5 max-w-sm text-pencil">
            The assistant only reads what you ask. Every time it offers comes straight from the
            clinic&apos;s diary, and nothing is booked until you press Confirm.
          </p>
          <p className="mt-6 text-xs font-medium tracking-wide text-pencil uppercase">Example</p>
        </div>

        <ol className="space-y-10 lg:col-span-8">
          <li className="grid gap-3 sm:grid-cols-[9rem_1fr] sm:gap-6">
            <p className="font-letterhead text-xl text-letterhead">You write</p>
            <p className="font-hand border-b-2 border-ballpoint/60 pb-1 text-2xl text-ballpoint sm:text-3xl">
              eye exam on saturday morning please
            </p>
          </li>

          <li className="grid gap-3 sm:grid-cols-[9rem_1fr] sm:gap-6">
            <p className="font-letterhead text-xl text-letterhead">We offer real times</p>
            <div>
              <p className="text-sm text-pencil">Eye Exam · Saturday · 30 min</p>
              <div className="mt-3 grid max-w-md grid-cols-4 gap-2">
                {EXAMPLE_TIMES.map((t, i) => (
                  <span
                    key={t}
                    className={
                      i === 2
                        ? 'slip grid h-14 place-items-center rounded-sm border-solid border-stamp bg-stamp-soft font-semibold text-stamp'
                        : 'slip grid h-14 place-items-center rounded-sm font-semibold text-letterhead'
                    }
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </li>

          <li className="grid gap-3 sm:grid-cols-[9rem_1fr] sm:gap-6">
            <p className="font-letterhead text-xl text-letterhead">You confirm</p>
            <div
              ref={slipRef}
              className="relative max-w-md rounded-sm border border-rule bg-white px-5 py-5 pr-36 shadow-[0_14px_28px_-20px_rgb(10_58_62/0.5)]"
            >
              <p className="font-semibold text-letterhead-deep">Eye Exam</p>
              <p className="mt-1 text-sm text-pencil">Saturday at 10:30 AM · Rs 2,000</p>
              <p className="mt-3 text-sm font-medium text-success">Booked. See you then.</p>
              <span className="absolute top-1/2 right-3 -translate-y-1/2">
                {stamped ? (
                  <Stamp animate size={118} detail="SAT 10:30" />
                ) : (
                  <span className="block size-[118px]" aria-hidden />
                )}
              </span>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
