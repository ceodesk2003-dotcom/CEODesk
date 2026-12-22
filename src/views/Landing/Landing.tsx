'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from '../../utils/navigation';
import styles from './Landing.module.css';

/**
 * The public front page, in the app's own design (design/home-minimal.html).
 *
 * Told in the Pixar story-spine order: the world they know, the everyday ache
 * (no product yet), the turn (slow is the enemy; speed can't be copied), what
 * CEODesk does about it, what changes, why it gets worse as you grow, the new
 * normal ("Keep work moving"), and the invitation.
 * (Pricing goes in the last section once it's decided.)
 */

const SOURCE_URL = 'https://www.atlassian.com/blog/state-of-teams-2025';
const DAY_START = 9;
const DAY_END = 18;

type Part = { from: number; to: number; kind: 'work' | 'slow' | 'catchup'; label?: string };

// The same nine-hour day, twice (an illustration).
const BEFORE: Part[] = [
  { from: 9, to: 9.5, kind: 'work' },
  { from: 9.5, to: 10.25, kind: 'slow', label: 'Waiting for a reply' },
  { from: 10.25, to: 11, kind: 'work' },
  { from: 11, to: 12, kind: 'slow', label: 'Status meeting' },
  { from: 12, to: 12.5, kind: 'slow', label: 'Looking for a file' },
  { from: 12.5, to: 13.5, kind: 'work' },
  { from: 13.5, to: 14.5, kind: 'slow', label: 'Catching up on messages' },
  { from: 14.5, to: 15, kind: 'work' },
  { from: 15, to: 15.75, kind: 'slow', label: 'Chasing an update' },
  { from: 15.75, to: 16.75, kind: 'work' },
  { from: 16.75, to: 17.25, kind: 'slow', label: 'Finding who owns a task' },
  { from: 17.25, to: 18, kind: 'work' },
];
const AFTER: Part[] = [
  { from: 9, to: 9.25, kind: 'catchup', label: 'Read today’s summary' },
  { from: 9.25, to: 18, kind: 'work' },
];

// The messages everyone gets before lunch (an illustration).
const PINGS: { from: string; text: string; time: string }[] = [
  { from: 'Priya', text: 'Any update on the payments release?', time: '9:12' },
  { from: 'Arjun', text: 'Who’s handling the checkout bug?', time: '9:40' },
  { from: 'Meera', text: 'Can you resend the latest deck?', time: '10:05' },
  { from: 'Kabir', text: 'Quick call to get on the same page?', time: '11:30' },
  { from: 'Priya', text: 'Still waiting on this one.', time: '12:45' },
];

const BENEFITS: { title: string; body: string }[] = [
  {
    title: 'Know what’s going on without a meeting.',
    body: 'The meeting you used to hold every morning is already written down.',
  },
  {
    title: 'Find anything without asking anyone.',
    body: 'Every task, who it’s assigned to, and every document are in one place. Ask CEODesk a question in plain words and get the answer.',
  },
  {
    title: 'Catch problems before they grow.',
    body: 'When someone says they’re stuck, you see it the next morning, not next week.',
  },
];

const INCLUDED = [
  'A morning page for every person, showing what needs them',
  'Tasks and errors, each assigned to one person',
  'Two-minute end-of-day updates: on track, at risk or blocked',
  'A space for every team, with its own tasks, projects and chat',
  'Your Google Drive documents, organised by team',
  'Ask questions about your company’s work and get answers, with links to where they came from',
  'Each person sees what their role needs, from the CEO to the newest hire',
  'We handle the mess of details behind the scenes so your team sees what matters and can act',
];

/** True once the element has scrolled into view (and stays true). */
function useSeen<T extends Element>(threshold = 0.4) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

const pct = (h: number) => ((h - DAY_START) / (DAY_END - DAY_START)) * 100;

function DayBar({ title, day, summary, good }: { title: string; day: Part[]; summary: string; good?: boolean }) {
  let n = 0;
  return (
    <div className={styles.day}>
      <p className={styles.dayTitle}>{title}</p>
      <div className={styles.bar} aria-hidden="true">
        {day.map((p) => (
          <span
            key={p.from}
            className={`${styles.part} ${styles[p.kind]}`}
            style={{ left: `${pct(p.from)}%`, width: `${pct(p.to) - pct(p.from)}%` }}
          />
        ))}
      </div>
      <div className={styles.partLabels} aria-hidden="true">
        {day
          .filter((p) => p.label)
          .map((p) => {
            const low = n++ % 2 === 1;
            const mid = (pct(p.from) + pct(p.to)) / 2;
            const start = mid < 10;
            return (
              <span
                key={p.from}
                className={`${styles.partLabel} ${low ? styles.low : ''} ${start ? styles.alignStart : ''}`}
                style={{ left: `${start ? pct(p.from) : mid}%` }}
              >
                {p.label}
              </span>
            );
          })}
      </div>
      <p className={`${styles.daySummary} ${good ? styles.bright : styles.risk}`}>{summary}</p>
    </div>
  );
}

/** The nine-hour day as a bar. `withCeodesk` adds the same day with CEODesk underneath. */
function Days({ withCeodesk }: { withCeodesk?: boolean }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.5);
  return (
    <figure className={`${styles.days} ${seen ? styles.seen : ''}`} ref={ref}>
      <div className={styles.key} aria-hidden="true">
        <span>
          <i className={`${styles.swatch} ${styles.work}`} /> Real work
        </span>
        <span>
          <i className={`${styles.swatch} ${styles.slow}`} /> Time lost
        </span>
        <span className={styles.keyHours}>9 a.m. to 6 p.m.</span>
      </div>
      <DayBar title="A normal day" day={BEFORE} summary="4½ hours lost to waiting, searching and chasing." />
      {withCeodesk && (
        <DayBar
          title="The same day with CEODesk"
          day={AFTER}
          summary="15 minutes to see where everything stands. The rest of the day is work."
          good
        />
      )}
    </figure>
  );
}

/** Everyone who works together has to stay in sync with each other: n × (n − 1) / 2 pairs. */
const TEAM_SIZES = [5, 20, 50];
const pairs = (n: number) => (n * (n - 1)) / 2;

function Growth() {
  return (
    <div className={styles.growth}>
      {TEAM_SIZES.map((n, i) => (
        <div key={n} className={styles.growthCol}>
          <Web n={n} size={[96, 136, 176][i]} risk={i === TEAM_SIZES.length - 1} />
          <p className={styles.growthTeam}>A team of {n}</p>
          <p className={`${styles.growthNumber} ${styles[`g${i}`]} ${i === TEAM_SIZES.length - 1 ? styles.risk : ''}`}>
            {pairs(n).toLocaleString('en-US')}
          </p>
          <p className={styles.growthLabel}>pairs of people who need to keep each other updated</p>
        </div>
      ))}
    </div>
  );
}

/** The everyday pile-up of "any update?" messages. They arrive one by one on load. */
function Pings() {
  return (
    <ol className={styles.pings} aria-label="Typical messages before lunch">
      {PINGS.map((m, i) => (
        <li key={i} className={styles.ping} style={{ animationDelay: `${0.3 + i * 0.35}s` }}>
          <span className={styles.pingFrom}>{m.from}</span>
          <span className={styles.pingText}>{m.text}</span>
          <span className={styles.pingTime}>{m.time}</span>
        </li>
      ))}
    </ol>
  );
}

/** A work week, with the last quarter in red: the 25% made visible. */
function WeekBar() {
  const [ref, seen] = useSeen<HTMLDivElement>(0.6);
  return (
    <div className={`${styles.week} ${seen ? styles.seen : ''}`} ref={ref} aria-hidden="true">
      <div className={styles.weekDays}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className={styles.weekBar}>
        <span className={styles.weekLost} />
      </div>
    </div>
  );
}

/** Everyone connected to everyone: n people, n × (n − 1) / 2 lines. */
function Web({ n, size, risk }: { n: number; size: number; risk?: boolean }) {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [50 + 46 * Math.cos(a), 50 + 46 * Math.sin(a)];
  });
  const lines: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      lines.push(<line key={`${i}-${j}`} x1={pts[i][0]} y1={pts[i][1]} x2={pts[j][0]} y2={pts[j][1]} />);
    }
  }
  return (
    <svg
      className={`${styles.web} ${risk ? styles.webRisk : ''}`}
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
    >
      <g className={styles.webLines}>{lines}</g>
      <g className={styles.webDots}>
        {pts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={n > 30 ? 1 : 1.8} />
        ))}
      </g>
    </svg>
  );
}

/** A small piece of the real product above each benefit. */
function BenefitVisual({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className={styles.vignette} aria-hidden="true">
        <p className={styles.vGreeting}>Hi Ravi,</p>
        <p className={styles.vText}>
          Six tasks were closed yesterday. Two things need you, most urgently <span className={styles.bright}>Priya</span>.
        </p>
      </div>
    );
  }
  if (index === 1) {
    return (
      <div className={styles.vignette} aria-hidden="true">
        <p className={styles.vAsk}>Who’s working on the payments release?</p>
        <p className={styles.vText}>
          <span className={styles.bright}>Priya Shah.</span> She’s waiting on approval from the bank.
        </p>
        <p className={styles.vSource}>From Priya’s update, yesterday</p>
      </div>
    );
  }
  return (
    <div className={styles.vignette} aria-hidden="true">
      <p className={styles.vLabel}>Needs you</p>
      <div className={styles.vRow}>
        <span className={`${styles.sMark} ${styles.markRisk}`} />
        <span>
          Payments release
          <span className={styles.sMeta}>
            Priya Shah <span className={styles.risk}>Blocked since yesterday</span>
          </span>
        </span>
      </div>
    </div>
  );
}

type DemoMode = 'morning' | 'blocked' | 'priya' | 'reports';

const DEMO_CHIPS: { id: DemoMode; label: string }[] = [
  { id: 'morning', label: 'Morning view' },
  { id: 'blocked', label: 'blocked payments' },
  { id: 'priya', label: 'Priya' },
  { id: 'reports', label: 'reports yesterday' },
];

function HomePreview() {
  const [mode, setMode] = useState<DemoMode>('morning');
  const [unblocked, setUnblocked] = useState(false);

  return (
    <figure className={styles.screen} aria-label="Interactive example of the CEODesk morning page">
      <div className={styles.demoChips} role="tablist" aria-label="Try a view">
        {DEMO_CHIPS.map((c) => {
          const active = mode === c.id;
          return (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`${styles.demoChip} ${active ? styles.demoChipActive : ''}`}
              onClick={() => setMode(c.id)}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {mode === 'morning' && (
        <div className={styles.demoPane}>
          <p className={styles.sGreeting}>Hi Ravi,</p>
          <p className={styles.sBriefing}>
            Six tasks were closed yesterday and four people shared updates. Two things need you, most urgently{' '}
            <span className={styles.bright}>Priya</span>, who is{' '}
            <span className={unblocked ? styles.bright : styles.risk}>{unblocked ? 'back in progress' : 'blocked'}</span>{' '}
            on the payments release.
          </p>

          <p className={styles.sLabel}>Needs you</p>
          <div className={styles.sRow}>
            <span className={`${styles.sMark} ${unblocked ? styles.markDone : styles.markRisk}`} />
            <span>
              Payments release
              <span className={styles.sMeta}>
                Priya Shah{' '}
                <span className={unblocked ? undefined : styles.risk}>{unblocked ? 'Unblocked' : 'Blocked'}</span>
              </span>
            </span>
          </div>
          <div className={styles.sRow}>
            <span className={`${styles.sMark} ${styles.markRisk}`} />
            <span>
              Checkout fails on saved cards
              <span className={styles.sMeta}>
                Arjun Mehta <span>Due today</span>
              </span>
            </span>
          </div>

          <p className={styles.sLabel}>Yesterday</p>
          <div className={styles.sRow}>
            <span className={`${styles.sMark} ${styles.markDone}`} />
            <span>
              Invoice export shipped
              <span className={styles.sMeta}>Meera Iyer</span>
            </span>
          </div>

          <p className={styles.sLabel}>Today</p>
          <div className={styles.sRow}>
            <span className={`${styles.sMark} ${styles.markPlan}`} />
            <span>
              Finish the refunds screen
              <span className={styles.sMeta}>Kabir Rao</span>
            </span>
          </div>
        </div>
      )}

      {mode === 'blocked' && (
        <div className={styles.demoPane}>
          <p className={styles.sContext}>Showing: Blocked tasks · Payments</p>
          <div className={styles.sActionRow}>
            <div className={styles.sRow}>
              <span className={`${styles.sMark} ${unblocked ? styles.markDone : styles.markRisk}`} />
              <span>
                Payments release
                <span className={styles.sMeta}>
                  Priya Shah
                  <span>{unblocked ? 'Status updated · Lead notified' : 'Waiting on bank approval'}</span>
                </span>
              </span>
            </div>
            <button
              type="button"
              className={`${styles.sActionBtn} ${unblocked ? styles.sActionDone : ''}`}
              onClick={() => setUnblocked((v) => !v)}
            >
              {unblocked ? 'Unblocked' : 'Mark unblocked'}
            </button>
          </div>
          <div className={styles.sRow}>
            <span className={`${styles.sMark} ${styles.markRisk}`} />
            <span>
              Webhook retry timeout
              <span className={styles.sMeta}>
                Arjun Mehta <span className={styles.risk}>Blocked since yesterday</span>
              </span>
            </span>
          </div>
        </div>
      )}

      {mode === 'priya' && (
        <div className={styles.demoPane}>
          <p className={styles.sContext}>Showing: Person · Priya Shah</p>
          <p className={styles.sGreeting} style={{ fontSize: 28 }}>
            Priya Shah
          </p>
          <p className={styles.sBriefing}>
            Lead, Payments team. {unblocked ? 'Zero blockers right now.' : '1 blocked task waiting on bank approval.'}
          </p>
          <p className={styles.sLabel}>Active tasks</p>
          <div className={styles.sRow}>
            <span className={`${styles.sMark} ${unblocked ? styles.markDone : styles.markRisk}`} />
            <span>
              Payments release
              <span className={styles.sMeta}>
                <span style={{ marginLeft: 0 }} className={unblocked ? undefined : styles.risk}>
                  {unblocked ? 'In progress' : 'Blocked'}
                </span>
              </span>
            </span>
          </div>
          <div className={styles.sRow}>
            <span className={`${styles.sMark} ${styles.markPlan}`} />
            <span>
              Reconciliation export check
              <span className={styles.sMeta}>
                <span style={{ marginLeft: 0 }}>Due tomorrow</span>
              </span>
            </span>
          </div>
        </div>
      )}

      {mode === 'reports' && (
        <div className={styles.demoPane}>
          <p className={styles.sContext}>Showing: Daily updates · Yesterday</p>
          <div className={styles.sRow}>
            <span className={`${styles.sMark} ${unblocked ? styles.markDone : styles.markRisk}`} />
            <span>
              Priya Shah — {unblocked ? 'On track' : 'Blocked'}
              <span className={styles.sMeta}>
                <span style={{ marginLeft: 0 }}>
                  {unblocked ? 'Approval received; resuming release.' : 'Waiting on bank approval for payments release.'}
                </span>
              </span>
            </span>
          </div>
          <div className={styles.sRow}>
            <span className={`${styles.sMark} ${styles.markDone}`} />
            <span>
              Meera Iyer — On track
              <span className={styles.sMeta}>
                <span style={{ marginLeft: 0 }}>Shipped invoice export. Starting refunds QA tomorrow.</span>
              </span>
            </span>
          </div>
          <div className={styles.sRow}>
            <span className={`${styles.sMark} ${styles.markDone}`} />
            <span>
              Kabir Rao — On track
              <span className={styles.sMeta}>
                <span style={{ marginLeft: 0 }}>Refunds screen ready for review.</span>
              </span>
            </span>
          </div>
        </div>
      )}
    </figure>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const signUp = () => navigate('/auth/signup');
  const signIn = () => navigate('/auth/signin');

  return (
    <div className={styles.root}>
      <nav className={styles.nav} aria-label="Main">
        <span className={styles.brand}>
          <img src="/ceodesk-logo.png" alt="" aria-hidden className={styles.brandLogo} />
          CEODesk
        </span>
        <button type="button" className={styles.navLink} onClick={signIn}>
          Sign in
        </button>
      </nav>

      <main className={styles.main}>
        {/* 1. Once upon a time: a world they recognise */}
        <header>
          <h1 className={styles.headline}>Your team loses a day every week waiting on answers.</h1>
          <p className={styles.lede}>
            Who’s on this? Is it done? What’s blocked? CEODesk connects the dots so the right person sees what matters
            and acts — without asking anyone.
          </p>
          <Pings />
        </header>

        {/* 2. Every day: the quiet ache. No product yet. */}
        <section className={styles.block} aria-labelledby="everyday">
          <h2 id="everyday" className={styles.statement}>
            Every day, hours disappear.
          </h2>
          <Days />
          <p className={styles.story}>
            None of it feels like much. A reply here, a file there, one more update.{' '}
            <span className={styles.bright}>Added up, it’s half the day.</span> You can always raise more money. Nobody
            can sell you back those hours.
          </p>
          <div className={styles.proof}>
            <p className={styles.proofNumber}>25%</p>
            <p className={styles.proofText}>
              of every work week goes to looking for answers. It’s not just your company.
              <span className={styles.proofSource}>
                Survey of 12,000 workers,{' '}
                <a href={SOURCE_URL} target="_blank" rel="noreferrer">
                  Atlassian State of Teams 2025
                </a>
              </span>
            </p>
          </div>
          <WeekBar />
        </section>

        {/* 3. One day: the turn. Two facts; the visitor draws the conclusion. */}
        <section className={styles.block} aria-labelledby="enemy">
          <h2 id="enemy" className={styles.statement}>
            Slowness is your company’s real enemy.
          </h2>
          <div className={styles.facts}>
            <p>Anyone can copy what you build.</p>
            <p className={styles.bright}>No one can copy how fast you move.</p>
          </div>
          <p className={styles.story}>That’s why we built CEODesk: to fight slowness.</p>
        </section>

        {/* 4. Because of that: the one action, and what it changes */}
        <section className={styles.block} aria-labelledby="what">
          <h2 id="what" className={styles.statement}>
            CEODesk is the operating system for your company.
          </h2>
          <p className={styles.story}>
            CEODesk connects the dots across your people, tasks, reports, and docs — turning scattered updates into
            clear context so the right person can decide and move forward.
          </p>
          <Days withCeodesk />

          <div className={styles.demo}>
            <h3 className={styles.demoTitle}>This is the page your team opens every morning.</h3>
            <p className={styles.demoText}>What got done, what’s stuck and what needs you. Read in minutes.</p>
            <HomePreview />
          </div>

          {/* 5. Because of that: what your company gets back */}
          <ul className={styles.benefits}>
            {BENEFITS.map((b, i) => (
              <li key={b.title}>
                <BenefitVisual index={i} />
                <p className={styles.benefitTitle}>{b.title}</p>
                <p className={styles.benefitBody}>{b.body}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* 6. Because of that: the stakes rise as you grow */}
        <section className={styles.block} aria-labelledby="grows">
          <h2 id="grows" className={styles.statement}>
            And slowness grows as you grow.
          </h2>
          <Growth />
          <p className={styles.story}>
            Every new person is someone everyone else has to keep updated.{' '}
            <span className={styles.bright}>
              Without one place where everyone can see what’s going on, every hire makes the company a little slower.
            </span>
          </p>
        </section>

        {/* 7. Until finally: the new normal */}
        <section className={styles.vision} aria-labelledby="vision">
          <h2 id="vision" className={styles.visionLine}>
            Keep work moving.
          </h2>
          <p className={styles.story}>
            <span className={styles.bright}>Clear context. Faster decisions. No chasing.</span> Your team didn’t join
            to send reminders. They joined to build something.{' '}
            <span className={styles.bright}>They deserve a product as good as they are.</span>
          </p>
        </section>

        {/* 8. Join: make it real, and remind them who they are */}
        <section className={styles.prestige} aria-labelledby="get">
          <h2 id="get" className={styles.closing}>
            Get CEODesk for your company.
          </h2>
          <p className={styles.lede}>Set up in minutes. Invite your team. Your first morning page is ready the next day.</p>

          <p className={styles.includedLabel}>What you get</p>
          <ul className={styles.included}>
            {INCLUDED.map((item) => (
              <li key={item}>
                <span className={styles.mark} aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>

          <p className={styles.identity}>
            For companies that are focused, relentless, and would rather be doing.
          </p>

          <button type="button" className={styles.big} onClick={signUp}>
            Get started
          </button>
          <p className={styles.already}>
            Already have an account?{' '}
            <button type="button" className={styles.inline} onClick={signIn}>
              Sign in
            </button>
          </p>
        </section>
      </main>

      <footer className={styles.footer}>
        <span>CEODesk</span>
        <a href="/privacy">Privacy Policy</a>
        <a href="/terms">Terms of Service</a>
      </footer>
    </div>
  );
}
