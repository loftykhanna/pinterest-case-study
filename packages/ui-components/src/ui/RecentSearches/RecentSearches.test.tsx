import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RecentSearches } from './RecentSearches';

describe('RecentSearches', () => {
  it('calls onSelect when a recent search is clicked', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <RecentSearches
        items={[{ query: 'beach sunset' }]}
        onSelect={onSelect}
      />,
    );

    await user.click(
      screen.getByRole('button', { name: 'Search for beach sunset' }),
    );

    expect(onSelect).toHaveBeenCalledWith('beach sunset');
  });

  it('highlights next item with ArrowRight and selects with Enter', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <RecentSearches
        items={[{ query: 'first' }, { query: 'second' }]}
        onSelect={onSelect}
      />,
    );

    await user.keyboard('{ArrowRight}{ArrowRight}{Enter}');

    expect(onSelect).toHaveBeenCalledWith('second');
  });
});
