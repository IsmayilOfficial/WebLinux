/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { Desktop } from './components/desktop/Desktop';
import { initServiceWorkerBridge } from './runtime/swBridge';
import { useOSStore } from './store/useOSStore';

export default function App() {
  const initOS = useOSStore((s) => s.initOS);
  const syncSystemTheme = useOSStore((s) => s.syncSystemTheme);

  useEffect(() => {
    initServiceWorkerBridge();
    void initOS();
  }, [initOS]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      syncSystemTheme(event.matches);
    };

    syncSystemTheme(media.matches);

    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', handleChange);
      return () => media.removeEventListener('change', handleChange);
    }

    media.addListener(handleChange);
    return () => media.removeListener(handleChange);
  }, [syncSystemTheme]);

  return <Desktop />;
}
