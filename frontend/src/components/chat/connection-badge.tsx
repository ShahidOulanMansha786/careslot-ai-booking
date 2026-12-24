import { cn } from '@/lib/utils';
import type { Connection } from './chat-provider';

const LABEL: Record<Connection, string> = {
  online: 'Online',
  connecting: 'Connecting…',
  offline: 'Reconnecting…',
};

export function ConnectionBadge({ connection }: { connection: Connection }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground" role="status">
      <span
        className={cn(
          'size-2 rounded-full',
          connection === 'online' ? 'bg-success' : 'animate-pulse bg-amber-500',
        )}
        aria-hidden
      />
      {LABEL[connection]}
    </span>
  );
}
