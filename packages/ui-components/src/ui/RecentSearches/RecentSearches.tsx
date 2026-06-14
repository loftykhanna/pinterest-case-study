'use client';

import { useEffect, useId, useState } from 'react';
import { cn } from '../../lib/cn';
import styles from './RecentSearches.module.css';

export type RecentSearchItem = {
  query: string;
  imageUrl?: string;
};

type RecentSearchesProps = {
  items: RecentSearchItem[];
  onSelect: (query: string) => void;
  onDismiss?: () => void;
};

export function RecentSearches({
  items,
  onSelect,
  onDismiss,
}: RecentSearchesProps) {
  const listboxId = useId();
  const headingId = `${listboxId}-heading`;
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    setActiveIndex(-1);
  }, [items]);

  useEffect(() => {
    if (items.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, items.length - 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && activeIndex >= 0) {
        e.preventDefault();
        onSelect(items[activeIndex].query);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onDismiss?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [items, activeIndex, onSelect, onDismiss]);

  if (items.length === 0) return null;

  return (
    <div className={styles.panel} role="region" aria-labelledby={headingId}>
      <h3 id={headingId} className={styles.heading}>
        Recent activity
      </h3>
      <ul
        id={listboxId}
        className={styles.list}
        role="listbox"
        aria-label="Recent searches"
      >
        {items.map((item, index) => (
          <li
            key={item.query}
            className={cn(styles.item, index === activeIndex && styles.itemActive)}
            role="option"
            aria-selected={index === activeIndex}
          >
            <button
              type="button"
              className={styles.button}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onSelect(item.query)}
              onMouseEnter={() => setActiveIndex(index)}
              aria-label={`Search for ${item.query}`}
            >
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt=""
                  aria-hidden
                  className={styles.thumbnail}
                />
              ) : (
                <span className={styles.thumbnailPlaceholder} aria-hidden />
              )}
              <span className={styles.label}>{item.query}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
