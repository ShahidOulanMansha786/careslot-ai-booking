import Link from 'next/link';
import { CalendarCheck2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn('inline-flex items-center gap-2 font-semibold', className)}>
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
        <CalendarCheck2 className="size-4.5" aria-hidden />
      </span>
      <span className="text-lg tracking-tight">CareSlot</span>
    </Link>
  );
}
