import App from '../apps/apps-marketplace/src/App';
import { CurrencyProvider } from '../apps/apps-marketplace/src/context/CurrencyContext';
import { LanguageProvider } from '../apps/apps-marketplace/src/context/LanguageContext';
import css from '../apps/apps-marketplace/src/index.css?inline';
import { definePage } from '../shell/definePage';

export default definePage(css, () => (
  <CurrencyProvider>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </CurrencyProvider>
));
