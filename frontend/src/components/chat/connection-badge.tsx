import type { Connection } from './chat-provider';

const LABEL: Record<Exclude<Connection, 'online'>, string> = {
  connecting: 'Connecting…',
  offline: 'Reconnecting…',
};

// Only shown when something is wrong; a working connection needs no label
export function ConnectionBadge({ connection }: { connection: Connection }) {
  if (connection === 'online') return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground" role="status">
      <span className="size-2 animate-pulse rounded-full bg-amber-500" aria-hidden />
      {LABEL[connection]}
    </span>
  );
}
