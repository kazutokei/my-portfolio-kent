import { renderToString } from 'react-dom/server';
import App from './App';

/** The whole page as HTML, for scripts/prerender.mjs. The intro only exists in the browser. */
export const render = () => renderToString(<App />);
