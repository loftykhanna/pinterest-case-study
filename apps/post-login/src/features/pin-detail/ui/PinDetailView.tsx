import { usePin } from '@pins/api-client';
import { getOptimizedImageUrl } from '@pins/ui-components';
import { Link, useParams } from 'react-router-dom';
import styles from './PinDetailView.module.css';

const DETAIL_IMAGE_WIDTH = 600;

export function PinDetailView() {
  const { id } = useParams<{ id: string }>();
  const { data: pin, isLoading, isError } = usePin(id ?? '');

  if (isLoading) {
    return <p className={styles.status}>Loading pin...</p>;
  }

  if (isError || !pin) {
    return (
      <div className={styles.status}>
        <p>Pin not found.</p>
        <Link to="/search" className={styles.backLink}>
          Back to search
        </Link>
      </div>
    );
  }

  const imageSrc = getOptimizedImageUrl(
    pin.imageUrl,
    DETAIL_IMAGE_WIDTH,
    pin.width,
    pin.height,
  );

  return (
    <article className={styles.detail}>
      <Link to="/search" className={styles.backLink}>
        ← Back to search
      </Link>

      <div className={styles.layout}>
        <div className={styles.imageColumn}>
          <img
            src={imageSrc}
            alt={pin.title}
            className={styles.image}
            width={DETAIL_IMAGE_WIDTH}
          />
        </div>

        <div className={styles.contentColumn}>
          <h1 className={styles.title}>{pin.title}</h1>
          <p className={styles.description}>{pin.description}</p>
          {pin.tags && (
            <div className={styles.tags}>
              {pin.tags.split(' ').filter(Boolean).map((tag) => (
                <span key={tag} className={styles.tag}>
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
