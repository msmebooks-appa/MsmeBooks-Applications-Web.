import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { CurrencyProvider } from './context/CurrencyContext.tsx';
import { LanguageProvider } from './context/LanguageContext.tsx';
import { AccessibilityProvider } from './context/AccessibilityContext.tsx';

createRoot(document.getElementById('root')!).render(
  <ThemeProvider>
    <AccessibilityProvider>
      <AuthProvider>
        <CurrencyProvider>
          <LanguageProvider>
            <App />
          </LanguageProvider>
        </CurrencyProvider>
      </AuthProvider>
    </AccessibilityProvider>
  </ThemeProvider>
);

