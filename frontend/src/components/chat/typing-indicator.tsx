import { Monogram } from '@/components/brand/logo';

export function TypingIndicator() {
  return (
    <div className="flex items-center gap-2" role="status">
      <Monogram className="size-7 text-letterhead" />
      <span className="flex gap-1 rounded-2xl rounded-bl-md bg-muted px-3.5 py-3">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="size-1.5 rounded-full bg-pencil motion-safe:animate-[ink-dot_1.2s_cubic-bezier(.16,1,.3,1)_infinite]"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </span>
      <span className="sr-only">Assistant is typing</span>
    </div>
  );
}
