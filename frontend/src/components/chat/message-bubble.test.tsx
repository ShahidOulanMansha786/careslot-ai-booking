import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { formatTime } from '@/lib/datetime';
import { slot, TZ } from '@/test/fixtures';
import type { UiMessage } from './chat-state';
import { MessageBubble } from './message-bubble';

function message(extra: Partial<UiMessage>): UiMessage {
  return {
    id: 'm1',
    sessionId: 's1',
    role: 'assistant',
    content: 'Here are the free times.',
    metadata: {},
    createdAt: '2026-12-28T03:00:00Z',
    ...extra,
  };
}

const handlers = () => ({ onRetry: vi.fn(), onSend: vi.fn(), onOpenForm: vi.fn() });

describe('MessageBubble', () => {
  it('sends the time when a free time chip is tapped', async () => {
    const h = handlers();
    const nine = slot('09:00');
    render(
      <ul>
        <MessageBubble
          {...h}
          message={message({ metadata: { slots: [nine] } })}
          timezone={TZ}
          active
          booked={false}
        />
      </ul>,
    );
    expect(screen.getByText(/Assistant said:/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '9:00 AM' }));
    expect(h.onSend).toHaveBeenCalledWith(formatTime(nine.startsAt, TZ));
  });

  it('disables chips on older messages', () => {
    render(
      <ul>
        <MessageBubble
          {...handlers()}
          message={message({ metadata: { suggestions: ['Tomorrow morning'] } })}
          timezone={TZ}
          active={false}
          booked={false}
        />
      </ul>,
    );
    expect(screen.getByRole('button', { name: 'Tomorrow morning' })).toBeDisabled();
  });

  it('lets the patient retry a message that failed to send', async () => {
    const h = handlers();
    const failed = message({ role: 'user', content: 'checkup tomorrow', delivery: 'failed' });
    render(
      <ul>
        <MessageBubble {...h} message={failed} timezone={TZ} active={false} booked={false} />
      </ul>,
    );
    expect(screen.getByText(/You said:/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(h.onRetry).toHaveBeenCalledWith(failed);
  });

  it('opens the form when the assistant falls back to it', async () => {
    const h = handlers();
    const draft = { serviceId: 'svc-consult', unclearTurns: 2 };
    render(
      <ul>
        <MessageBubble
          {...h}
          message={message({ metadata: { fallback: true, draft } })}
          timezone={TZ}
          active
          booked={false}
        />
      </ul>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open booking form' }));
    expect(h.onOpenForm).toHaveBeenCalledWith(draft);
  });
});
