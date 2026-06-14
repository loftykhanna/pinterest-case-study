import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SuggestionList } from './SuggestionList';

describe('SuggestionList', () => {
  it('selects suggestion with Enter after ArrowDown', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <SuggestionList
        suggestions={['alpha', 'beta']}
        onSelect={onSelect}
        query="a"
      />,
    );

    await user.keyboard('{ArrowDown}{Enter}');

    expect(onSelect).toHaveBeenCalledWith('alpha');
  });

  it('calls onDismiss when Escape is pressed', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();

    render(
      <SuggestionList
        suggestions={['alpha']}
        onSelect={vi.fn()}
        onDismiss={onDismiss}
        query="a"
      />,
    );

    await user.keyboard('{Escape}');

    expect(onDismiss).toHaveBeenCalled();
  });
});
