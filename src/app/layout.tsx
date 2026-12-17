import { Suspense } from 'react';
import { Inter } from 'next/font/google';
import './globals.css';
import ThemeRegistry from '../theme/ThemeRegistry';
import { AuthProvider } from '../contexts/AuthContext';
import { ToastProvider } from '../contexts/ToastContext';
import AuthPersistenceHandler from '../AuthPersistenceHandler';
import StaleCodeRecovery from '../components/StaleCodeRecovery';

// Self-hosted variable Inter. The optical-size axis switches large text (the
// greeting, page titles) to Inter Display automatically.
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  axes: ['opsz'],
  variable: '--font-inter',
});

export const metadata = {
  title: 'CEODesk - Executive Dashboard & Workspace',
  description: 'AI-driven CEO and Team Workspace Management Platform',
};

export const viewport = {
  themeColor: '#0e0e10',
  colorScheme: 'dark',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <StaleCodeRecovery />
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

