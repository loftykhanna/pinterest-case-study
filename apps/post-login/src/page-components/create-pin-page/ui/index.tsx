import { useState } from 'react';
import { CreatePinForm } from '@/features/create-pin/ui/CreatePinForm';
import styles from './CreatePinPage.module.css';

export function CreatePinPage() {
  const [isPublishing, setIsPublishing] = useState(false);
  const [hasImage, setHasImage] = useState(false);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Create Pin</h1>
        <div className={styles.headerActions}>
          <button
            type="submit"
            form="create-pin-form"
            className={styles.publish}
            disabled={!hasImage || isPublishing}
            aria-busy={isPublishing}
          >
            {isPublishing ? 'Publishing...' : 'Publish'}
          </button>
        </div>
      </div>
      <CreatePinForm
        onLoadingChange={setIsPublishing}
        onImageChange={setHasImage}
      />
    </div>
  );
}
