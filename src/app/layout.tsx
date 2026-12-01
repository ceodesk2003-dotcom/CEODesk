import { Suspense } from 'react';
import './globals.css';
import ThemeRegistry from '../theme/ThemeRegistry';
import { AuthProvider } from '../contexts/AuthContext';
import AuthPersistenceHandler from '../AuthPersistenceHandler';

export const metadata = {
  title: 'CEODesk - Executive Dashboard & Workspace',
  description: 'AI-driven CEO and Team Workspace Management Platform',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ThemeRegistry>
          <Suspense fallback={null}>
            <AuthProvider>
              <AuthPersistenceHandler />
              {children}
            </AuthProvider>
          </Suspense>
        </ThemeRegistry>
      </body>
    </html>
  );
}

