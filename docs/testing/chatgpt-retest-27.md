# CEODesk: twenty-seventh retest, Home search speed, the new task window, and To-do (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: (1) Home search speed; (2) the "New task" window: required fields and how owner, team and project follow each other; (3) the new **To-do** page: a private list for each person. All steps give a result in seconds.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company | Has "Ask GodsEye" |
|---|---|---|---|
| A | TEST CEO | Master admin, in TEST Engineering **and** TEST Sales | Yes |
| C | TEST Lead | **Team lead** of TEST Engineering | Yes |
| D | TEST Developer | Member of TEST Engineering | **No** |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Facts for the expected results (do not change them):

| Team | People | Projects |
|---|---|---|
| TEST Engineering | TEST CEO, TEST Lead (lead), TEST Developer | Mobile App Launch, RT23 Android beta |
| TEST Sales | TEST CEO, TEST Admin | RT23 Pilot demo |

- Mobile App Launch people: TEST Lead, TEST Developer.
- TEST Developer's open tasks: CEO-105 "Verify password reset email on staging" (**Blocked**), CEO-106 "RT20 Check sign-in on iPhone", CEO-107 "RT20 Check sign-out on Android". TEST Lead's open task: CEO-101 "Prepare launch readiness checklist".
- TEST Developer can see these tasks: CEO-101, CEO-104 (finished), CEO-105, CEO-106, CEO-107.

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

**Not approved: always ask** (with the steps above): any change that is not in S0, creating any task, team or project other than the one in S0, sending a question to GodsEye, any delete that is not in S0, deleting a workspace (never do this), any change to settings or roles, signing in to Google Drive.

---

## 2. What changed since retest 26

| Item | Before | Now | Steps |
|---|---|---|---|
| K1 | As TEST Developer, `why is CEO-105 blocked?` took **3.9 s**. | The search runs while the AI reads. Expected: **less than 2 s**. | F1, H4 |
| K2 | `add task: update the pilot customer list` took **2.9 s**. | When the words name no person, the "New task" button shows **at once** (less than 1 s). | H1, H3 |
| K3 | — | When the words name a person ("… for TEST Developer"), Home still asks the AI, so the window opens with that person as owner. This can take up to about 2 s. | H2 |
| N1 | In "New task", only the title was required. | **Assign to, Due, Team and Project are required too.** "Create task" with an empty field does not create; the empty fields' labels turn red and a line under the form says what to fill in. **Project is required only when the chosen team has a project.** "No one", "No team" and "No project" are no longer choices. | T1 |
| N2 | The Team list showed every team, whoever the owner was. | **The owner decides the team.** The Team list shows only the owner's teams. An owner in one team fills in that team. Choosing an owner from another team moves the task to their team (and clears the project). The owner list shows the team's people first, then "In other teams". The Project list shows only the team's projects. A project still decides the team. | T2 to T5 |
| N3 | The task window had three kinds: Task, Error, Todo. The Tasks page filter had "Todos". | **Two kinds: Task and Error.** To-dos left tasks. | T1, T7 |
| N4 | — | **A new "To-do" page** in the side menu, after "My report". Each person's own list: add, tick done, edit, give a due date, delete. A to-do can stand alone or belong to **one of your own tasks**. A task assigned to you shows **"Your to-dos"**. **No one else can see a person's to-dos** — not admins, not leads, not Search. | O1 to O7, P1, P2 |
| N5 | `new to-do …` on Home opened the task window as a Todo. | It shows the button **"New to-do"**, which opens the To-do page with your words in the add box. `my to-dos` shows **"Open To-do"**. | H5, H6 |

The rules of the earlier retests stay: Home search shows only widgets with fixed names, controls, rows, short empty lines and buttons. **Any other sentence under the Home search box is a Fail.**

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use one browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860**.
4. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each search step, record `start` (UTC time when you finish typing), `visible` (UTC time when the final result shows) and `seconds` = `visible − start`. Classes: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s. For other steps, record the time of the click and the time the result shows.
6. **Watch each search for 3 seconds after it first shows.** If the result changes in that time, record both states and the time of the change. Any change is a Fail.
7. On Windows and Linux, use Ctrl instead of ⌘.
8. Record the date and weekday of the test day (in India time).
9. To start each Home search: click the Home search box, select all text (⌘A), type the words given in the step **exactly**. Do not press Enter unless the step says so.
10. Write every name you type with the prefix **RT27**, as given in the steps.
11. Quote screen text exactly as written. For dropdown lists, write every item from top to bottom, with group headings.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the twenty-seventh retest in TEST Company: (1) I reload the app and type searches on Home as TEST CEO and TEST Developer; (2) as TEST CEO I open the "New task" window several times and close it without creating, and I create **one** task, "RT27 Check the demo script", for TEST Lead in TEST Engineering / Mobile App Launch, due 31 December 2026 (TEST Lead gets a notification); (3) as TEST Developer I add three to-dos that start with "RT27", tick, edit and change them, and at the end I delete these three to-dos; (4) as TEST CEO and TEST Lead I check that they cannot see TEST Developer's to-dos. I do not delete anything else, I do not send a question to GodsEye, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### F. First search after a reload (account D, TEST Developer)

**F1.** Open the app on Home and reload the tab (⌘⇧R). **Wait until Home has fully shown (the greeting and the lists under it), then wait 5 more seconds.** Type `why is CEO-105 blocked?`. Expected: **no** "Ask GodsEye" button, also not for a moment; "Tasks" with the row CEO-105; **less than 2 s** (retest 26: 3.949 s). Press Escape. Type the same words again. Expected: the same result, less than 1 s. Record both times.

**D1. Still works.** Type `blocked tasks`. Expected: "Tasks", `Blocked ×`, row CEO-105 only. No "To-dos" control.

### H. Home search (account A, TEST CEO)

**H1. New task, no person.** Type `add task: update the pilot customer list`. Expected: one button **"New task"**, **less than 1 s**, no change after it shows. Click it. Expected: kind **Task**, title **"Update the pilot customer list"**, Assign to **TEST CEO (you)**. Record every field. Close the window **without** creating.

**H2. New task for a person.** Type `add task: check the reset email for TEST Developer`. Expected: one button **"New task"** (up to about 2 s is correct here). Click it. Expected: Assign to **TEST Developer**, Team **TEST Engineering** (filled in, because TEST Developer is in one team). Record every field. Close **without** creating.

**H3. New error.** Type `report a bug: checkout freezes on iPhone`. Expected: one button **"New error"**, **less than 1 s**. Click it. Expected: kind **Error**, title **"Checkout freezes on iPhone"**. Close **without** creating.

**H4. Docs.** Type `docs about pricing`. Expected: "Docs" with "Nothing found" (or doc rows, if a doc matches). **Less than 2 s.**

**H5. New to-do.** Type `new to-do call the bank`. Expected: one button **"New to-do"**, less than 1 s. Click it. Expected: the **To-do** page opens with **"Call the bank"** in the add box. **Do not add it.** Clear the add box and go back to Home.

**H6. Open To-do.** Type `my to-dos`. Expected: one button **"Open To-do"**. Press Enter. Expected: the To-do page opens. Go back to Home.

### T. The "New task" window (account A, TEST CEO)

Open the window each time with **"New task"** at the top right of the page.

**T1. Required fields.** Expected first: the kinds are **Task** and **Error** only (no "Todo"); Assign to **TEST CEO (you)**; Team shows "Choose a team"; Project shows "Choose a project"; Due is empty. Type the title `RT27 Check the demo script`. Click **"Create task"**. Expected: **nothing is created**; the labels **Due**, **Team** and **Project** turn red; the line at the bottom says **"Fill in Due, Team and Project."** Record the line.

**T2. Owner in one team.** In the same window, open **Assign to**. Expected: a list of all four people (no team is chosen yet) and **no "No one"**. Choose **TEST Admin**. Expected: Team changes to **TEST Sales** by itself. Open **Team**: only **TEST Sales**. Open **Project**: only **RT23 Pilot demo**.

**T3. Owner from another team.** Open **Assign to**. Expected: TEST Sales people first (TEST CEO, TEST Admin), then a heading **"In other teams"** with TEST Lead and TEST Developer. Choose **TEST Developer**. Expected: Team changes to **TEST Engineering**; Project is empty again. Open **Project**: only **Mobile App Launch** and **RT23 Android beta**.

**T4. Owner in two teams.** Choose Assign to **TEST CEO**. Expected: Team stays **TEST Engineering** (TEST CEO is in it). Open **Team**: **TEST Engineering** and **TEST Sales**. Choose **TEST Sales**. Expected: Assign to stays **TEST CEO**; Project list: **RT23 Pilot demo** only.

**T5. A project decides the team.** Choose Team **TEST Engineering**, then Project **Mobile App Launch**. Open **Assign to**. Expected: **TEST Lead** and **TEST Developer** first, then **"Not on this project yet"** with the others. Choose **TEST Lead**. Expected: Team stays **TEST Engineering**. Close the window **without** creating.

**T6. Create one task (approved in S0).** Open "New task" again. Title `RT27 Check the demo script`. Assign to **TEST Lead** (expected: Team becomes **TEST Engineering**). Project **Mobile App Launch**. Due **31 Dec 2026**. Click "Create task". Expected: the window closes and the task is created (record its key). Open it from the Tasks page: owner TEST Lead, team TEST Engineering, project Mobile App Launch, due 31 Dec.

**T7. Tasks page filter.** On the Tasks page, open **Filter**. Expected: the kinds are "Every kind", "Tasks", "Errors" — **no "Todos"**. Close the menu.

### O. To-do (account D, TEST Developer)

**O1. The page.** Expected in the side menu: **"To-do"** right after "My report". Click it. Expected: the title **"To-do"**, the line **"Only you can see this list."**, an add box "Add a to-do", a date field, a task field "No task", and **"Nothing to do yet."** Open the task field. Expected: **No task**, CEO-105, CEO-106, CEO-107 only (TEST Developer's own open tasks; **not** CEO-101).

**O2. Add a to-do for a task.** Type `RT27 Ask TEST Lead for staging inbox access`, set the date to **tomorrow**, choose task **CEO-105**, press Enter. Expected: the row shows with its date and, under it, **"CEO-105 Verify password reset email on staging"**.

**O3. Add a to-do on its own.** Type `RT27 Renew my laptop warranty` (no date, no task), press Enter. Expected: a second row, no task under it. Open the task field again. Expected: it went back to "No task".

**O4. Tick, edit, date.** Click the round mark before "RT27 Renew my laptop warranty". Expected: it leaves the list, and **"Show 1 done"** appears. Click "Show 1 done": the row shows ticked and struck through. Click its mark again: it comes back to the list. Click the title "RT27 Renew my laptop warranty", change it to `RT27 Renew the laptop warranty`, press Enter. Expected: the new title stays after a reload (⌘⇧R). Give it a date **yesterday**. Expected: the date shows in **red** (late).

**O5. Your to-dos inside the task.** Click **"CEO-105 Verify password reset email on staging"** under the first to-do. Expected: the task opens; it has a section **"Your to-dos"** with **"Only you can see these."** and the row "RT27 Ask TEST Lead for staging inbox access". In that section, add `RT27 Check the spam folder`. Expected: it shows there. Close the task. Expected: on the To-do page, "RT27 Check the spam folder" is also there, with CEO-105 under it.

**O6. Not on others' tasks.** Open task **CEO-101** (TEST Lead's). Expected: **no "Your to-dos" section**. Close it.

**O7. Search does not show to-dos.** On Home, type `RT27 Renew`. Expected: no to-do appears (for example "Nothing found"). Record what shows.

### P. Privacy (accounts A and C)

**P1. TEST CEO (account A).** Open **To-do**. Expected: **"Nothing to do yet."** — none of TEST Developer's RT27 to-dos. Open task **CEO-105**. Expected: **no "Your to-dos" section** (the task is not TEST CEO's). Press ⌘K and type `RT27 Ask`. Expected: no to-do. Record what shows.

**P2. TEST Lead (account C).** Open task **CEO-105**. Expected: no "Your to-dos" section and none of TEST Developer's to-dos anywhere. Open the task **RT27 Check the demo script** (from T6, assigned to TEST Lead). Expected: a **"Your to-dos"** section that is **empty** ("No steps yet."). Do not add anything.

### Z. Clean up (account D, approved in S0)

**Z1.** On TEST Developer's To-do page, click **Delete** on each of the three RT27 to-dos. Expected: each row goes away at once and stays away after a reload. The page shows "Nothing to do yet."

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 6 lines or fewer: the test date and weekday; the seconds of F1 (both tries), H1, H2, H3 and H4; whether the required fields and owner/team logic worked (N1, N2); whether To-do worked (N4); whether anyone other than TEST Developer could see the to-dos (P1, P2); and the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.** For every H, F and D step: all text under the Home search box. For H1, H2, H3 and T1 to T6: every field of the window and every dropdown list (top to bottom, with headings). For O1 to O7 and P1, P2: the To-do page or "Your to-dos" section, top to bottom.
4. **Changes after first show.** Each search where the result changed in the 3 seconds after it first showed: what showed first, what showed after, and the times.
5. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
6. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
7. **Full step record.** One row for each step of S0 to Z1:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
