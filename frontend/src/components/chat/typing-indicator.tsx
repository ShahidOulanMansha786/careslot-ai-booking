import { Mark } from '@/components/brand/logo';

export function TypingIndicator() {
  return (
    <div className="flex items-center gap-2" role="status">
      <Mark className="size-8" />
      <span className="flex gap-1 rounded-2xl rounded-bl-md border border-sand bg-card px-4 py-3.5">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="size-1.5 rounded-full bg-sage motion-safe:animate-[typing-dot_1.2s_cubic-bezier(.16,1,.3,1)_infinite]"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </span>
      <span className="sr-only">Assistant is typing</span>
    </div>
  );
}
