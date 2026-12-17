import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { FitnessProvider } from './context/FitnessContext.jsx';
import './index.css';

const useHashRouter = import.meta.env.VITE_HASH_ROUTER === 'true';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {useHashRouter ? (
      <HashRouter>
        <AuthProvider>
          <FitnessProvider>
            <App />
          </FitnessProvider>
        </AuthProvider>
      </HashRouter>
    ) : (
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AuthProvider>
          <FitnessProvider>
            <App />
          </FitnessProvider>
        </AuthProvider>
      </BrowserRouter>
    )}
  </StrictMode>
);
