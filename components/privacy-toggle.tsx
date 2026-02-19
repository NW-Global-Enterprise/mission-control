'use client';

import { useState, useEffect } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { isDemoMode, setDemoMode } from '@/lib/privacy';

export function PrivacyToggle() {
  const [demoMode, setDemoModeState] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setDemoModeState(isDemoMode());
  }, []);

  const toggle = () => {
    const newMode = !demoMode;
    setDemoMode(newMode);
    setDemoModeState(newMode);
    window.location.reload(); // Reload to apply changes
  };

  if (!mounted) return null;

  return (
    <button
      onClick={toggle}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
        demoMode
          ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30'
          : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-300'
      }`}
      title={demoMode ? 'Demo mode ON - sensitive data hidden' : 'Demo mode OFF - full data visible'}
    >
      {demoMode ? (
        <>
          <EyeOff className="w-4 h-4" />
          <span>Demo Mode</span>
        </>
      ) : (
        <>
          <Eye className="w-4 h-4" />
          <span>Full Mode</span>
        </>
      )}
    </button>
  );
}
