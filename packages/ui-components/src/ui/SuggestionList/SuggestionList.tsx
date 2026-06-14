'use client';

import { useEffect, useId, useState } from 'react';
import { cn } from '../../lib/cn';
import styles from './SuggestionList.module.css';

type SuggestionListProps = {
  suggestions: string[];
  isLoading?: boolean;
  onSelect: (suggestion: string) => void;
  onDismiss?: () => void;
  query: string;
};

export function SuggestionList({
  suggestions,
  isLoading = false,
  onSelect,
  onDismiss,
}: SuggestionListProps) {
  const listboxId = useId();
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    setActiveIndex(-1);
  }, [suggestions]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (suggestions.length === 0) {
        if (e.key === 'Escape') {
          onDismiss?.();
        }
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && activeIndex >= 0) {
        e.preventDefault();
        onSelect(suggestions[activeIndex]);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onDismiss?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [suggestions, activeIndex, onSelect, onDismiss]);

  if (isLoading) {
    return (
      <ul
        id={listboxId}
        className={styles.list}
        role="listbox"
        aria-label="Search suggestions"
        aria-busy="true"
      >
        <li className={styles.loading} role="status">
          Loading suggestions...
        </li>
      </ul>
    );
  }

  if (suggestions.length === 0) {
    return (
      <ul
        id={listboxId}
        className={styles.list}
        role="listbox"
        aria-label="Search suggestions"
      >
        <li className={styles.empty} role="status">
          No suggestions found
        </li>
      </ul>
    );
  }

  return (
    <ul
      id={listboxId}
      className={styles.list}
      role="listbox"
      aria-label="Search suggestions"
    >
      {suggestions.map((suggestion, index) => (
        <li
          key={suggestion}
          id={`${listboxId}-option-${index}`}
          role="option"
          aria-selected={index === activeIndex}
          className={cn(styles.item, index === activeIndex && styles.itemActive)}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onSelect(suggestion)}
          onMouseEnter={() => setActiveIndex(index)}
        >
          {suggestion}
        </li>
      ))}
    </ul>
  );
}
