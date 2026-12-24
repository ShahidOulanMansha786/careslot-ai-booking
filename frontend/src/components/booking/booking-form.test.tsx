import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api';
import { clinic, MONDAY_8AM, mondaySlots } from '@/test/fixtures';
import { BookingForm } from './booking-form';

const create = vi.hoisted(() => ({ mutateAsync: vi.fn(), isPending: false }));
const availabilityFor = vi.hoisted(() => vi.fn());

vi.mock('@/hooks/use-appointments', () => ({
  useClinic: () => ({ data: clinic, isPending: false, isError: false }),
  useAvailability: availabilityFor,
  useCreateAppointment: () => create,
}));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(MONDAY_8AM);
  create.mutateAsync = vi.fn();
  availabilityFor.mockReturnValue({
    data: mondaySlots,
    isFetching: false,
    isError: false,
    refetch: vi.fn(),
  });
});
afterEach(() => vi.useRealTimers());

async function pickConsultationAt(time: string) {
  await userEvent.click(screen.getByRole('radio', { name: /Consultation/ }));
  await userEvent.click(screen.getByRole('button', { name: time }));
}

describe('BookingForm', () => {
  it('asks for a service before showing times', () => {
    render(<BookingForm onBooked={vi.fn()} />);
    expect(screen.getByText('Choose a service first to see free times.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm booking' })).toBeDisabled();
  });

  it('loads times for the first open day', async () => {
    render(<BookingForm onBooked={vi.fn()} />);
    await userEvent.click(screen.getByRole('radio', { name: /Consultation/ }));
    expect(availabilityFor).toHaveBeenLastCalledWith({
      serviceId: 'svc-consult',
      date: '2026-12-28',
    });
    expect(screen.getByRole('radio', { name: /Today/ })).toHaveAttribute('aria-checked', 'true');
  });

  it('books the chosen service and time with the notes', async () => {
    const booked = { id: 'a1' };
    create.mutateAsync.mockResolvedValue(booked);
    const onBooked = vi.fn();
    render(<BookingForm onBooked={onBooked} />);

    await pickConsultationAt('9:20 AM');
    expect(screen.getByText(/Consultation · Rs\s?1,500/)).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(/Notes for the clinic/), '  first visit  ');
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));

    expect(create.mutateAsync).toHaveBeenCalledWith({
      serviceId: 'svc-consult',
      startsAt: mondaySlots.slots[1].startsAt,
      notes: 'first visit',
      source: 'form',
      chatSessionId: undefined,
    });
    expect(onBooked).toHaveBeenCalledWith(booked);
  });

  it('clears the time and explains when someone else took it', async () => {
    create.mutateAsync.mockRejectedValue(
      new ApiError(409, 'SLOT_TAKEN', 'That time was just booked by someone else.'),
    );
    const onBooked = vi.fn();
    render(<BookingForm onBooked={onBooked} />);

    await pickConsultationAt('9:00 AM');
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));

    expect(screen.getByText('That time was just booked by someone else.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm booking' })).toBeDisabled();
    expect(onBooked).not.toHaveBeenCalled();
  });

  it('starts from a time picked on the landing page', () => {
    const startsAt = mondaySlots.slots[2].startsAt;
    render(
      <BookingForm
        initial={{ serviceId: 'svc-consult', date: '2026-12-28', startsAt }}
        onBooked={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: '2:00 PM' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Confirm booking' })).toBeEnabled();
  });
});
