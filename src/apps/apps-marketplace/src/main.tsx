import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { CurrencyProvider } from './context/CurrencyContext.tsx';
import { LanguageProvider } from './context/LanguageContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <CurrencyProvider>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </CurrencyProvider>
);
