'use client';

import type { InputHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import styles from './Input.module.css';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  error?: string;
  label?: string;
};

export function Input({ error, className, label, id, ...props }: InputProps) {
  const inputId = id ?? props.name;

  return (
    <div className={styles.wrapper}>
      {label && <label htmlFor={inputId}>{label}</label>}
      <input
        id={inputId}
        className={cn(styles.input, error && styles.inputError, className)}
        {...props}
      />
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}
