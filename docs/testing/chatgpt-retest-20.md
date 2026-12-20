# CEODesk: twentieth retest, first-working-day fixes (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the fixes for the problems in the report "Four people on their first working day" (19 December 2026), and the new "Assigned on" time on a task. All steps give a result in seconds or minutes.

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

| Fact | Value |
|---|---|
| Teams | TEST Engineering (lead: TEST Lead). TEST Sales (no lead). |
| Project | **Mobile App Launch**, team TEST Engineering. It is the only project of TEST Engineering. |
| CEO-101 | "Prepare launch readiness checklist", Pending, TEST Lead, due 21 Dec, Mobile App Launch |
| CEO-102 | "Identify two pilot customers for the demo", Pending, TEST Admin, due 22 Dec, TEST Sales |
| CEO-103 | "Draft a five-minute mobile demo script for pilot customers", Pending, TEST Admin, due 23 Dec, TEST Sales. **Its assign time is not known** (the app has no record of it). |
| CEO-104 | "Test sign-in with a valid account on Android", Finished, TEST Developer |
| CEO-105 | "Verify password reset email on staging", **Blocked**, TEST Developer, due 22 Dec |
| Daily updates of 19 December | TEST Lead: Next "Review Android results and finish the readiness checklist." TEST Developer: **Blocked**, Next "Verify the reset email.", In the way "Need staging inbox access from TEST Lead." |
| Daily updates of TEST Admin and TEST CEO | None yet |
| Test date | 19 December 2026 or later. Some expected results change with the date. The step tells you. |

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, a sign-in, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user’s answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4). Do not do the steps before the answer.

**Not approved: always ask** (with the steps above): any change that is not in S0, any delete (also chat history), deleting a workspace (never do this), any change to settings, roles, teams or leads, creating a team or a project, signing in to Google Drive.

---

## 2. What was fixed

| Fix | Problem on the first working day | What is different now | Steps |
|---|---|---|---|
| F1 | After "New task", the app went to Tasks → Mine. A task for another person was not visible there. | The app stays on the page. A message "CEO-1xx created." shows, with **Open**. | L1, L2, L3 |
| F2 | "New task" on a team page said "No project". On a project page it said "No team". | On a team page with one project, the team and the project are already selected. On a project page, the project and its team are already selected. | L1, L4 |
| F3 | Home → Today said "No plans shared yet" when two people had sent a "Next" line today. | The empty text gives the rule: plans come from the "Next" line of earlier daily reports; reports sent today show the next day. | A3 |
| F4 | A blocked task and a "blocked" daily report from the same person showed as two rows in "Needs you". | One row: the task, with the person’s words from the report in quotes. | A2, C1 |
| F5 | "Blocked" did not ask why. | A window "What’s blocking it?" asks for a reason (you can leave it empty). The reason is saved as a comment "Blocked: …" on the task. | D2, B2 |
| F6 | The daily report form was empty and "On track", also with a blocked task. | A new report starts from your tasks: today’s finished tasks in "What you finished", blocked tasks and their reasons in "Anything in your way", and "Blocked" selected. A note says so. | B3 |
| F7 | Tasks in a group were not in due-date order. "Show 1 finished and canceled" when nothing was canceled. | Open tasks: earliest due date first. The fold says only what is in it ("Show 1 finished"). | D1 |
| F8 | On load, the workspace name showed "CEODesk" and the side menu showed only a few items. | No "CEODesk" name. Grey placeholder lines show until the full side menu is ready. | A1 |
| F9 | "Start a team" / "New team" / "Create Team", and "Start a project" / "New project". Two buttons top right on Projects. | One button top right on each page: "New project" on Projects, "New team" on Teams, "New task" elsewhere. The windows open in place, only when you click. The team window says "New team" and its button says "Create team". In the project window, the lead follows the team’s lead. | A4, A5 |
| F10 | A task did not show when it was given to the person. | A row **"Assigned on"** under "Assigned to" (for example "Today, 3:40 PM"). It shows only when the time is known. | A6, L3 |

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use one browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860**.
4. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each step, record `start` (UTC time of your action), `visible` (UTC time when the expected result is complete) and `seconds` = `visible − start`. Classes: Fast less than 2 s, Acceptable 2 to 5 s, Slow 5 to 15 s, Too slow more than 15 s.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. Record the date and weekday of the test day (in India time).
8. Write every text you type with the prefix **RT20**, as given in the steps.
9. Quote screen text exactly as written.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the twentieth retest in TEST Company: (1) as TEST Lead I create two tasks for TEST Developer, "RT20 Check sign-in on iPhone" and "RT20 Check sign-out on Android"; (2) as TEST Admin I mark CEO-102 Finished, mark CEO-103 Blocked with the reason "RT20 waiting for the pilot customer list", and send one daily update; (3) as TEST CEO I open the "New project" and "New team" windows and close them without creating anything; (4) as TEST Developer I open the "Blocked" window and cancel it. I do not delete anything and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### A. First look (account A, TEST CEO)

**A1. Loading.** Open Home and reload the page (⌘⇧R). Look at the top of the side menu while the page loads. Expected: the name area never shows "CEODesk". While the side menu loads, grey placeholder lines show in place of the items. Then the full side menu shows (Home, Tasks, the teams, Projects, Company, and so on). Record what you saw in the first 2 seconds.

**A2. One row for one problem.** Look at "Needs you". Expected: **one** row for TEST Developer: "Verify password reset email on staging", Blocked, with the words “Need staging inbox access from TEST Lead.” in quotes. **No** separate row "From report" for TEST Developer.

**A3. Today.** Look at "Today".
- Test day **19 December**: the text is "No plans for today. Plans come from the “Next” line of earlier daily reports; reports sent today show here tomorrow."
- Test day **20 December or later**: plans from the 19 December updates show: TEST Lead "Review Android results and finish the readiness checklist." and TEST Developer "Verify the reset email."

Record the day and the text you see.

**A4. New project window.** Click **Projects** in the side menu. Expected: no window opens by itself. Top right there is **one** button, "New project" (no "New task" next to it). Click it. Expected: a window opens on the same page. Select the team **TEST Engineering**. Expected: "Lead" changes to **TEST Lead** without a click on Lead. Close the window (Cancel or Escape). Expected: no new project in the list.

**A5. New team window.** Click **Teams**. Top right: one button "New team". Click it. Expected: the window title is "New team", the text is "A team gets its own tasks, channel and reports. You add its people next.", and the button is "Create team". Close the window (Cancel or Escape). Expected: no new team.

**A6. Assigned on.** Go to Tasks and show everyone’s tasks. Open **CEO-101**. Expected: under "Assigned to" (TEST Lead) there is a row **"Assigned on"** with a date and time, for example "Dec 19, 3:12 PM" or "Today, 3:12 PM". Hold the pointer on it: the full date and time show. Close it. Open **CEO-103**. Expected: **no** "Assigned on" row (the time is not known). Record both.

### L. Plan work (account C, TEST Lead)

**L1. New task from the team page.** Open **TEST Engineering** (the team page, "Tasks" tab). Click **New task** (top right). Expected: **Team = TEST Engineering** and **Project = Mobile App Launch** are already selected. Type the title `RT20 Check sign-in on iPhone`, select TEST Developer, due date **24 Dec**. Click "Create task". Expected:
- You **stay** on the TEST Engineering page. The app does **not** go to Tasks → Mine.
- The new row shows in the team’s list.
- A message "CEO-1xx created." shows at the bottom, with **Open**. Record the key.

**L2.** Do L1 again with the title `RT20 Check sign-out on Android`, TEST Developer, due date **23 Dec**. Use ⌘Enter to create. Expected: the same as L1. Record the key and the seconds from ⌘Enter to the row.

**L3. Open from the message.** Within 6 seconds of the L2 message, click **Open** in it. (If the message is gone, open the task from the list, and record that.) Expected: the task panel of "RT20 Check sign-out on Android" opens. "Assigned to" is TEST Developer. **"Assigned on" says "Today, <time>"** and the time is the time of L2 (±1 minute). "Assigned by" is TEST Lead.

**L4. New task from the project page.** Open **Projects → Mobile App Launch**. Click **New task**. Expected: **Project = Mobile App Launch** and **Team = TEST Engineering** are already selected. Close the window **without** creating (Escape or Cancel).

### D. Work the queue (account D, TEST Developer)

**D1. Order and fold.** Open **Tasks → Mine**. Expected:
- The open group shows "RT20 Check sign-out on Android" (23 Dec) **before** "RT20 Check sign-in on iPhone" (24 Dec).
- CEO-105 shows in the Blocked group.
- Below, a fold says **"Show 1 finished"** (not "finished and canceled"). Click it. Expected: CEO-104 shows, and the fold says **"Hide finished"**. Click it again to fold.

**D2. Blocked asks why: cancel.** On "RT20 Check sign-in on iPhone", change the status to **Blocked**. Expected: a window "What’s blocking it?" opens with an optional text box and a button "Mark blocked". Click **Cancel**. Expected: the task stays **Pending**. Open the task: no new comment.

### B. Finish, block, report (account B, TEST Admin)

**B1. Finish.** Open **Tasks → Mine**. Change **CEO-102** to **Finished**. Expected: it moves to the finished fold. The counts agree after the change.

**B2. Block with a reason.** Change **CEO-103** to **Blocked**. Expected: the window "What’s blocking it?" opens. Type `RT20 waiting for the pilot customer list`. Click **Mark blocked**. Expected: CEO-103 is Blocked. Open CEO-103: a comment by TEST Admin says "Blocked: RT20 waiting for the pilot customer list".

**B3. The report starts from the tasks.** Open your daily report ("My report" or Reports → "Your update for today"). Expected:
- The note "Started from your tasks. Change anything before you send it." shows under the title.
- "What you finished" contains "CEO-102 Identify two pilot customers for the demo".
- "Anything in your way" contains "CEO-103 Draft a five-minute mobile demo script for pilot customers: RT20 waiting for the pilot customer list".
- **Blocked** is selected (not "On track").

In "Next", type `RT20 Send the demo script draft`. Send. Expected: "You sent today’s update." Record the seconds from Send to that text.

### C. Return visit (account A, TEST CEO)

**C1. Needs you after the report.** Open Home (reload once). Expected in "Needs you":
- **One** row for CEO-103, TEST Admin, Blocked, with TEST Admin’s words from the report in quotes. **No** separate "From report" row for TEST Admin.
- Still **one** row for CEO-105 (A2).

Count all rows in "Needs you" and record each one.

**C2. Briefing (only on 20 December or later, after 00:30 India time).** Look at the text under "Hi …,". Expected: it is about the 19 December work, and it names the TEST Developer blocker **once** (not as a task and again as a report). On 19 December, write "Unverified: the briefing is written at night" and continue.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: the test date and weekday, whether "New task" keeps you on the page (F1), whether one problem shows as one row (F4), whether the report starts from the tasks (F6), the most important open problem, and the counts (Pass / Fail / Unverified).
2. **Results by fix.**

   | Fix | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.** For A2, A3, B3 and C1: the exact text you saw.
4. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to C2:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
