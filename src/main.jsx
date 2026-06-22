import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { AuthProvider, seedDemoUser } from './context/AuthContext.jsx';
import { DeliveryProvider } from './context/DeliveryContext.jsx';
import { SupportProvider } from './context/SupportContext.jsx';
import './index.css';

seedDemoUser();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <DeliveryProvider>
        <AuthProvider>
          <SupportProvider>
            <CartProvider>
              <App />
            </CartProvider>
          </SupportProvider>
        </AuthProvider>
      </DeliveryProvider>
    </BrowserRouter>
  </StrictMode>
);
