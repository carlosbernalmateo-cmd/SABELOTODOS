import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

try { performance.mark('js-start'); } catch (_) {}
createRoot(document.getElementById('root')).render(<App />);
// marca para medir cuánto tarda en verse la portada
requestAnimationFrame(() => setTimeout(() => { try { performance.mark('app-ready'); } catch (_) {} }));

// En el móvil, el teclado virtual no debe tapar el campo que se está escribiendo.
document.addEventListener('focusin', e => {
  const t = e.target;
  if (!t || !/^(INPUT|TEXTAREA)$/.test(t.tagName) || t.type === 'checkbox') return;
  setTimeout(() => { try { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_) {} }, 320);
});
