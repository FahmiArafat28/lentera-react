import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './assets/css/style.css';
import './assets/css/landing.css';
import './assets/css/materi.css';
import './assets/css/login.css';
import './assets/css/langkah.css';
import './assets/css/game.css';
import './assets/css/catatan.css';
import './assets/css/kuis.css';
import './assets/css/kesimpulan.css';
import './assets/css/rekap.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
