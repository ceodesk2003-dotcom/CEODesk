import Link from 'next/link';
import type { ReactNode } from 'react';
import styles from './Legal.module.css';

/** The date both documents took effect. Change it when either one changes. */
export const LEGAL_UPDATED = '22 December 2026';
export const LEGAL_CONTACT = 'santosh@ceodesk.space';

/**
 * The frame shared by the public Privacy Policy and Terms of Service: the
 * brand (back to the front page), the two documents, then the text.
 */
export default function LegalPage({
  current,
  title,
  intro,
  children,
}: {
  current: 'privacy' | 'terms';
  title: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={styles.root}>
      <nav className={styles.nav} aria-label="Main">
        <Link href="/" className={styles.brand}>
          <img src="/ceodesk-logo.png" alt="" aria-hidden className={styles.brandLogo} />
          CEODesk
        </Link>
        <div className={styles.navLinks}>
          <Link href="/privacy" aria-current={current === 'privacy' ? 'page' : undefined}>
            Privacy
          </Link>
          <Link href="/terms" aria-current={current === 'terms' ? 'page' : undefined}>
            Terms
          </Link>
        </div>
      </nav>

      <main className={styles.main}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.updated}>Last updated {LEGAL_UPDATED}</p>
        <p className={styles.intro}>{intro}</p>
        {children}
      </main>

      <footer className={styles.footer}>
        <span>CEODesk</span>
        <Link href="/privacy">Privacy Policy</Link>
        <Link href="/terms">Terms of Service</Link>
        <a href={`mailto:${LEGAL_CONTACT}`}>{LEGAL_CONTACT}</a>
      </footer>
    </div>
  );
}

/** One numbered part of a document, with an id to link to. */
export function LegalSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </section>
  );
}

