import App from '../apps/year-end-service/src/App';
import { ThemeProvider } from '../apps/year-end-service/src/context/ThemeContext';
import { CurrencyProvider } from '../apps/year-end-service/src/context/CurrencyContext';
import { LanguageProvider } from '../apps/year-end-service/src/context/LanguageContext';
import { TaxRegionProvider } from '../apps/year-end-service/src/context/TaxRegionContext';
import { ComplianceAlertProvider } from '../apps/year-end-service/src/context/ComplianceAlertContext';
import css from '../apps/year-end-service/src/index.css?inline';
import { definePage } from '../shell/definePage';

export default definePage(css, () => (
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
));
