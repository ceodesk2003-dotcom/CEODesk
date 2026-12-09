import { Suspense } from 'react';
import { Inter } from 'next/font/google';
import './globals.css';
import ThemeRegistry from '../theme/ThemeRegistry';
import { AuthProvider } from '../contexts/AuthContext';
import { ToastProvider } from '../contexts/ToastContext';
import AuthPersistenceHandler from '../AuthPersistenceHandler';

// Self-hosted variable Inter (all weights, including the 510/590 used by the tokens).
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata = {
  title: 'CEODesk - Executive Dashboard & Workspace',
  description: 'AI-driven CEO and Team Workspace Management Platform',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <ThemeRegistry>
          <ToastProvider>
            <Suspense fallback={null}>
              <AuthProvider>
                <AuthPersistenceHandler />
                {children}
              </AuthProvider>
            </Suspense>
          </ToastProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}

