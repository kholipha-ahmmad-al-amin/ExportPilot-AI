import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const boot = document.getElementById('boot');
if (boot) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.setTimeout(() => {
    boot.classList.add('is-done');
    window.setTimeout(() => boot.remove(), reduce ? 0 : 520);
  }, reduce ? 0 : 2400);
}

const host = window.location.hostname;
if (host.endsWith('equisaas-bd.com') && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
