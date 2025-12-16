import './instrument';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Sentry } from './instrument';
import { App } from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Sentry.ErrorBoundary fallback={<p>An error occurred</p>}>
      <App />
    </Sentry.ErrorBoundary>
  </StrictMode>
);
