import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ClerkProvider } from '@clerk/clerk-react';
import App from './App.tsx';
import './index.css';

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  throw new Error("Missing Publishable Key")
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ClerkProvider 
      publishableKey={PUBLISHABLE_KEY}
      appearance={{
        baseTheme: undefined,
        variables: {
          colorPrimary: '#2563EB',
          colorBackground: '#ffffff',
          colorInputBackground: '#ffffff',
          colorInputText: '#1f2937',
          colorText: '#1f2937',
          colorTextSecondary: '#6b7280',
          colorSuccess: '#10b981',
          colorDanger: '#ef4444',
          colorWarning: '#f59e0b',
          borderRadius: '0.5rem',
          fontFamily: '"Inter", sans-serif',
          fontSize: '14px',
          fontWeight: {
            normal: 400,
            medium: 500,
            semibold: 600,
            bold: 700,
          },
        },
        elements: {
          formButtonPrimary: {
            backgroundColor: '#2563EB',
            '&:hover': {
              backgroundColor: '#1d4ed8',
            },
          },
          card: {
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
            border: '1px solid #e5e7eb',
          },
          headerTitle: {
            fontSize: '1.5rem',
            fontWeight: 700,
          },
          headerSubtitle: {
            color: '#6b7280',
          },
          socialButtonsBlockButton: {
            border: '1px solid #e5e7eb',
            '&:hover': {
              backgroundColor: '#f9fafb',
            },
          },
          formFieldInput: {
            border: '1px solid #d1d5db',
            '&:focus': {
              borderColor: '#2563EB',
              boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.1)',
            },
          },
          footerActionLink: {
            color: '#2563EB',
            '&:hover': {
              color: '#1d4ed8',
            },
          },
        },
      }}
    >
      <App />
    </ClerkProvider>
  </StrictMode>
);