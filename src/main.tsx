// Ensure Node-style globals expected by v86's yield scheduler are available before app imports
const g = globalThis as unknown as Record<string, unknown>;
if (typeof g.global === 'undefined') {
  g.global = globalThis;
}
if (typeof g.setImmediate !== 'function') {
  g.setImmediate = (fn: (...args: unknown[]) => void, ...args: unknown[]) =>
    setTimeout(() => fn(...args), 0);
}
if (typeof g.clearImmediate !== 'function') {
  g.clearImmediate = (id: ReturnType<typeof setTimeout>) => clearTimeout(id);
}

import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
