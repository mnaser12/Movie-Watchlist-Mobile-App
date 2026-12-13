import React from 'react';
import { createRoot } from 'react-dom/client';
import WebApp from './WebApp';

(window as any).global = window;

createRoot(document.getElementById('root')!).render(<WebApp />);
