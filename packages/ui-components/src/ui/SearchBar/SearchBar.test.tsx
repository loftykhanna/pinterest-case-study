import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from './SearchBar';

describe('SearchBar', () => {
  it('calls onSearch when form is submitted', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const onChange = vi.fn();

    render(
      <SearchBar
        value="garden"
        onChange={onChange}
        onSearch={onSearch}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledWith('garden');
  });

  it('shows recent searches on focus when input is empty', async () => {
    const user = userEvent.setup();

    render(
      <SearchBar
        value=""
        onChange={vi.fn()}
        onSearch={vi.fn()}
        recentSearches={[{ query: 'sunset', imageUrl: 'https://example.com/a.jpg' }]}
      />,
    );

    await user.click(screen.getByRole('combobox', { name: 'Search pins' }));

    expect(screen.getByText('Recent activity')).toBeInTheDocument();
    expect(screen.getByText('sunset')).toBeInTheDocument();
  });

  it('selects a suggestion and triggers search', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const onChange = vi.fn();

    render(
      <SearchBar
        value="gar"
        onChange={onChange}
        onSearch={onSearch}
        suggestions={['garden', 'garlic']}
      />,
    );

    await user.click(screen.getByRole('combobox', { name: 'Search pins' }));
    await user.click(screen.getByRole('option', { name: 'garden' }));

    expect(onChange).toHaveBeenCalledWith('garden');
    expect(onSearch).toHaveBeenCalledWith('garden');
    expect(screen.queryByRole('option', { name: 'garden' })).not.toBeInTheDocument();
  });
});
