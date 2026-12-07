import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
// Fonts are served from this site (no extra connections to Google before the first paint).
import '@fontsource-variable/noto-sans-devanagari';
import '@fontsource-variable/noto-sans';
import './index.css';
import { installErrorReporter } from './utils/errorReporter';
import { startFeed } from './services/publicApi';

if (import.meta.env.PROD) installErrorReporter();

// Wait briefly for the (preloaded) articles and settings, so the first paint is the real page and
// nothing shifts when they arrive. A slow server only delays this by up to 2.5 seconds.
Promise.race([startFeed().catch(() => {}), new Promise((r) => setTimeout(r, 2500))]).then(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
);
