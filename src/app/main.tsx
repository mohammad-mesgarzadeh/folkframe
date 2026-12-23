
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '../index.css';

import App from './App';
import { LocaleProvider } from './providers/LocaleProvider';

// Find application root element.
const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error(
    'Root element not found. Make sure index.html contains <div id="root"></div>.'
  );
}

// Initialize React application.
createRoot(rootElement).render(
  <StrictMode>
    <LocaleProvider>
      <App />
    </LocaleProvider>
  </StrictMode>
);
