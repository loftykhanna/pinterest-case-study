import { useCallback, useState } from 'react';
import styles from './ImageDropzone.module.css';

type ImageDropzoneProps = {
  onFileSelect: (file: File) => void;
  previewUrl: string | null;
  invalid?: boolean;
  error?: string;
};

function UploadIcon() {
  return (
    <svg
      className={styles.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
    >
      <path d="M12 16V4m0 0l-4 4m4-4l4 4" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
    </svg>
  );
}

export function ImageDropzone({
  onFileSelect,
  previewUrl,
  invalid = false,
  error,
}: ImageDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputId = 'create-pin-file-input';

  const handleFile = useCallback(
    (file: File | undefined) => {
      if (file && file.type.startsWith('image/')) {
        onFileSelect(file);
      }
    },
    [onFileSelect],
  );

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div>
      <label
        htmlFor={inputId}
        className={`${styles.dropzone} ${previewUrl ? styles.dropzonePreview : ''} ${isDragging ? styles.dragging : ''} ${invalid ? styles.invalid : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
      >
        <input
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className={styles.hiddenInput}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        {previewUrl ? (
          <>
            <img src={previewUrl} alt="Preview" className={styles.preview} />
            <span className={styles.editButton} aria-hidden>
              <EditIcon />
            </span>
          </>
        ) : (
          <div className={styles.placeholder}>
            <UploadIcon />
            <p className={styles.mainText}>Choose a file or drag and drop it here</p>
            <p className={styles.hint}>
              We recommend using high-quality .jpg files less than 20 MB or .mp4
              files less than 200 MB.
            </p>
          </div>
        )}
      </label>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
