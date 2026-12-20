# CEODesk: twenty-ninth retest, a named owner on Home and the task panel after Save (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: two fixes from retest 28. (1) A Home search that names a person opens "New task" with that person as owner and their team. (2) The task panel shows the new owner, team and project **at once** after Save. All steps give a result in seconds. This is a short retest.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company |
|---|---|---|
| A | TEST CEO | Master admin, in TEST Engineering **and** TEST Sales |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Facts for the expected results (do not change them):

| Team | People | Projects |
|---|---|---|
| TEST Engineering | TEST CEO, TEST Lead (lead), TEST Developer | Mobile App Launch, RT23 Android beta |
| TEST Sales | TEST CEO, TEST Admin | RT23 Pilot demo |

- TEST Developer and TEST Admin are each in **one** team. TEST CEO is in **two** teams.
- Mobile App Launch people: TEST Lead, TEST Developer. RT23 Android beta people: TEST Lead.
- Task CEO-108 "RT27 Check the demo script": owner TEST Lead, team TEST Engineering, project Mobile App Launch, due 31/12/2026.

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

**Not approved: always ask** (with the steps above): any change that is not in S0, creating any task, to-do, team or project, sending a question to GodsEye, any delete, deleting a workspace (never do this), any change to settings or roles, signing in to Google Drive. **Never click "Create task"** and **never click "Add and save"**.

---

## 2. What changed since retest 28

| Item | Before (retest 28) | Now | Steps |
|---|---|---|---|
| K3 | `add task: check the reset email for TEST Developer` opened "New task" with the correct title, but Assign to **TEST CEO (you)** and Team **"Choose a team"**. | Assign to **TEST Developer**, Team **TEST Engineering**. A person in one team gets that team; a person in two teams leaves Team for you to choose. | H1 to H4 |
| P1 | After Save in "Owner, team and project", the panel showed the **old** owner for a moment, then the new one. | The panel shows the saved values **at once**, with no old value between. | E1, E2 |

The rules of the earlier retests stay: Home search shows only widgets with fixed names, controls, rows, short empty lines and buttons. **Any other sentence under the Home search box is a Fail.**

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use a window that is **1440 × 860**.
3. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
4. For each step, record `start` (UTC time of the last key press or click), `visible` (UTC time when the result shows) and `seconds` = `visible − start`. Also write `net` = `seconds − baseline` (from B1). Classes use `net`: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s.
5. **Watch each result for 3 seconds after it first shows.** If it changes in that time, record both states and the time of the change. Any change is a Fail.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. Record the date and weekday of the test day (in India time).
8. To start each Home search: click the Home search box, select all text (⌘A), type the words given in the step **exactly**. Do not press Enter unless the step says so.
9. Quote screen text exactly as written. For dropdown lists, write every item from top to bottom, with group headings.
10. "The panel" is the side panel that opens when you click a task row on the Tasks page.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the twenty-ninth retest in TEST Company, as TEST CEO: (1) I type four "add task" searches on Home, open the "New task" window each time and close it without creating; (2) on task CEO-108 "RT27 Check the demo script", I change the owner to TEST Developer and back to TEST Lead (each gets a notification), and the project to RT23 Android beta and back to Mobile App Launch; at the end CEO-108 is the same as now. I do not create, add or delete anything, I never click "Add and save", I do not send a question to GodsEye, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### B. Baseline

**B1.** On Home, record the time, press **⌘K**, and record the time the command menu shows. Press Escape. Do this 3 times. **Baseline** = the middle value of the three. Record all three and the baseline.

### H. A named owner (Home search)

For each step: wait for the button, click it, record **every field** of the window, open **Team** and record the list, then click **Cancel**. **Never click "Create task".**

**H1. A person in one team (the retest 28 failure).** Type `add task: check the reset email for TEST Developer`. Expected: one button **"New task"**, net less than 1 s. Window: title **"Check the reset email"**, Assign to **TEST Developer**, Team **TEST Engineering**, Project **"Choose a project"**, Due empty. Team list: **TEST Engineering** only. Watch the window for 3 seconds: the owner and team must not change.

**H2. Another person in one team.** Type `add task: send the pilot price list to TEST Admin`. Expected: one button **"New task"**. Window: title **"Send the pilot price list"**, Assign to **TEST Admin**, Team **TEST Sales**, Project **"Choose a project"**. Team list: **TEST Sales** only.

**H3. A person in two teams.** Type `add task: review the launch plan for TEST CEO`. Expected: one button **"New task"**. Window: title **"Review the launch plan"**, Assign to **TEST CEO (you)**, Team **"Choose a team"** (TEST CEO is in two teams, so you choose). Team list: **TEST Engineering** and **TEST Sales**.

**H4. No person, and no old value.** Type `add task: update the pilot customer list`. Expected: one button **"New task"**. Window: title **"Update the pilot customer list"**, Assign to **TEST CEO (you)**, Team **"Choose a team"** — **not** TEST Admin or TEST Sales from H2. Then close it, click **"New task"** at the top right of the page, and record the fields. Expected: title empty, Assign to **TEST CEO (you)**, Team **"Choose a team"**. Click **Cancel**.

### E. The panel after Save

Open **CEO-108** from the Tasks page. In these steps, record the time of the **Save** click and the time the panel shows the new value. Then **watch the panel's Assigned to, Team and Project for 3 seconds**. If any old value shows, even for a moment, it is a Fail.

**E1. Owner (approved in S0).** Click the value **TEST Lead**. In the window, choose Assign to **TEST Developer**. Click **Save**. Expected: the window closes and the panel shows **TEST Developer** at once (net less than 1 s) and keeps it. **Right away**, click the value again. Expected: the window opens with Assign to **TEST Developer** (not TEST Lead). Choose **TEST Lead**, click **Save**. Expected: the panel shows **TEST Lead** at once and keeps it.

**E2. Project (approved in S0).** Open the window. Choose Project **RT23 Android beta**. Click **Save**. Expected: the panel shows Project **RT23 Android beta** at once and keeps it; Assigned to stays **TEST Lead**. Open the window again, choose Project **Mobile App Launch**, click **Save**. Expected: the panel shows **Mobile App Launch** at once and keeps it.

**E3. After a reload.** Reload the page (⌘⇧R) and open CEO-108. Expected: owner **TEST Lead**, team **TEST Engineering**, project **Mobile App Launch**, due **31/12/2026**.

### Z. Final state

**Z1.** If CEO-108 differs from E3's expected values, write it in the report and ask the user (section 1) before you change it.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: the test date and weekday; the baseline; whether H1 to H4 filled in the right owner and team; whether the panel showed saved values at once with no old value (E1, E2); the final state of CEO-108; and the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.** For H1 to H4: all text under the Home search box, every field of the window, and the Team list. For E1 and E2: the panel's Assigned to, Team and Project after each Save, and the window's fields when it opened again.
4. **Changes after first show.** Each result that changed in the 3 seconds after it first showed: what showed first, what showed after, and the times.
5. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
6. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
7. **Full step record.** One row for each step of S0 to Z1:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | net | Inference |
   |---|---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
