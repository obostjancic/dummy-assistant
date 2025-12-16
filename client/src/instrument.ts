import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "https://f92d73a2f2cf16f84817a9f3f1f1fb7b@o4509089275772928.ingest.de.sentry.io/4510539850580048",
  integrations: [
    Sentry.browserTracingIntegration(),
    Sentry.replayIntegration(),
  ],
  tracesSampleRate: 1.0,
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
});

export { Sentry };
