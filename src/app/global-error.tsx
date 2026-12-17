'use client'; // Error boundaries must be Client Components

import ErrorScreen from '../components/ErrorScreen';

/** The root layout itself failed: this page brings its own <html> and <body>. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" style={{ colorScheme: 'dark', background: '#0e0e10' }}>
      <body style={{ margin: 0 }}>
        <title>CEODesk</title>
        <ErrorScreen error={error} retry={retry} />
      </body>
    </html>
  );
}
