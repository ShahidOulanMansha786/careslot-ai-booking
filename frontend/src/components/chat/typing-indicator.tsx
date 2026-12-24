import { Bot } from 'lucide-react';

export function TypingIndicator() {
  return (
    <div className="flex items-center gap-2" role="status">
      <span className="grid size-7 place-items-center rounded-full bg-primary-soft text-primary">
        <Bot className="size-4" aria-hidden />
      </span>
      <span className="flex gap-1 rounded-2xl rounded-bl-md bg-muted px-3.5 py-3">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="size-1.5 animate-bounce rounded-full bg-muted-foreground/70 motion-reduce:animate-none"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </span>
      <span className="sr-only">Assistant is typing</span>
    </div>
  );
}
