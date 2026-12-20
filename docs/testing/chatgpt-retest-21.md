# CEODesk: twenty-first retest, names in the task list and the account line (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the two open points of retest 20 (A1 and D1), and, if the test day is 20 December or later, the checks that need a new day. **This retest only reads. You do not change anything.** All steps give a result in seconds or minutes.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company |
|---|---|---|
| A | TEST CEO | Master admin |
| B | TEST Admin | Admin, member of TEST Sales |
| C | TEST Lead | **Team lead** of TEST Engineering |
| D | TEST Developer | Member of TEST Engineering |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Facts for the expected results (do not change them):

| Task | Title | Status | Assigned to | Assigned by |
|---|---|---|---|---|
| CEO-101 | Prepare launch readiness checklist | Pending | TEST Lead | TEST CEO |
| CEO-102 | Identify two pilot customers for the demo | Finished | TEST Admin | TEST CEO |
| CEO-103 | Draft a five-minute mobile demo script for pilot customers | Blocked | TEST Admin | TEST Admin (named once) |
| CEO-104 | Test sign-in with a valid account on Android | Finished | TEST Developer | TEST Lead |
| CEO-105 | Verify password reset email on staging | Blocked | TEST Developer | TEST Lead |
| CEO-106 | RT20 Check sign-in on iPhone | Pending | TEST Developer | TEST Lead |
| CEO-107 | RT20 Check sign-out on Android | Pending | TEST Developer | TEST Lead |

Every task has a person. **No task in TEST Company is "Not assigned".**

| Daily updates of 19 December | Next |
|---|---|
| TEST Lead | "Review Android results and finish the readiness checklist." |
| TEST Developer (Blocked) | "Verify the reset email." |
| TEST Admin (Blocked) | "RT20 Send the demo script draft" |

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, a sign-in, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user’s answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4). Do not do the steps before the answer.

**Not approved: always ask** (with the steps above): any change (this retest has none), any delete (also chat history), deleting a workspace (never do this), any change to settings or roles, signing in to Google Drive.

---

## 2. What was fixed or made clear

| Item | In retest 20 | Now | Steps |
|---|---|---|---|
| D1 | Tasks → Mine first said **"Not assigned"** on all three open tasks. The names came later. | When a task has a person and the names are still loading, the row shows a **short grey bar** there. "Not assigned" shows only for a task with no person. Names of people outside your teams are known too. | D1, D2, B1, L1, A2 |
| A1 | "CEODesk" at the top of the side menu was read as a failure. | **"CEODesk" next to the logo at the top is the product name. It is correct.** The fix is in the **account button at the bottom of the side menu**: the line under your name shows the workspace ("TEST Company"), and never "CEODesk". | A1 |

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use one browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860**.
4. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each step, record `start` (UTC time of your action), `visible` (UTC time when the expected result is complete) and `seconds` = `visible − start`. Classes: Fast less than 2 s, Acceptable 2 to 5 s, Slow 5 to 15 s, Too slow more than 15 s.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. Record the date and weekday of the test day (in India time).
8. Quote screen text exactly as written.
9. **Loading checks.** If your tools cannot see the screen in the first 2 seconds after a reload, write "Unverified: first 2 s not seen" for that part. That is **not** a Fail. Only record a Fail for something you saw.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the twenty-first retest I only open pages and read them as TEST CEO, TEST Admin, TEST Lead and TEST Developer in TEST Company. I do not change, create or delete anything, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### A. Account line (account A, TEST CEO)

**A1.** Open Home and reload the page (⌘⇧R). Look at the **account button at the bottom of the side menu**. Expected:
- The first line is "TEST CEO". The second line is **"TEST Company"**.
- At no time does the second line say "CEODesk". While it loads, it can be empty.
- "CEODesk" next to the logo at the **top** is correct. Do not record it as a problem.

Do the reload 3 times. For each reload, record what the second line showed in the first reading you have, and the time of that reading after the reload.

### D. Names in the task list (account D, TEST Developer)

**D1.** Open **Tasks → Mine** and reload the page (⌘⇧R). Do this 3 times. Expected each time, for CEO-105, CEO-106 and CEO-107:
- At first, **either** the name **or** a short grey bar shows where the person’s name goes.
- Then "TEST Developer, assigned by TEST Lead".
- **"Not assigned" never shows.**

Record the first reading of the name area for each task, and its time after the reload.

**D2.** Click **"Show 1 finished"**. Expected: CEO-104 shows "TEST Developer, assigned by TEST Lead". Click "Hide finished".

### B. Names for a task you gave yourself (account B, TEST Admin)

**B1.** Open **Tasks → Mine** and reload. Expected:
- CEO-103: "TEST Admin" **once** (no "assigned by", because TEST Admin gave it to themself).
- Show the finished task. CEO-102: "TEST Admin, assigned by TEST CEO".
- "Not assigned" never shows.

### L. Team page (account C, TEST Lead)

**L1.** Open **TEST Engineering** (Tasks tab) and reload. Expected: CEO-101 shows "TEST Lead, assigned by TEST CEO". CEO-105, CEO-106 and CEO-107 show "TEST Developer, assigned by TEST Lead". "Not assigned" never shows.

### A. Everyone’s tasks (account A, TEST CEO)

**A2.** Open **Tasks**, show everyone’s tasks, and reload. Expected: all seven tasks show the names in the table of section 0. "Not assigned" never shows. Record any task that shows a different name.

**A3. Needs you.** Open Home. Expected: two rows in "Needs you", one for CEO-105 (TEST Developer, with “Need staging inbox access from TEST Lead.”) and one for CEO-103 (TEST Admin, with the words from the report). No "From report" row.

### N. New-day checks (account A, TEST CEO). Only on 20 December or later.

On 19 December, write "Unverified: needs 20 December" for N1 and N2, and stop.

**N1. Briefing.** On Home, read the text under "Hi …,". Expected:
- It is about 19 December (it says "yesterday" on 20 December, or the day name later).
- It names the TEST Developer blocker **once** and the TEST Admin blocker **once** (not a task and again a report).
- It says nothing that is not in the facts of section 0.

Record the full text.

**N2. Today.** Expected on 20 December: the three plans from the 19 December updates (TEST Lead, TEST Developer, TEST Admin), as in the table of section 0. On a later day, record what shows and the day it says.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: the test date and weekday, whether "Not assigned" ever showed (D1), what the account line showed (A1), the briefing result if the day allows it, and the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Reload readings.** For A1 and D1: each reload, the first reading, and its time after the reload.
4. **Screen text.** For A3, N1 and N2: the exact text you saw.
5. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
6. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
7. **Full step record.** One row for each step of S0 to N2:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
