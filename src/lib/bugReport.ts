import * as Sentry from '@sentry/nextjs';

type Form = Awaited<ReturnType<NonNullable<ReturnType<typeof Sentry.getFeedback>>['createForm']>>;
let form: Form | null = null;

/** Whether the bug report form can be opened (Sentry is set up in this build). */
export function canReportBug(): boolean {
  return typeof window !== 'undefined' && Boolean(Sentry.getFeedback());
}

/** Opens Sentry's bug report form, the same one the floating button used to open. */
export async function openBugReport(): Promise<void> {
  const feedback = Sentry.getFeedback();
  if (!feedback) return;
  form?.removeFromDom();
  form = await feedback.createForm({
    onFormClose: () => {
      form?.removeFromDom();
      form = null;
    },
  });
  form.appendToDom();
  form.open();
}
