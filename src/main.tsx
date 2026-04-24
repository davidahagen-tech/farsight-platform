import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { updateMetaTags } from './utils/brandConfig';

updateMetaTags();

createRoot(document.getElementById('root')!).render(
  <App />
);
