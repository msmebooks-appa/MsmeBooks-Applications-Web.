// Merged page: `pay-terminal/`. Providers mirror the original pay-terminal/src/main.tsx.
import App from '../apps/pay-terminal/src/App';
import { CurrencyProvider } from '../apps/pay-terminal/src/context/CurrencyContext';
import { LanguageProvider } from '../apps/pay-terminal/src/context/LanguageContext';
import { NetworkProvider } from '../apps/pay-terminal/src/context/NetworkContext';
import css from '../apps/pay-terminal/src/index.css?inline';
import { definePage } from '../shell/definePage';

export default definePage(css, () => (
  <NetworkProvider>
    <CurrencyProvider>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </CurrencyProvider>
  </NetworkProvider>
));
