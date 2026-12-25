# CEODesk · Retest 48 · One role per visit

## 1. Summary

Wednesday, 23 December 2026, India time. **15 Pass / 0 Fail / 4 Unverified**, including S0.  
Space and A completed the story and it stayed complete. A phone tap completed it too. The desktop click and early Tab focus remain unverified.  
No demo account name appeared on the role page or in a sampled greeting. Some reloads missed the first three seconds.  
No role switch appeared inside. All four visits ended without a rating.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| F1 · Role choice | Works | D1, B1, C1, P1 | Three descriptions, no names, on desktop and phone. |
| F2 · Skip typing | Partly works | A2, A4, B2, C2, P1 | Space and A held for five seconds. One mobile tap completed the story. The desktop click came too late to test skipping. |
| F3 · Early Tab | Unverified | A3, B2 | No reliable focus reading for each Tab while the story typed. |
| F4 · Greeting | Partly works | A5, A6, B3, C3 | Only visitor names were observed. No reading in the first three seconds on CEO reload 1 or the lead reload. |
| F5 · One role | Works | A7 | Clicking the role did nothing. No role control in the account menu. |
| F6 · Forget visitor | Works | A8, B1, B4, C1, C4, P1 | Every return asked for a name in an empty field. |

“Partly works” here means that the observed parts passed and some evidence is missing. No product failure was confirmed.

## 3. Screen text

### D1 · Landing page

```text
CEODesk
Back
Try the demo
Drishti Labs is a sample company of 12 people building camera software for traffic police. Use it as you would your own. Every change is undone at midnight, India time.
Your role
CEO
Runs the company. Sees all of it.
Team lead
Leads Vision AI. Sees the team and its projects.
Member
An engineer in Vision AI. Sees only their own work.
Demo password
Open the demo
```

The same role list appeared at 390 × 860. The first-name prompt on each visit was:

```text
Before you walk in,
what should we call you?
Your first name
Continue
```

“Continue” was disabled until a name was entered.

### A4 · CEO

```text
Welcome to Drishti Labs, Meera.
From this moment, you are its CEO.
Drishti Labs makes camera software for traffic police. Everything inside comes from a real company’s work: its tasks, conversations and daily reports, with names changed to protect the people in it. You sign in as Arjun Rao: Arjun is you.
You have just walked in, and no one will brief you. Your three teams have been busy for months, and not everything is going well. Find out:
  What needs you today?
  Which team is stuck, and on what?
  What is the company betting on next?
When the picture is clear, press Leave demo at the top and tell us how clear it became.
Walk in
```

The story matched run 47. It named no task, stuck team or project. Space left the welcome open. The complete text was still there at 10:16:38.050 UTC.

### B2 · Team lead

```text
Welcome to Drishti Labs, Kiran.
From this moment, you lead Vision AI, the team that trains the models.
Drishti Labs makes camera software for traffic police. Everything inside comes from a real company’s work: its tasks, conversations and daily reports, with names changed to protect the people in it. You sign in as Kavya Iyer: Kavya is you.
You have just walked in, and no one will brief you. Your team has been busy for months, and not everything is going well. Find out:
  Who on your team is stuck, and why?
  What is late, and what is it waiting on?
  What does your CEO need from you?
When the picture is clear, press Leave demo at the top and tell us how clear it became.
Walk in
```

The story matched run 47. The welcome was still open after the two Tabs. At 10:19:17.134 the story was complete. Chrome reported focus on “Home” behind the welcome. This later reading cannot establish which outline appeared on each Tab. The attempted click did not establish a skip during typing or a five-second hold after the click.

### C2 · Member

“Welcome to Drishti Labs, Asha.” The visible text changed from “Welcome to Dr” to the full story after A. “Walk in” had focus. No stray letter appeared. The story was still complete at 10:20:12.017 and 10:20:17.434.

### A7 · Top bar and account menu

```text
Demo company. Changes reset every night.
You are the CEO.
Leave demo
```

Account button and menu, in reading order:

```text
Arjun Rao
Drishti Labs
Master admin
People and workspace
Keyboard shortcuts    ⌘ /
Report a bug
Leave demo
```

The role was plain text. Escape closed the menu. The other desktop role labels were “You lead Vision AI.” and “You are an engineer in Vision AI.” No “View as” appeared. No additional notice was observed.

### A5, A6, B3, C3 · Greeting observations

I read Chrome’s accessibility text repeatedly after the action. I recorded the greeting heading and checked for the welcome. Times are UTC. These are first observed results, not frame-by-frame video. Slow reads can include time spent waiting for Chrome.

| Action | Start | First greeting | Seconds | Reads in first 3 s / total | All greetings seen |
|---|---|---|---:|---:|---|
| CEO Enter | 10:16:52.907 | 10:16:53.628 | 0.721 | 19 / 21 | Hi Meera, |
| CEO ⌘R 1 | 10:17:00.923 | 10:17:05.576 | 4.653 | 0 / 19 | Hi Meera, |
| CEO ⌘R 2 | 10:17:07.830 | 10:17:10.200 | 2.370 | 6 / 19 | Hi Meera, |
| CEO ⌘R 3 | 10:17:12.464 | 10:17:15.025 | 2.561 | 5 / 21 | Hi Meera, |
| Team lead Walk in | 10:19:27.899 | 10:19:28.852 | 0.953 | 19 / 22 | Hi Kiran, |
| Team lead ⌘R | 10:19:31.170 | 10:19:35.414 | 4.244 | 0 / 22 | Hi Kiran, |
| Member Escape | 10:20:23.676 | 10:20:24.345 | 0.669 | 23 / 27 | Hi Asha, |

No sampled reload showed a welcome. No sample showed “Hi Arjun,”, “Hi Kavya,” or “Hi Rohan,”.

### A8, B4, C4, P1 · Rating windows

| Visit | Heading | Choice |
|---|---|---|
| CEO desktop and phone | Meera, how clear is the picture now? | Leave without rating |
| Team lead | Kiran, how clear is the picture now? | Leave without rating |
| Member | Asha, how clear is the picture now? | Leave without rating |

“Send and leave” was disabled each time. Each exit returned to “Try the demo”.

### P1 · Phone

Chrome device toolbar confirmed 390 × 860. The role list was exactly the “Your role” block in D1. After “Continue” the visible fragment was “Welcome to D”. One tap completed the CEO story and showed “Walk in”. The top bar showed “You are the CEO.” on the left and “Leave demo” on the right without clipping. The reset notice was hidden. Home read “Hi Meera,”. **Unverified: keyboard**. Chrome did not show a phone keyboard.

## 4. User actions

The chat did not expose exact message timestamps. The bounds below use adjacent UTC observations.

| Step | Message | Asked | Answered |
|---|---|---|---|
| S0 | Action needed: S0. For Retest 48, I’ll use the previously supplied demo URL and password. I’ll enter Drishti Labs three times in one private Chrome window as CEO, Team Lead and Member. I’ll test the welcome, visitor names, Home greetings, menus and rating window. I’ll always choose “Leave without rating.” I won’t change any data, delete anything, ask GodsEye or sign in to Google. Do you approve? | Before 10:14:53 | “yes.” before 10:14:53 |
| P1 | Action needed: P1. The three approved desktop visits are complete. The phone test requires a fourth visit as CEO using Meera at 390 × 860. May I proceed and leave without rating? | After 10:20:34.895 | “yes.” before 10:21:57.428 |

## 5. New problems

No confirmed app defect. These limits affect the conclusions.

| Step | Observed screen | Expected | Effect |
|---|---|---|---|
| A3, B2 | The dark welcome stayed over Home. Chrome reported “Home” focus when the full story was already visible. | Check each outline before the story ends, then click while typing. | Early Tab and desktop click remain unverified. Check whether focus can move behind the welcome. |
| A6, B3 | The first available reads showed the correct names, with gaps of 2.370–4.653 s. | See the greeting from the first frame. | A brief wrong name cannot be ruled out. |
| W1, P1 | Initial Chrome window 1200 × 822, enlarged to 1470 × 866. After leaving phone mode it remained 1470 × 866 despite resize attempts. | 1440 × 860 desktop. | Desktop size differed. The emulated phone size was exact. |

## 6. Full step record

W1 was the same private Chrome window throughout. All times are UTC on 23 December. For multiple actions, read the times and classes in order. Measurements end at the first recorded result. Waiting to check stability is separate. S0 counts as one pass. A3 refers to B2. P1 counts the requested mobile layout and exit. Keyboard and desktop sizing are recorded separately.

| ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---|---|---|
| S0 | Chat | User | Request scope | Approval | yes. | Pass | — | — | — | Time unavailable |
| D1 | W1 | Visitor | Open demo | Three roles without names | Exact list above | Pass | 10:15:36.209 | 10:15:37.099 | 0.890 | Fast |
| A1 | W1 | Meera | Open CEO / Enter name | Prompt / story | Empty prompt / “Welcome to Dr” | Pass | 10:16:12.442 / 10:16:31.644 | 10:16:20.616 / 10:16:32.285 | 8.174 / 0.641 | typing |
| A2 | W1 | Meera | Space | Full text stays | Still complete after 5 s | Pass | 10:16:32.681 | 10:16:33.877 | 1.196 | typing |
| A3 | W1 | Kiran | Tab twice | No early focus | see B2 | Unverified | — | — | — | see B2 |
| A4 | W1 | Meera | Read story | Run 47 text, no named work | Matched | Pass | 10:16:42.999 | 10:16:43.238 | 0.239 | Fast |
| A5 | W1 | Meera | Enter | Visitor greeting | Hi Meera, | Pass | 10:16:52.907 | 10:16:53.628 | 0.721 | Fast |
| A6 | W1 | Meera | Reload × 3 | Visitor from first frame | Only “Hi Meera,” observed, early gaps | Unverified | 10:17:00.923 / 10:17:07.830 / 10:17:12.464 | 10:17:05.576 / 10:17:10.200 / 10:17:15.025 | 4.653 / 2.370 / 2.561 | Slow × 3 |
| A7 | W1 | Meera | Click role / open account | No switch | Static role / no switch | Pass | 10:17:23.313 / 10:17:24.430 | 10:17:24.430 / 10:17:25.479 | 1.117 / 1.049 | Acceptable × 2 |
| A8 | W1 | Meera | Leave / skip rating | Meera / landing | Both shown | Pass | 10:17:32.750 / 10:17:33.734 | 10:17:33.733 / 10:17:34.729 | 0.983 / 0.995 | Fast × 2 |
| B1 | W1 | Kiran | Open as Team lead | New name prompt | Blank, no Meera. Kiran accepted. Continue time unavailable. | Pass | 10:17:41.109 | 10:17:45.581 | 4.472 | typing |
| B2 | W1 | Kiran | Tab twice / attempt click | No early focus, skip stays | Story already complete. Only click attempt timed. | Unverified | 10:19:26.003 | 10:19:27.017 | 1.014 | typing |
| B3 | W1 | Kiran | Walk in / reload | Kiran from first frame, lead bar | “Hi Kiran,” both times. Correct bar. Reload gap. | Unverified | 10:19:27.899 / 10:19:31.170 | 10:19:28.852 / 10:19:35.414 | 0.953 / 4.244 | Fast / Slow |
| B4 | W1 | Kiran | Leave / skip rating | Kiran / landing | Both shown | Pass | 10:19:43.364 / 10:19:44.098 | 10:19:44.098 / 10:19:45.335 | 0.734 / 1.237 | Fast / Acceptable |
| C1 | W1 | Asha | Open Member / Enter | New prompt / story | Blank / story started | Pass | 10:19:53.459 / 10:20:05.630 | 10:19:58.420 / 10:20:06.262 | 4.961 / 0.632 | typing |
| C2 | W1 | Asha | A | Full text, no stray letter | Stable through 10:20:17.434 | Pass | 10:20:06.634 | 10:20:07.554 | 0.920 | typing |
| C3 | W1 | Asha | Escape | Asha and engineer label | “Hi Asha,” and correct label | Pass | 10:20:23.676 | 10:20:24.345 | 0.669 | Fast |
| C4 | W1 | Asha | Leave / skip rating | Landing | Asha heading / landing | Pass | 10:20:26.947 / 10:20:27.694 | 10:20:27.694 / 10:20:28.832 | 0.747 / 1.138 | Fast / Acceptable |
| P1 | W1 | Meera | Tap story / Walk in / skip rating | Full story / bar fits and visitor greeting / landing | All shown at 390 × 860 | Pass | 10:22:40.012 / 10:22:46.937 / 10:23:02.158 | 10:22:41.064 / 10:22:48.244 / 10:23:04.329 | 1.052 / 1.307 / 2.171 | typing / Acceptable / Slow |

Other P1 timings: device toolbar 10:20:33.907–10:20:34.486 (0.579 s, Fast). Open demo 10:22:23.457–10:22:31.976 (8.519 s, typing). Continue 10:22:38.482–10:22:39.517 (1.035 s, typing). Leave demo 10:22:53.516–10:22:54.793 (1.277 s, Acceptable). Desktop mode restored by 10:23:06.333.

## 7. What changed

- **Drishti Labs** — No company data changed. No rating sent. All four visits ended on the demo page.
- **TEST Company** — Nothing changed. No real workspace was used.

