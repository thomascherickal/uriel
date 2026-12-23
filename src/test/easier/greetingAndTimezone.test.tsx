import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { firstName, greetingFor } from '../../services/firstName';
import { deviceTimezone, listTimezones, localTimeIn } from '../../services/timezones';
import { GreetingCard } from '../../components/views/GreetingCard';
import { TimezoneCard } from '../../components/views/TimezoneCard';
import { createThomasDefaultState } from '../../data/presets';

describe('first name greeting', () => {
  it('prefers the preferred name, else the first word', () => {
    expect(firstName({ name: 'Thomas Cherickal' })).toBe('Thomas');
    expect(firstName({ name: 'Thomas Cherickal', preferredName: ' Tom ' })).toBe('Tom');
    expect(firstName({ name: '' })).toBe('');
  });

  it('greets by time of day and handles a missing name', () => {
    const p = { name: 'Ada Lovelace' };
    expect(greetingFor(p, new Date(2026, 0, 1, 8))).toBe('Good morning, Ada');
    expect(greetingFor(p, new Date(2026, 0, 1, 14))).toBe('Good afternoon, Ada');
    expect(greetingFor(p, new Date(2026, 0, 1, 20))).toBe('Good evening, Ada');
    expect(greetingFor({ name: '' }, new Date(2026, 0, 1, 8))).toBe('Good morning');
    expect(greetingFor(p)).toMatch(/^Good .+, Ada$/);
  });

  it('renders the greeting card', () => {
    const profile = { ...createThomasDefaultState().profile, name: 'Grace Hopper', preferredName: '' };
    render(<GreetingCard profile={profile} now={new Date(2026, 0, 1, 9)} />);
    expect(screen.getByText('Good morning, Grace')).toBeTruthy();
  });
});

describe('timezone', () => {
  it('lists zones, with and without Intl support, and formats local time', () => {
    expect(listTimezones()).toContain('UTC');
    const intl = Intl as unknown as { supportedValuesOf?: unknown }; const orig = intl.supportedValuesOf;
    intl.supportedValuesOf = undefined; expect(listTimezones()).toContain('Asia/Tokyo');
    intl.supportedValuesOf = () => ['Asia/Tokyo']; expect(listTimezones()).toEqual(['UTC', 'Asia/Tokyo']);
    intl.supportedValuesOf = orig;
    expect(localTimeIn('Asia/Tokyo', new Date(0))).toMatch(/\d/);
    expect(localTimeIn('Not/AZone')).toBe('');
    expect(deviceTimezone()).toBeTruthy();
  });

  it('changes the timezone and offers the device timezone', () => {
    const onChange = vi.fn();
    const { rerender } = render(<TimezoneCard timezone="Pacific/Auckland" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Your timezone'), { target: { value: 'Asia/Tokyo' } });
    expect(onChange).toHaveBeenCalledWith('Asia/Tokyo');
    fireEvent.click(screen.getByText(/Use my device timezone/));
    expect(onChange).toHaveBeenCalledWith(deviceTimezone());
    rerender(<TimezoneCard timezone="Mars/Base" onChange={onChange} />);
    expect(screen.getByText(/not recognised/)).toBeTruthy();
    rerender(<TimezoneCard timezone={deviceTimezone()} onChange={onChange} />);
    expect(screen.queryByText(/Use my device timezone/)).toBeNull();
  });
});
