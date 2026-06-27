'use client';

import { ThemeProvider } from '@/components/ThemeProvider';

export default function VerifyLayout({ children }) {
  return (
    <ThemeProvider>
      {children}
    </ThemeProvider>
  );
}
