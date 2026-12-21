import './shell/tailwind.css';
import { createRoot } from 'react-dom/client';
import App from './App';
import { installThemeSync } from './shell/themeSync';

// Must run before any page renders: pages read their theme key during render.
installThemeSync();

createRoot(document.getElementById('root')!).render(<App />);
