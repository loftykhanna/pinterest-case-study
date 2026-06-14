'use client';

import { useEffect, useState } from 'react';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { Button } from '../Button/Button';
import { RecentSearches, type RecentSearchItem } from '../RecentSearches/RecentSearches';
import { SuggestionList } from '../SuggestionList/SuggestionList';
import styles from './SearchBar.module.css';

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  onSearch: (query: string) => void;
  suggestions?: string[];
  isLoadingSuggestions?: boolean;
  onSuggestionSelect?: (suggestion: string) => void;
  recentSearches?: RecentSearchItem[];
  placeholder?: string;
};

export function SearchBar({
  value,
  onChange,
  onSearch,
  suggestions = [],
  isLoadingSuggestions = false,
  onSuggestionSelect,
  recentSearches = [],
  placeholder = 'Search for pins...',
}: SearchBarProps) {
  const debouncedValue = useDebouncedValue(value, 300);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const showRecentSearches =
    dropdownOpen && value.length === 0 && recentSearches.length > 0;

  const showSuggestions =
    dropdownOpen &&
    value.length > 0 &&
    (suggestions.length > 0 || isLoadingSuggestions);

  const dropdownVisible = showRecentSearches || showSuggestions;

  const dismissDropdown = () => setDropdownOpen(false);

  const selectQuery = (query: string) => {
    dismissDropdown();
    onChange(query);
    onSearch(query);
    onSuggestionSelect?.(query);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dismissDropdown();
    onSearch(value.trim());
  };

  useEffect(() => {
    if (!dropdownVisible) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismissDropdown();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dropdownVisible]);

  return (
    <form className={styles.wrapper} onSubmit={handleSubmit}>
      <div className={styles.inputRow}>
        <input
          type="search"
          className={styles.input}
          value={value}
          onChange={(e) => {
            setDropdownOpen(true);
            onChange(e.target.value);
          }}
          onFocus={() => setDropdownOpen(true)}
          placeholder={placeholder}
          aria-label="Search pins"
          role="combobox"
          aria-expanded={dropdownVisible}
          aria-controls="search-dropdown"
          aria-autocomplete="list"
          aria-haspopup="listbox"
          autoComplete="off"
        />
        <Button type="submit" className={styles.searchButton} size="sm">
          Search
        </Button>
      </div>
      {dropdownVisible && (
        <div
          id="search-dropdown"
          className={styles.dropdown}
          onMouseDown={(e) => e.preventDefault()}
        >
          {showRecentSearches && (
            <RecentSearches
              items={recentSearches}
              onSelect={selectQuery}
              onDismiss={dismissDropdown}
            />
          )}
          {showSuggestions && (
            <SuggestionList
              suggestions={suggestions}
              isLoading={isLoadingSuggestions}
              onSelect={selectQuery}
              onDismiss={dismissDropdown}
              query={debouncedValue}
            />
          )}
        </div>
      )}
    </form>
  );
}

export { useDebouncedValue };
