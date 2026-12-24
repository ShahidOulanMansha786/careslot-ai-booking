import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api';
import { clinic, slot } from '@/test/fixtures';
import { BookingConfirmCard } from './booking-confirm-card';

const create = vi.hoisted(() => ({
  mutate: vi.fn(),
  isPending: false,
  isSuccess: false,
  error: null as Error | null,
}));

vi.mock('@/hooks/use-appointments', () => ({
  useClinic: () => ({ data: clinic }),
  useCreateAppointment: () => create,
}));

const startsAt = slot('10:00').startsAt;
const draft = {
  serviceId: 'svc-consult',
  serviceName: 'Consultation',
  startsAt,
  notes: 'first visit',
};
const props = {
  draft,
  chatSessionId: 's1',
  active: true,
  booked: false,
  onChange: vi.fn(),
  onAskOtherTimes: vi.fn(),
};

beforeEach(() => {
  Object.assign(create, { mutate: vi.fn(), isPending: false, isSuccess: false, error: null });
});

describe('BookingConfirmCard', () => {
  it('shows the visit with its length and price in clinic time', () => {
    render(<BookingConfirmCard {...props} />);
    expect(screen.getByText('Consultation')).toBeInTheDocument();
    expect(screen.getByText(/Monday 28 December at 10:00\sAM/)).toBeInTheDocument();
    expect(screen.getByText(/20 min · Rs\s?1,500/)).toBeInTheDocument();
  });

  it('books the drafted time when the patient confirms', async () => {
    render(<BookingConfirmCard {...props} />);
    await userEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(create.mutate).toHaveBeenCalledWith({
      serviceId: 'svc-consult',
      startsAt,
      notes: 'first visit',
      source: 'chat',
      chatSessionId: 's1',
    });
  });

  it('shows the stamp instead of buttons once booked', () => {
    render(<BookingConfirmCard {...props} booked />);
    expect(screen.getByRole('status')).toHaveTextContent('Booked');
    expect(screen.getByRole('img', { name: 'CONFIRMED' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Confirm' })).not.toBeInTheDocument();
  });

  it('offers other times when the slot was just taken', async () => {
    create.error = new ApiError(409, 'SLOT_TAKEN', 'That time was just booked by someone else.');
    render(<BookingConfirmCard {...props} />);
    expect(screen.getByText('That time was just booked by someone else.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show other times' }));
    expect(props.onAskOtherTimes).toHaveBeenCalled();
  });

  it('has no buttons on an older card', () => {
    render(<BookingConfirmCard {...props} active={false} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
