import { SearchInput } from '@/features/search/ui/SearchInput';
import { SearchResults } from '@/features/search/ui/SearchResults';
import { useSearchUrlSync } from '@/features/search/hooks/useSearchUrlSync';
import styles from './SearchPage.module.css';

export function SearchPage() {
  const handleSearch = useSearchUrlSync();

  return (
    <div className={styles.page}>
      <div className={styles.searchSection}>
        <SearchInput onSearch={handleSearch} />
      </div>
      <SearchResults />
    </div>
  );
}
