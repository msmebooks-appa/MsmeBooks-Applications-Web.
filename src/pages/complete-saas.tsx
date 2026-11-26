// Merged page: `complete saas/` / `authentication/`.
import { StrictMode } from 'react';
import App from '../apps/authentication/src/App';
import { ThemeProvider } from '../apps/authentication/src/context/ThemeContext';
import { LanguageProvider } from '../apps/authentication/src/context/LanguageContext';
import { ToastProvider } from '../apps/authentication/src/context/ToastContext';
import css from '../apps/authentication/src/index.css?inline';
import { definePage } from '../shell/definePage';

export default definePage(css, () => (
  <StrictMode>
    <ThemeProvider>
      <LanguageProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  </StrictMode>
));
