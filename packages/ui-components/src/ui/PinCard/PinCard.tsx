import type { Pin } from '@pins/types';
import {
  getImageSrcSet,
  getOptimizedImageUrl,
  GRID_COLUMN_WIDTH,
} from '../../lib/image-url';
import styles from './PinCard.module.css';

type PinCardProps = {
  pin: Pin;
  columnWidth?: number;
  onClick?: (pin: Pin) => void;
};

export function PinCard({
  pin,
  columnWidth = GRID_COLUMN_WIDTH,
  onClick,
}: PinCardProps) {
  const src = getOptimizedImageUrl(
    pin.imageUrl,
    columnWidth,
    pin.width,
    pin.height,
  );
  const srcSet = getImageSrcSet(pin.imageUrl, columnWidth, pin.width);

  return (
    <article
      className={styles.card}
      onClick={() => onClick?.(pin)}
      role={onClick ? 'button' : 'article'}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? `View pin: ${pin.title}` : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick(pin);
        }
      }}
    >
      <div
        className={styles.imageWrapper}
        style={{ aspectRatio: `${pin.width} / ${pin.height}` }}
      >
        <img
          src={src}
          srcSet={srcSet}
          sizes={srcSet ? `${columnWidth}px` : undefined}
          alt={pin.title}
          className={styles.image}
          loading="lazy"
          decoding="async"
          width={columnWidth}
          height={Math.round((columnWidth / pin.width) * pin.height)}
        />
      </div>
      <div className={styles.content}>
        <h3 className={styles.title}>{pin.title}</h3>
        {pin.description && (
          <p className={styles.description}>{pin.description}</p>
        )}
      </div>
    </article>
  );
}
