import { useMe } from '@pins/api-client';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { PRE_LOGIN_URL } from '@/shared/config/env';
import { useAuthStore } from '@/shared/stores/auth.store';
import styles from './AuthGuard.module.css';

type AuthGuardProps = {
  children: ReactNode;
};

export function AuthGuard({ children }: AuthGuardProps) {
  const { data, isLoading, isError } = useMe();
  const setUser = useAuthStore((s) => s.setUser);

  useEffect(() => {
    if (data?.user) {
      setUser(data.user);
    }
  }, [data, setUser]);

  useEffect(() => {
    if (isError) {
      window.location.href = PRE_LOGIN_URL;
    }
  }, [isError]);

  if (isLoading) {
    return (
      <div className={styles.loading}>
        <p>Loading...</p>
      </div>
    );
  }

  if (isError || !data?.user) {
    return null;
  }

  return <>{children}</>;
}
