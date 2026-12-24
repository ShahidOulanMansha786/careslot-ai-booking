import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { mondaySlots, TZ } from '@/test/fixtures';
import { SlotPicker } from './slot-picker';

const base = { timezone: TZ, loading: false, error: false, onChange: vi.fn(), onRetry: vi.fn() };

describe('SlotPicker', () => {
  it('groups free times into morning and afternoon', () => {
    render(<SlotPicker {...base} availability={mondaySlots} />);
    const morning = screen.getByRole('group', { name: 'Morning' });
    const afternoon = screen.getByRole('group', { name: 'Afternoon' });
    expect(morning).toHaveTextContent(/9:00\sAM/);
    expect(morning).toHaveTextContent(/9:20\sAM/);
    expect(afternoon).toHaveTextContent(/2:00\sPM/);
    expect(screen.queryByRole('group', { name: 'Evening' })).not.toBeInTheDocument();
  });

  it('picks a time and marks it as pressed', async () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <SlotPicker {...base} availability={mondaySlots} onChange={onChange} />,
    );
    await userEvent.click(screen.getByRole('button', { name: '9:20 AM' }));
    expect(onChange).toHaveBeenCalledWith(mondaySlots.slots[1].startsAt);

    rerender(
      <SlotPicker {...base} availability={mondaySlots} value={mondaySlots.slots[1].startsAt} />,
    );
    expect(screen.getByRole('button', { name: '9:20 AM' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('offers the next day when the clinic is closed', async () => {
    const onNextDay = vi.fn();
    render(
      <SlotPicker
        {...base}
        availability={{ date: '2026-12-27', closed: true, slots: [] }}
        onNextDay={onNextDay}
      />,
    );
    expect(screen.getByText('The clinic is closed on this day.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try the next day' }));
    expect(onNextDay).toHaveBeenCalled();
  });

  it('lets the patient retry when times fail to load', async () => {
    const onRetry = vi.fn();
    render(<SlotPicker {...base} error onRetry={onRetry} />);
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalled();
  });
});
