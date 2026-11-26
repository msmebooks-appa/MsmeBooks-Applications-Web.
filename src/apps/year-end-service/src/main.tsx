import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { CurrencyProvider } from './context/CurrencyContext.tsx';
import { LanguageProvider } from './context/LanguageContext.tsx';
import { TaxRegionProvider } from './context/TaxRegionContext.tsx';
import { ComplianceAlertProvider } from './context/ComplianceAlertContext.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <LanguageProvider>
        <CurrencyProvider>
          <TaxRegionProvider>
            <ComplianceAlertProvider>
              <App />
            </ComplianceAlertProvider>
          </TaxRegionProvider>
        </CurrencyProvider>
      </LanguageProvider>
    </ThemeProvider>
  </StrictMode>,
);

