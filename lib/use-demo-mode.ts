'use client';

import { useEffect, useState } from 'react';
import { isDemoMode } from './privacy';

export function useDemoMode() {
  const [demoMode, setDemoMode] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setDemoMode(isDemoMode());
  }, []);

  return { demoMode, mounted };
}

// Helper to add demo param to API URLs
export function withDemoParam(url: string): string {
  if (typeof window === 'undefined') return url;
  if (!isDemoMode()) return url;
  
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}demo=true`;
}
