import type { Pin } from '@pins/types';
import Image from 'next/image';
import Link from 'next/link';
import { toAbsoluteImageUrl, toAbsoluteUrl } from '@/infrastructure/config/site';
import { getPublicPinPath } from '@/infrastructure/services/pin-detail.service';
import styles from './PinDetailPublic.module.css';

type PinDetailPublicProps = {
  pin: Pin;
  postLoginUrl: string;
};

function buildImageObjectJsonLd(pin: Pin, pageUrl: string, imageUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ImageObject',
    name: pin.title,
    description: pin.description,
    contentUrl: imageUrl,
    url: pageUrl,
    width: pin.width,
    height: pin.height,
  };
}

export function PinDetailPublic({ pin, postLoginUrl }: PinDetailPublicProps) {
  const isLocalUpload = pin.imageUrl.startsWith('/uploads/');
  const pageUrl = toAbsoluteUrl(getPublicPinPath(pin.id));
  const absoluteImage = toAbsoluteImageUrl(pin.imageUrl);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.logo}>
          Pinspire
        </Link>
        <nav className={styles.nav} aria-label="Public navigation">
          <Link href="/" className={styles.navLink}>
            Log in
          </Link>
          <a href={`${postLoginUrl}/search`} className={styles.navLink}>
            Search pins
          </a>
        </nav>
      </header>

      <main className={styles.main}>
        <article className={styles.layout}>
          <div className={styles.imageColumn}>
            {isLocalUpload ? (
              <Image
                src={pin.imageUrl}
                alt={pin.title}
                width={pin.width}
                height={pin.height}
                className={styles.image}
                priority
                sizes="(max-width: 768px) 100vw, 600px"
              />
            ) : (
              <img
                src={pin.imageUrl}
                alt={pin.title}
                className={styles.image}
                width={pin.width}
                height={pin.height}
                fetchPriority="high"
                decoding="async"
              />
            )}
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
        </article>
      </main>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildImageObjectJsonLd(pin, pageUrl, absoluteImage),
          ),
        }}
      />
    </div>
  );
}
