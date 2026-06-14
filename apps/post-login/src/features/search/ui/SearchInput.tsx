import { useSearchSuggestions } from '@pins/api-client';
import { SearchBar, useDebouncedValue } from '@pins/ui-components';
import { useSearchStore } from '@/shared/stores/search.store';

type SearchInputProps = {
  onSearch: (query: string) => void;
};

export function SearchInput({ onSearch }: SearchInputProps) {
  const inputValue = useSearchStore((s) => s.inputValue);
  const setInputValue = useSearchStore((s) => s.setInputValue);
  const recentSearches = useSearchStore((s) => s.recentSearches);
  const debouncedInput = useDebouncedValue(inputValue, 300);

  const { data, isLoading } = useSearchSuggestions(debouncedInput);

  return (
    <SearchBar
      value={inputValue}
      onChange={setInputValue}
      onSearch={onSearch}
      suggestions={data?.suggestions ?? []}
      isLoadingSuggestions={isLoading && debouncedInput.length > 0}
      recentSearches={recentSearches}
      placeholder="Search"
    />
  );
}
