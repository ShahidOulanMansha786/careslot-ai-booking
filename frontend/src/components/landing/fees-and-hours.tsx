'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { usePublicClinic } from '@/hooks/use-public';
import { formatPrice } from '@/lib/datetime';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const WEEKDAY_INDEX = [1, 2, 3, 4, 5, 6, 0];

function clock(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number) as [number, number];
  const suffix = h >= 12 ? 'pm' : 'am';
  const hour = h % 12 || 12;
  return m ? `${hour}:${String(m).padStart(2, '0')} ${suffix}` : `${hour} ${suffix}`;
}

// Fees and opening hours, straight from the clinic's data
export function FeesAndHours() {
  const { data, isPending, isError } = usePublicClinic();

  return (
    <section
      id="fees"
      aria-labelledby="fees-heading"
      className="mx-auto max-w-7xl scroll-mt-6 px-5 py-20 sm:px-8 lg:py-28"
    >
      <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <h2 id="fees-heading" className="font-display text-4xl text-forest-deep sm:text-5xl">
            Fees
          </h2>
          <p className="mt-3 text-stone">Paid at the clinic. Prices in Pakistani rupees.</p>

          {isError && <p className="mt-8 text-stone">Fees could not load right now.</p>}
          <table className="mt-8 w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-sand-strong text-sm text-stone">
                <th scope="col" className="py-2 font-medium">
                  Service
                </th>
                <th scope="col" className="py-2 text-right font-medium">
                  Time
                </th>
                <th scope="col" className="py-2 text-right font-medium">
                  Fee
                </th>
              </tr>
            </thead>
            <tbody>
              {isPending &&
                Array.from({ length: 5 }, (_, i) => (
                  <tr key={i} className="border-b border-sand">
                    <td className="py-4" colSpan={3}>
                      <Skeleton className="h-5 w-full" />
                    </td>
                  </tr>
                ))}
              {data?.services.map((s) => (
                <tr key={s.id} className="border-b border-sand align-baseline">
                  <th scope="row" className="py-5 pr-4 font-normal">
                    <span className="font-display text-xl text-forest-deep">{s.name}</span>
                    {s.description && (
                      <span className="mt-1 block text-sm text-stone">{s.description}</span>
                    )}
                  </th>
                  <td className="py-5 text-right whitespace-nowrap text-stone tabular-nums">
                    {s.durationMin} min
                  </td>
                  <td className="py-5 pl-4 text-right font-medium whitespace-nowrap text-forest-deep tabular-nums">
                    {formatPrice(s.priceCents, data.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-4 lg:col-start-9">
          <div className="rounded-3xl border border-sand bg-card px-6 py-7 shadow-soft sm:px-8">
            <h2 className="font-display text-3xl text-forest-deep">Opening hours</h2>
            <p className="mt-1 text-sm text-stone">Pakistan time (PKT)</p>
            <dl className="mt-6 divide-y divide-sand">
              {DAYS.map((day, i) => {
                const h = data?.hours.find((x) => x.weekday === WEEKDAY_INDEX[i]);
                return (
                  <div key={day} className="flex justify-between py-3 text-sm">
                    <dt className="text-forest-deep">{day}</dt>
                    <dd className={h ? 'tabular-nums text-forest-deep' : 'text-clay'}>
                      {isPending
                        ? '…'
                        : h
                          ? `${clock(h.opensAt)} – ${clock(h.closesAt)}`
                          : 'Closed'}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
