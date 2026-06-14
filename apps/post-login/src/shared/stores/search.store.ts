import { create } from 'zustand';

export type RecentSearch = {
  query: string;
  imageUrl?: string;
};

const STORAGE_KEY = 'pinspire-recent-searches';
const MAX_RECENT = 10;

function loadRecentSearches(): RecentSearch[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as RecentSearch[];
  } catch {
    return [];
  }
}

function persistRecentSearches(searches: RecentSearch[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(searches));
}

type SearchState = {
  inputValue: string;
  submittedQuery: string;
  recentSearches: RecentSearch[];
  setInputValue: (value: string) => void;
  submitSearch: (query: string) => void;
  addRecentSearch: (query: string, imageUrl?: string) => void;
};

export const useSearchStore = create<SearchState>((set, get) => ({
  inputValue: '',
  submittedQuery: '',
  recentSearches: loadRecentSearches(),

  setInputValue: (value) => set({ inputValue: value }),

  submitSearch: (query) => {
    const trimmed = query.trim();
    set({ submittedQuery: trimmed, inputValue: trimmed });
  },

  addRecentSearch: (query, imageUrl) => {
    const trimmed = query.trim();
    if (!trimmed) return;

    const previous = get().recentSearches.find(
      (item) => item.query.toLowerCase() === trimmed.toLowerCase(),
    );

    const entry: RecentSearch = {
      query: trimmed,
      imageUrl: imageUrl ?? previous?.imageUrl,
    };

    const rest = get().recentSearches.filter(
      (item) => item.query.toLowerCase() !== trimmed.toLowerCase(),
    );

    const updated = [entry, ...rest].slice(0, MAX_RECENT);
    persistRecentSearches(updated);
    set({ recentSearches: updated });
  },
}));
