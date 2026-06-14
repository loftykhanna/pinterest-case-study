import { AuthGuard } from '@/features/auth/ui/AuthGuard';
import { AppHeader } from '@/features/auth/ui/AppHeader';
import { CreatePinPage } from '@/page-components/create-pin-page/ui';
import { PinDetailPage } from '@/page-components/pin-detail-page/ui';
import { SearchPage } from '@/page-components/search-page/ui';
import { Navigate, Route, Routes } from 'react-router-dom';
import styles from './Routes.module.css';

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className={styles.layout}>
        <AppHeader />
        <main className={styles.main}>{children}</main>
      </div>
    </AuthGuard>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/search" replace />} />
      <Route
        path="/search"
        element={
          <AppLayout>
            <SearchPage />
          </AppLayout>
        }
      />
      <Route
        path="/create"
        element={
          <AppLayout>
            <CreatePinPage />
          </AppLayout>
        }
      />
      <Route
        path="/pin/:id"
        element={
          <AppLayout>
            <PinDetailPage />
          </AppLayout>
        }
      />
      <Route path="*" element={<Navigate to="/search" replace />} />
    </Routes>
  );
}
