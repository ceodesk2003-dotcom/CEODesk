import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Sample 100% of traces in dev, 10% in production
  tracesSampleRate: process.env.NODE_ENV === 'development' ? 1.0 : 0.1,

  integrations: [
    Sentry.replayIntegration(),
    Sentry.feedbackIntegration({
      colorScheme: 'dark',
      // No floating button: it covered inputs in the corner. The form opens
      // from "Report a bug" in the name menu (src/lib/bugReport.ts).
      autoInject: false,
      // Same colours as the app (src/theme/linearTheme.ts).
      themeDark: {
        foreground: '#e6e6e6',
        background: '#18181b',
        accentForeground: '#0e0e10',
        accentBackground: '#e6e6e6',
        successColor: '#5d9e7c',
        errorColor: '#e0574f',
        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)',
        outline: '1px solid rgba(255, 255, 255, 0.55)',
      },
    }),
  ],

  // Capture replays for 10% of all sessions, plus 100% of sessions with an error
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
