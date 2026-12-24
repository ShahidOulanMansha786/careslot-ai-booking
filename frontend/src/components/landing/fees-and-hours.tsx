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

// Printed like the fee board on the clinic wall, straight from the clinic's data
export function FeesAndHours() {
  const { data, isPending, isError } = usePublicClinic();

  return (
    <section
      id="fees"
      aria-labelledby="fees-heading"
      className="scroll-mt-6 border-t-[3px] border-double border-letterhead px-5 py-16 sm:px-10 lg:px-14 lg:py-24"
    >
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2
            id="fees-heading"
            className="font-letterhead text-4xl text-letterhead-deep sm:text-5xl"
          >
            Schedule of fees
          </h2>
          <p className="mt-3 text-pencil">Paid at the clinic. Prices in Pakistani rupees.</p>

          {isError && (
            <p className="mt-8 text-pencil">The fee schedule could not load right now.</p>
          )}
          <table className="mt-8 w-full border-collapse text-left">
            <thead>
              <tr className="border-b-2 border-letterhead text-xs tracking-wide text-pencil uppercase">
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
                  <tr key={i} className="border-b border-rule">
                    <td className="py-4" colSpan={3}>
                      <Skeleton className="h-5 w-full" />
                    </td>
                  </tr>
                ))}
              {data?.services.map((s) => (
                <tr key={s.id} className="border-b border-rule align-baseline">
                  <th scope="row" className="py-4 pr-4 font-normal">
                    <span className="font-semibold text-letterhead-deep">{s.name}</span>
                    {s.description && (
                      <span className="mt-0.5 block text-sm text-pencil">{s.description}</span>
                    )}
                  </th>
                  <td className="py-4 text-right whitespace-nowrap text-pencil tabular-nums">
                    {s.durationMin} min
                  </td>
                  <td className="py-4 pl-4 text-right font-semibold whitespace-nowrap text-letterhead-deep tabular-nums">
                    {formatPrice(s.priceCents, data.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5">
          <div className="sheet rounded-sm border border-rule px-6 py-7 sm:px-8">
            <h2 className="font-letterhead text-3xl text-letterhead-deep">Clinic hours</h2>
            <p className="mt-1 text-sm text-pencil">Pakistan time (PKT)</p>
            <dl className="mt-6 divide-y divide-rule">
              {DAYS.map((day, i) => {
                const h = data?.hours.find((x) => x.weekday === WEEKDAY_INDEX[i]);
                return (
                  <div key={day} className="flex justify-between py-2.5 text-sm">
                    <dt className="text-letterhead-deep">{day}</dt>
                    <dd
                      className={
                        h ? 'tabular-nums text-letterhead-deep' : 'font-hand text-lg text-stamp'
                      }
                    >
                      {isPending
                        ? '…'
                        : h
                          ? `${clock(h.opensAt)} – ${clock(h.closesAt)}`
                          : 'closed'}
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
