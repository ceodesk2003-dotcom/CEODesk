# CEODesk: thirty-second retest, what a team lead sees in "Needs you" (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: one fix. A team lead's Home **"Needs you"** shows problems only from the teams they **lead**. Before the fix, it also showed stuck end-of-day reports from teams they only **belong to**. This is a short retest.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company |
|---|---|---|
| A | TEST CEO | Master admin, in TEST Engineering and TEST Sales |
| C | TEST Lead | **Team lead** of TEST Engineering (only team now) |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Facts for the expected results (do not change them):

| Team | People |
|---|---|
| TEST Engineering | TEST CEO, **TEST Lead (lead)**, TEST Developer |
| TEST Sales | TEST CEO, TEST Admin (no lead) |

End-of-day reports for **19 December 2026**:

| Person | Team | Mood | Blocker | Next |
|---|---|---|---|---|
| TEST Developer | TEST Engineering | **Blocked** | "Need staging inbox access from TEST Lead." | (a plan) |
| TEST Admin | TEST Sales | **Blocked** | starts with "CEO-103 Draft a five-minute mobile demo script for pilot cus…" | "RT20 Send the demo script draft" |
| TEST Lead | TEST Engineering | On track | — | (a plan) |

Blocked tasks: CEO-105 "Verify password reset email on staging" (TEST Developer, TEST Engineering) and CEO-103 "Draft a five-minute mobile demo script for pilot customers" (TEST Admin, TEST Sales).

**The test idea.** In section 4, TEST CEO adds TEST Lead to TEST Sales as a **plain member** (not lead). Then TEST Lead belongs to TEST Sales but does not lead it. Expected:
- **"Needs you"**: no TEST Sales problems — not TEST Admin's blocked report and not CEO-103.
- **Yesterday** and **Today**: TEST Sales report lines and plans **can** show (these lists show the teams you belong to).

At the end, TEST CEO removes TEST Lead from TEST Sales again.

If a fact changed before your test, write the new fact in the report and use it for the expected result. If the test day is after 23 December 2026, the 19 December plans no longer show in "Today"; write that and continue.

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, a sign-in, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user's answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4). Do not do the steps before the answer.

**Not approved: always ask** (with the steps above): any change that is not in S0, creating or changing any task, team or project, sending a question to GodsEye, any delete, deleting a workspace (never do this), any other change to settings or roles, signing in to Google Drive. If the app has no clear way to add or remove a team member, **stop and ask the user**; do not try other ways.

---

## 2. What changed since retest 31

| Item | Before | Now | Steps |
|---|---|---|---|
| L1 | A team lead's "Needs you" took **tasks** only from the teams they lead, but **stuck reports** from every team they belong to. | Both follow one rule: **only the teams they lead**, plus their own items. | L2 |
| L2 | — | The nightly briefing text uses the same rule. (Not tested here: it is written at night.) | — |

Kept from earlier: a "Blocked" report and the same person's blocked task show as **one row** in "Needs you", with the report's words on that row.

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use one browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860**.
4. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each step, record `start` (UTC time of the click or reload) and `visible` (UTC time when the result shows), and `seconds` = `visible − start`. Classes: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. Record the date and weekday of the test day (in India time).
8. Quote screen text exactly as written. For each Home list, write every row from top to bottom: the title, the red word (for example "Blocked"), the person, the team, any quoted words, and the word on the right.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the thirty-second retest in TEST Company: (1) as TEST CEO I add TEST Lead to the team TEST Sales as a plain member (not lead); (2) as TEST Lead I read Home; (3) as TEST CEO I remove TEST Lead from TEST Sales again, so the teams are the same as now. I do not change anything else, I do not create or delete anything, I do not send a question to GodsEye, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### L. Team lead's Home

**L1. Before (account C, TEST Lead).** Open **Home** and reload (⌘⇧R). Wait until the lists show. Record **"Needs you"**, the last-working-day list (for example "Yesterday" or "Saturday") and **"Today"**, top to bottom. Expected in "Needs you": **CEO-105 "Verify password reset email on staging"**, "Blocked", TEST Developer, TEST Engineering, with the quoted words **"Need staging inbox access from TEST Lead."** — **one row**, not a second row for the report. **No** TEST Admin, TEST Sales or CEO-103 row.

**L-add. Add TEST Lead to TEST Sales (account A, TEST CEO; approved in S0).** Open **Teams → TEST Sales**, open its **People** tab, and add **TEST Lead** as a **member** (not lead). Record every screen and button text you use. Expected: TEST Lead shows in the TEST Sales people list, **not** marked as lead.

**L2. After (account C, TEST Lead).** Reload Home (⌘⇧R). Wait until the lists show. Record all three lists, top to bottom. Expected:
- **"Needs you"**: the same as L1. **No row from TEST Sales**: not TEST Admin's report ("CEO-103 Draft a five-minute mobile demo script…", "Blocked", TEST Admin, TEST Sales), and not the task CEO-103. **Before the fix, TEST Admin's report showed here.**
- **Last working day** and **"Today"**: TEST Sales lines **may now show** (for example TEST Admin's plan "RT20 Send the demo script draft" in "Today"). This is correct: these lists show the teams you belong to. Record what shows.
- The side menu may now show TEST Sales under Teams. Record it.

**L3. A manager still sees everything (account A, TEST CEO).** Open Home and reload. Record **"Needs you"**. Expected: it includes **CEO-103** with "Blocked", TEST Admin, TEST Sales (with TEST Admin's blocker words on that row) and **CEO-105** with TEST Developer's words. A manager sees every team.

### Z. Put it back

**Z1. Remove TEST Lead from TEST Sales (account A; approved in S0).** Open **Teams → TEST Sales → People** and remove **TEST Lead**. Expected: TEST Lead is no longer in the TEST Sales people list. TEST Lead stays lead of TEST Engineering (check **Teams → TEST Engineering → People**).

**Z2. Back to before (account C).** Reload Home. Expected: all three lists are the same as in L1. Record any difference.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 4 lines or fewer: the test date and weekday; whether TEST Lead's "Needs you" stayed free of TEST Sales rows while TEST Lead was a member of TEST Sales (L2); whether TEST CEO still saw both blocked rows (L3); whether the teams were put back (Z1, Z2); and the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.** For L1, L2, L3 and Z2: every Home list, top to bottom. For L-add and Z1: the screens, buttons and people lists you used.
4. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to Z2:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
