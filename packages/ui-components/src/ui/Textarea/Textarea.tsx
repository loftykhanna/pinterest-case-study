'use client';

import type { TextareaHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import styles from './Textarea.module.css';

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
};

export function Textarea({ label, className, id, ...props }: TextareaProps) {
  const textareaId = id ?? props.name;

  return (
    <div className={styles.wrapper}>
      {label && <label htmlFor={textareaId}>{label}</label>}
      <textarea
        id={textareaId}
        className={cn(styles.textarea, className)}
        {...props}
      />
    </div>
  );
}
