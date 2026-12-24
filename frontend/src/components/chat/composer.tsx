'use client';

import { SendHorizontal } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { MAX_MESSAGE_LENGTH } from '@careslot/shared';
import { Button } from '@/components/ui/button';

interface Props {
  disabled?: boolean;
  onSend: (text: string) => void;
}

export function Composer({ disabled, onSend }: Props) {
  const [text, setText] = useState('');
  const ref = useRef<HTMLTextAreaElement>(null);
  const inputId = useId();
  const trimmed = text.trim();
  const nearLimit = text.length > MAX_MESSAGE_LENGTH - 100;

  const submit = () => {
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
    ref.current?.focus();
  };

  return (
    <form
      className="flex items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <label htmlFor={inputId} className="sr-only">
        Message the assistant
      </label>
      <textarea
        ref={ref}
        id={inputId}
        rows={1}
        value={text}
        maxLength={MAX_MESSAGE_LENGTH}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
          }
        }}
        placeholder="Type your request…"
        className="field-sizing-content max-h-32 min-h-10 flex-1 resize-none rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm placeholder:text-muted-foreground focus-visible:border-ring"
      />
      <Button
        type="submit"
        size="icon"
        className="size-10 rounded-xl"
        disabled={!trimmed || disabled}
        aria-label="Send"
      >
        <SendHorizontal aria-hidden />
      </Button>
      {nearLimit && (
        <span className="sr-only" aria-live="polite">
          {MAX_MESSAGE_LENGTH - text.length} characters left
        </span>
      )}
    </form>
  );
}
