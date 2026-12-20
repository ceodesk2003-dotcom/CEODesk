# CEODesk: twenty-eighth retest, the task panel rules, a named owner on Home, and the To-do draft (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: (1) the task panel (the side panel that opens when you click a task) now uses the same owner, team and project rules as the "New task" window; (2) Home search fills in the owner when the words name a person; (3) the To-do page add box does not show an old draft again; (4) a new way to record time. All steps give a result in seconds.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company | Can change every field of every task |
|---|---|---|---|
| A | TEST CEO | Master admin, in TEST Engineering **and** TEST Sales | Yes |
| D | TEST Developer | Member of TEST Engineering | **No** (only tasks they created) |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Facts for the expected results (do not change them):

| Team | People | Projects |
|---|---|---|
| TEST Engineering | TEST CEO, TEST Lead (lead), TEST Developer | Mobile App Launch, RT23 Android beta |
| TEST Sales | TEST CEO, TEST Admin | RT23 Pilot demo |

| Project | People on it |
|---|---|
| Mobile App Launch | TEST Lead, TEST Developer |
| RT23 Android beta | TEST Lead |
| RT23 Pilot demo | TEST CEO |

| Task | Owner | Team | Project | Due | Created by |
|---|---|---|---|---|---|
| CEO-103 "Draft a five-minute mobile demo script for pilot customers" (Blocked) | TEST Admin | TEST Sales | **none** | 23 Dec 2026 | TEST Admin |
| CEO-105 "Verify password reset email on staging" (Blocked) | TEST Developer | TEST Engineering | Mobile App Launch | 22 Dec 2026 | TEST Lead |
| CEO-108 "RT27 Check the demo script" | TEST Lead | TEST Engineering | Mobile App Launch | 31 Dec 2026 | TEST CEO |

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

**Not approved: always ask** (with the steps above): any change that is not in S0, creating any task, to-do, team or project, sending a question to GodsEye, any delete, deleting a workspace (never do this), any change to settings or roles, signing in to Google Drive. **Never click "Add and save"** (it adds a person to a project).

---

## 2. What changed since retest 27

| Item | Before (retest 27) | Now | Steps |
|---|---|---|---|
| R1 | In the task panel, Assigned to, Team and Project were three dropdowns with "No one", "No team" and "No project". Each change saved alone, so a task could get an owner from another team, or a project from another team. | The three show as values. **A click on any of them opens one window, "Owner, team and project"**, with the same lists and rules as the "New task" window and a **Save** button. Nothing saves before Save. The three save together. | E1 to E3 |
| R2 | — | A task with a gap shows it in **red** in the panel: "Choose someone", "Choose a team", or "Choose a project" (the last only when the team has a project). Save with a gap does not save and says **"Fill in …"**. | E4 |
| R3 | — | When the new owner is not on the task's project, the window says so and the button changes to **"Add and save"**. | E3 |
| R4 | In the panel, the due date could be cleared. | A due date can be **moved, not removed**. If you clear it, it goes back to the saved date. | E5 |
| R5 | — | People who cannot change every field see plain text, not buttons. | E6 |
| K3 | H2: `add task: check the reset email for TEST Developer` opened the window with **TEST CEO (you)** and "Choose a team" (4.8 s). | The owner comes from the words. Expected: Assign to **TEST Developer**, Team **TEST Engineering**, title **"Check the reset email"** (the words "for TEST Developer" leave the title). It now shows **at once**. | H2 |
| N5 | A to-do draft from Home, cleared in the add box, **came back** later on the To-do page. | A draft shows once. A cleared draft does not come back. A new `new to-do …` search fills the box again. | H5, H6 |
| T | Your time readings included your own reading delay (H1 2.7 s, H3 3.7 s) because the screen is read by screenshot. | You record a **baseline** first (B1) and report each time **and** the time minus the baseline. | B1, all |

The rules of the earlier retests stay: Home search shows only widgets with fixed names, controls, rows, short empty lines and buttons. **Any other sentence under the Home search box is a Fail.**

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use one browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860**.
4. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each search step, record `start` (UTC time when you finish typing), `visible` (UTC time when the final result shows) and `seconds` = `visible − start`. Also write `net` = `seconds − baseline` (from B1). Classes use `net`: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s. For other steps, record the time of the click and the time the result shows.
6. **Watch each search for 3 seconds after it first shows.** If the result changes in that time, record both states and the time of the change. Any change is a Fail.
7. On Windows and Linux, use Ctrl instead of ⌘.
8. Record the date and weekday of the test day (in India time).
9. To start each Home search: click the Home search box, select all text (⌘A), type the words given in the step **exactly**. Do not press Enter unless the step says so.
10. Quote screen text exactly as written. For dropdown lists, write every item from top to bottom, with group headings. The order of people inside one group can differ; record it as you see it.
11. "The panel" is the side panel that opens when you click a task row on the Tasks page.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the twenty-eighth retest in TEST Company: (1) I reload the app and type searches on Home as TEST CEO; I open the "New task" window and close it without creating; (2) as TEST CEO, on task CEO-108 "RT27 Check the demo script", I change the owner to TEST Developer and back to TEST Lead (each gets a notification), change the project to RT23 Android beta and back to Mobile App Launch, and change the due date to 30 December and back to 31 December; at the end CEO-108 is the same as now; (3) I open "Owner, team and project" on CEO-103 and close it without saving; (4) as TEST Developer I open tasks and the notifications. I do not create, add or delete anything, I never click "Add and save", I do not send a question to GodsEye, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### B. Baseline (account A, TEST CEO)

**B1.** On Home, record the time, press **⌘K**, and record the time the command menu shows. Press Escape. Do this 3 times. The command menu opens at once in the app, so this time is your own reading delay. **Baseline** = the middle value of the three. Record all three and the baseline.

### H. Home search (account A, TEST CEO)

**H1. New task, no person.** Type `add task: update the pilot customer list`. Expected: one button **"New task"**, net **less than 1 s**, no change after it shows. Do not click it.

**H2. New task for a person.** Type `add task: check the reset email for TEST Developer`. Expected: one button **"New task"**, net **less than 1 s**. Click it. Expected: title **"Check the reset email"**, Assign to **TEST Developer**, Team **TEST Engineering**, Project **"Choose a project"**, Due empty. Record every field. Close the window **without** creating.

**H3. New error.** Type `report a bug: checkout freezes on iPhone`. Expected: one button **"New error"**, net **less than 1 s**. Do not click it.

**H4. Docs.** Type `docs about pricing`. Expected: "Docs" with "Nothing found" (or doc rows, if a doc matches). Net **less than 2 s**.

**H5. To-do draft shows once.** Type `new to-do call the bank`. Expected: one button **"New to-do"**. Click it. Expected: the **To-do** page opens with **"Call the bank"** in the add box. **Do not add it.** Clear the add box. Click **Home** in the side menu, then click **To-do** in the side menu. Expected: the add box is **empty** (retest 27: "Call the bank" came back). Reload the page (⌘⇧R). Expected: still empty.

**H6. A new draft still works.** Go to Home. Type `new to-do call the bank` again and click **"New to-do"**. Expected: **"Call the bank"** is in the add box again. **Do not add it.** Clear the add box and go back to Home.

### E. The task panel (account A, TEST CEO, then account D)

Open each task from the **Tasks** page (click its row).

**E1. Values, not dropdowns.** Open **CEO-108**. Expected in the panel: Assigned to **TEST Lead**, Team **TEST Engineering**, Project **Mobile App Launch**, Due **31/12/2026**. Click the value **TEST Lead**. Expected: a window **"Owner, team and project"**, under it **"CEO-108 RT27 Check the demo script"**, with Assign to **TEST Lead**, Team **TEST Engineering**, Project **Mobile App Launch**, and the buttons **"Cancel"** and **"Save"**. Open each list and record it. Expected:
- Assign to: **TEST Lead** and **TEST Developer**, then the heading **"Not on this project yet"** with **TEST CEO (you)** and **TEST Admin**. No "No one".
- Team: **TEST Engineering** only (the project decides the team). No "No team".
- Project: **Mobile App Launch** and **RT23 Android beta** only. No "No project".

Press **Escape**. Expected: the window closes, **the panel stays open**, nothing changed. Also click **Team** and **Project** in the panel: each opens the same window. Close it with **Cancel**.

**E2. Change the owner (approved in S0).** Open the window. Choose Assign to **TEST Developer**. Expected: Team and Project stay. Click **Save**. Expected: the window closes; the panel shows Assigned to **TEST Developer**; "Assigned on" shows today. Open the window again, choose **TEST Lead**, click **Save**. Expected: the panel shows **TEST Lead** again.

**E3. Change the project, and a person not on it (approved in S0).** Open the window. Choose Project **RT23 Android beta**. Expected: Assign to stays **TEST Lead** (TEST Lead is on it); Team stays **TEST Engineering**; no extra line. Click **Save**. Expected: the panel shows Project **RT23 Android beta**. Open the window again. Open **Assign to**. Expected: **TEST Lead** first, then **"Not on this project yet"** with the other three. Choose **TEST Developer**. Click **Save**. Expected: **it does not save yet**; a line shows: **"TEST Developer isn’t on RT23 Android beta. Saving adds them to the project, so they can see its other tasks too."** and the button now says **"Add and save"**. Record the line. **Do not click "Add and save".** Click **Cancel**. Expected: the panel still shows **TEST Lead** and **RT23 Android beta**. Open the window again, choose Project **Mobile App Launch**, click **Save**. Expected: the panel shows **Mobile App Launch** again.

**E4. A task with a gap.** Open **CEO-103**. Expected in the panel: Project shows **"Choose a project"** in **red** (TEST Sales has a project, RT23 Pilot demo). Click it. Expected: the window with Assign to **TEST Admin**, Team **TEST Sales**, Project **"Choose a project"**. Click **Save**. Expected: **nothing saves**; the label **Project** turns red; the line at the bottom says **"Fill in Project."** Open **Project**: only **RT23 Pilot demo**. **Do not choose it.** Click **Cancel**. Expected: the panel is unchanged.

**E5. The due date (approved in S0).** Open **CEO-108**. Click the **Due** field and clear the date (select it and press Delete or Backspace for each part until it is empty). Click outside the field. Expected: the field shows **31/12/2026** again. Reload (⌘⇧R) and open CEO-108. Expected: Due **31/12/2026**. Now change Due to **30/12/2026** and click outside. Reload and open CEO-108. Expected: **30/12/2026**. Change it back to **31/12/2026**, click outside, reload. Expected: **31/12/2026**.

**E6. Read-only (account D, TEST Developer).** Open **CEO-105** (created by TEST Lead). Expected: Assigned to, Team and Project show as **plain text**; clicking them opens **no window**. Record what happens.

**E7. Notifications (account D).** Open **Notifications**. Expected: a notification **"TEST CEO assigned you CEO-108"** from E2. Record its text and time.

### Z. Final state (account A)

**Z1.** Open **CEO-108**. Expected: owner **TEST Lead**, team **TEST Engineering**, project **Mobile App Launch**, due **31/12/2026** — the same as before the test. Open **CEO-103**. Expected: unchanged (no project). If anything differs, write it in the report and ask the user (section 1) before you change it.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 6 lines or fewer: the test date and weekday; the baseline; the seconds and net of H1 to H4; whether the panel followed the rules (R1 to R5); whether H2 filled in the owner (K3); whether the cleared draft stayed away (N5); the final state of CEO-108; and the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.** For every H step: all text under the Home search box. For H2: every field of the window. For E1 to E6: the panel's Assigned to, Team, Project and Due; the window's fields, every dropdown list (top to bottom, with headings), and every line under the fields. For H5 and H6: the add box.
4. **Changes after first show.** Each search where the result changed in the 3 seconds after it first showed: what showed first, what showed after, and the times.
5. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
6. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
7. **Full step record.** One row for each step of S0 to Z1:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | net | Inference |
   |---|---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
