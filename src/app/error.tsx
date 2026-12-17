'use client'; // Error boundaries must be Client Components

import ErrorScreen from '../components/ErrorScreen';

/** A screen inside the app failed; the root layout (sign-in, theme) stays. */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorScreen error={error} retry={retry} />;
}
