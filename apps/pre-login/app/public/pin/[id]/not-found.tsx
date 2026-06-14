import Link from 'next/link';
import styles from './not-found.module.css';

export default function PublicPinNotFound() {
  return (
    <main className={styles.main}>
      <h1 className={styles.title}>Pin not found</h1>
      <p className={styles.message}>
        This pin does not exist or is not publicly available.
      </p>
      <Link href="/" className={styles.link}>
        Go to Pinspire
      </Link>
    </main>
  );
}
