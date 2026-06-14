import { Button } from '@pins/ui-components';
import { useLogout } from '@pins/api-client';
import { Link } from 'react-router-dom';
import { PRE_LOGIN_URL } from '@/shared/config/env';
import { useAuthStore } from '@/shared/stores/auth.store';
import styles from './AppHeader.module.css';

export function AppHeader() {
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();

  const handleLogout = async () => {
    await logout.mutateAsync();
    window.location.href = PRE_LOGIN_URL;
  };

  return (
    <header className={styles.header}>
      <Link to="/search" className={styles.logo}>
        Pinspire
      </Link>
      <nav className={styles.nav}>
        <Link to="/search" className={styles.navLink}>
          Search
        </Link>
        <Link to="/create" className={styles.navLink}>
          Create Pin
        </Link>
        {user && <span className={styles.user}>{user.name}</span>}
        <Button variant="ghost" size="sm" onClick={handleLogout}>
          Logout
        </Button>
      </nav>
    </header>
  );
}
