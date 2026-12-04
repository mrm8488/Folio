import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerDuoWebComponents } from './web-components/duo-sdk-elements.ts';

registerDuoWebComponents();

createRoot(document.getElementById('root')!).render(<App />);
