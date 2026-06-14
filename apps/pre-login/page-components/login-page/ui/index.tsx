import { LoginForm } from '@/features/login/ui/LoginForm';
import styles from './LoginPage.module.css';

export function LoginPage() {
  return (
    <main className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.pinGrid}>
          <div className={styles.pin} style={{ height: 180, background: '#e60023' }} />
          <div className={styles.pin} style={{ height: 240, background: '#7656c8' }} />
          <div className={styles.pin} style={{ height: 160, background: '#1a7a4c' }} />
          <div className={styles.pin} style={{ height: 200, background: '#f5a623' }} />
          <div className={styles.pin} style={{ height: 220, background: '#0066cc' }} />
          <div className={styles.pin} style={{ height: 170, background: '#d4a574' }} />
        </div>
      </div>
      <div className={styles.formSection}>
        <LoginForm />
      </div>
    </main>
  );
}
