/** The sections of a project page. Kept apart from the page so the shell can read addresses without loading it. */
export const PROJECT_TABS = ['tasks', 'channel', 'docs', 'reports', 'people'] as const;
export type ProjectTab = (typeof PROJECT_TABS)[number];
