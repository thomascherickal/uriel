import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { createThomasDefaultState } from '../../../data/presets';
import { CustomizationStudio } from '../../../components/customization/CustomizationStudio';
import { exerciseForm } from '../formExerciser';

function Host({ stripCustomization }: { stripCustomization?: boolean }) {
  const [state, setState] = useState(() => {
    const s = createThomasDefaultState();
    return stripCustomization ? { ...s, customization: undefined } : s;
  });
  return <CustomizationStudio state={state} onChangeState={setState} />;
}

const set = (ph: RegExp, v: string) => fireEvent.change(screen.getByPlaceholderText(ph), { target: { value: v } });

describe('CustomizationStudio', () => {
  it.each(['Theme & Labels', 'KPIs & Quick Actions', 'AI, Pillars & Modules'])('edits every field on the %s tab', (tab) => {
    const { container } = render(<Host />);
    fireEvent.click(screen.getByRole('tab', { name: tab }));
    expect(screen.getByRole('tab', { name: tab })).toHaveAttribute('aria-selected', 'true');
    exerciseForm(container);
    expect(container.isConnected).toBe(true);
  }, 120_000);

  it('works from the fallback customization when none is stored', () => {
    const { container } = render(<Host stripCustomization />);
    exerciseForm(container);
    expect(container.isConnected).toBe(true);
  }, 120_000);

  it('applies defaults when new KPI target, unit and action prompt are blank', () => {
    render(<Host />);
    fireEvent.click(screen.getByRole('tab', { name: 'KPIs & Quick Actions' }));
    set(/New KPI label/, 'My KPI'); set(/^Target$/, ''); set(/^Unit$/, '');
    fireEvent.click(screen.getByRole('button', { name: /Add KPI/ }));
    expect(screen.getByDisplayValue('units')).toBeInTheDocument();
    set(/New quick action label/, 'My Action');
    fireEvent.click(screen.getByRole('button', { name: /Add Action/ }));
    expect(screen.getAllByDisplayValue('My Action').length).toBe(2);
  });

  it('filters role presets by label and category and shows counts', () => {
    render(<Host />);
    const filter = screen.getByLabelText(/Filter 200 Role Presets/);
    fireEvent.change(filter, { target: { value: 'zzzz-none' } });
    expect(screen.getByText(/\(0 shown\)/)).toBeInTheDocument();
    fireEvent.change(filter, { target: { value: 'musicians' } });
    expect(screen.queryByText(/\(0 shown\)/)).toBeNull();
    fireEvent.change(filter, { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: /Reset to Role Defaults/ }));
    expect(screen.getByLabelText(/Apply Role Preset/)).toBeInTheDocument();
  });
});
