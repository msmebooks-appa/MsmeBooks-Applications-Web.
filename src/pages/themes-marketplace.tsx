import App from '../apps/themes-marketplace/src/App';
import css from '../apps/themes-marketplace/src/index.css?inline';
import { definePage } from '../shell/definePage';

export default definePage(css, () => <App />);
