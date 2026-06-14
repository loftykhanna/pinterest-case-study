import { useCreatePin, useUploadImage } from '@pins/api-client';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNetworkStatus } from '@/shared/hooks/useNetworkStatus';
import { ImageDropzone } from './ImageDropzone';
import styles from './CreatePinForm.module.css';

type CreatePinFormProps = {
  onLoadingChange?: (loading: boolean) => void;
  onImageChange?: (hasImage: boolean) => void;
};

export function CreatePinForm({
  onLoadingChange,
  onImageChange,
}: CreatePinFormProps) {
  const navigate = useNavigate();
  const isOnline = useNetworkStatus();
  const uploadImage = useUploadImage();
  const createPin = useCreatePin();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [titleError, setTitleError] = useState('');
  const [imageError, setImageError] = useState('');
  const [submitError, setSubmitError] = useState('');

  const formEnabled = Boolean(file);

  const handleFileSelect = (selected: File) => {
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    setImageError('');
    setSubmitError('');
    onImageChange?.(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTitleError('');
    setImageError('');
    setSubmitError('');

    if (!file) {
      setImageError('Please choose an image to upload');
      return;
    }

    if (!title.trim()) {
      setTitleError('Please add a title');
      return;
    }

    if (!isOnline) {
      setSubmitError('You appear to be offline. Reconnect and try again.');
      return;
    }

    onLoadingChange?.(true);

    try {
      const upload = await uploadImage.mutateAsync(file);
      await createPin.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        imageUrl: upload.imageUrl,
        width: upload.width,
        height: upload.height,
      });
      navigate('/search');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to create pin');
    } finally {
      onLoadingChange?.(false);
    }
  };

  const isLoading = uploadImage.isPending || createPin.isPending;

  return (
    <form
      id="create-pin-form"
      className={styles.form}
      onSubmit={handleSubmit}
      noValidate
      aria-busy={isLoading}
    >
      <div className={styles.mediaColumn}>
        <ImageDropzone
          onFileSelect={handleFileSelect}
          previewUrl={previewUrl}
          invalid={Boolean(imageError)}
          error={imageError}
        />
      </div>

      <div className={styles.fieldsColumn}>
        <div
          className={`${styles.field} ${!formEnabled ? styles.fieldDisabled : ''} ${titleError ? styles.fieldInvalid : ''}`}
        >
          <span className={styles.fieldLabel}>Title</span>
          <input
            className={styles.fieldInput}
            name="title"
            value={title}
            disabled={!formEnabled}
            onChange={(e) => {
              setTitle(e.target.value);
              setTitleError('');
              setSubmitError('');
            }}
            placeholder="Add a title"
            aria-invalid={Boolean(titleError)}
            aria-describedby={titleError ? 'create-pin-title-error' : undefined}
          />
          {titleError && (
            <span id="create-pin-title-error" className={styles.fieldError} role="alert">
              {titleError}
            </span>
          )}
        </div>

        <div
          className={`${styles.field} ${!formEnabled ? styles.fieldDisabled : ''}`}
        >
          <span className={styles.fieldLabel}>Description</span>
          <textarea
            className={styles.fieldTextarea}
            name="description"
            value={description}
            disabled={!formEnabled}
            onChange={(e) => {
              setDescription(e.target.value);
              setSubmitError('');
            }}
            placeholder="Add a detailed description"
            rows={3}
          />
          {submitError && (
            <span id="create-pin-submit-error" className={styles.fieldError} role="alert">
              {submitError}
            </span>
          )}
        </div>
      </div>

      <input type="submit" hidden disabled={isLoading} />
    </form>
  );
}
