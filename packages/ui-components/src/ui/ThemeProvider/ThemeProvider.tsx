import type { ReactNode } from 'react';
import '../../styles/globals.css';

type ThemeProviderProps = {
  children: ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
  return <>{children}</>;
}
