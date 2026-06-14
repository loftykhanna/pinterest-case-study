import type { LabelHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import styles from './Label.module.css';

type LabelProps = LabelHTMLAttributes<HTMLLabelElement> & {
  children: ReactNode;
};

export function Label({ children, className, ...props }: LabelProps) {
  return (
    <label className={cn(styles.label, className)} {...props}>
      {children}
    </label>
  );
}
