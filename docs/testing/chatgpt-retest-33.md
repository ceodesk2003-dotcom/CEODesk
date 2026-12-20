# CEODesk: thirty-third retest, the projects in a team page header (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: (1) a team page's header lists **only that team's own projects**; (2) a check of the retest 32 note that "Home" did not open after a click. This is a short retest.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company |
|---|---|---|
| A | TEST CEO | Master admin, in TEST Engineering and TEST Sales |
| C | TEST Lead | Team lead of TEST Engineering |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Facts for the expected results (do not change them):

| Team | People | Its own projects |
|---|---|---|
| TEST Engineering | TEST CEO, TEST Lead (lead), TEST Developer | Mobile App Launch, RT23 Android beta |
| TEST Sales | TEST CEO, TEST Admin | RT23 Pilot demo |

- TEST Lead is on the projects Mobile App Launch and RT23 Android beta.

If a fact changed before your test, write the new fact in the report and use it for the expected result.

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, a sign-in, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user's answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4). Do not do the steps before the answer.

**Not approved: always ask** (with the steps above): any change that is not in S0, creating or changing any task, team or project, sending a question to GodsEye, any delete, deleting a workspace (never do this), any other change to settings or roles, signing in to Google Drive.

---

## 2. What changed since retest 32

| Item | Before (retest 32) | Now | Steps |
|---|---|---|---|
| P1 | With TEST Lead added to TEST Sales, the TEST Sales header said **"Projects Mobile App Launch, RT23 Android beta, RT23 Pilot demo"**: it also listed projects of other teams that a Sales person is on. | The header lists **only the team's own open projects**. TEST Sales: **"Project RT23 Pilot demo"**, whoever is in the team. | P1 to P3 |
| N1 | In L1 you clicked "Home"; the address changed, but the TEST Engineering page stayed on screen for 15 s. | Not changed. This retest checks if it happens again. | N1 |

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use one browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860**.
4. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each step, record `start` (UTC time of the click or reload) and `visible` (UTC time when the result shows), and `seconds` = `visible − start`. Classes: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. Record the date and weekday of the test day (in India time).
8. Quote screen text exactly as written. For a team header, write every item from left to right (people, open tasks, blocked, projects).

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the thirty-third retest in TEST Company: (1) as TEST CEO I add TEST Lead to the team TEST Sales as a plain member (not lead), read the TEST Sales and TEST Engineering pages, then remove TEST Lead from TEST Sales again, so the teams are the same as now; (2) as TEST Lead I click between pages and Home. I do not change anything else, I do not create or delete anything, I do not send a question to GodsEye, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### P. Team page header (account A, TEST CEO)

**P1. Before.** Open **Teams → TEST Sales**. Record the header. Expected: "2 people" … **"Project RT23 Pilot demo"**. Open **Teams → TEST Engineering**. Record the header. Expected: **"Projects Mobile App Launch, RT23 Android beta"**.

**P2. With TEST Lead in TEST Sales (approved in S0).** Open **Teams → TEST Sales → People**. Click **"Add people"**, then **"Add"** beside **TEST Lead**, then **"Close"**. Expected: TEST Lead shows as **"Member"** (not lead). Record the header. Expected: **"3 people"** and still **"Project RT23 Pilot demo"** only — **not** Mobile App Launch or RT23 Android beta (retest 32 showed all three). Click **"RT23 Pilot demo"** in the header. Expected: that project opens. Go back to **TEST Sales** and open its **Tasks** tab. Expected: only TEST Sales tasks (for example CEO-103); **no** TEST Engineering task such as CEO-105. Record the list.

**P3. Engineering unchanged.** Open **Teams → TEST Engineering**. Expected: header still **"Projects Mobile App Launch, RT23 Android beta"**.

**P4. Put it back (approved in S0).** Open **Teams → TEST Sales → People**. Click **"Remove"** beside **TEST Lead**, then **"Remove from team"**. Expected: "TEST Lead removed from TEST Sales."; header "2 people", "Project RT23 Pilot demo". Open **Teams → TEST Engineering → People**. Expected: TEST Lead is still **"Team lead"**.

### N. Opening Home (account C, TEST Lead)

**N1.** In TEST Lead's window, do this **five times**: open **Teams → TEST Engineering**, wait until it shows, then click **Home** in the side menu. For each try, record the time of the click, the time the Home greeting ("Hi …") shows, and the address. Expected: Home shows **in less than 2 s** every time, and the address and the page always match. If the old page stays on screen for more than 2 s, record: how long, the address, and whether moving the mouse or scrolling changes the screen. **Do not reload** during a try.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 4 lines or fewer: the test date and weekday; the TEST Sales header with TEST Lead in the team (P2); whether teams were put back (P4); the five N1 times and whether Home ever failed to show; and the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.** For P1 to P4: each team header and people list. For P2: the TEST Sales Tasks list. For N1: a table with try, click time, Home time, seconds, address.
4. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to N1:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
