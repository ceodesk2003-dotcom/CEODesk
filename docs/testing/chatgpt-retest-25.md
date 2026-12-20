# CEODesk: twenty-fifth retest, the Home search after the fixes (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the search box on Home. Only the steps that failed in retest 24, and a few steps that passed, to make sure they still pass. All steps give a result in seconds.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company | Has "Ask GodsEye" |
|---|---|---|---|
| A | TEST CEO | Master admin, in TEST Engineering and TEST Sales | Yes |
| C | TEST Lead | **Team lead** of TEST Engineering | Yes |
| D | TEST Developer | Member of TEST Engineering | **No** |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Facts for the expected results (do not change them):

| Task | Title | Status | Owner | Team | Project |
|---|---|---|---|---|---|
| CEO-101 | Prepare launch readiness checklist | To do | TEST Lead | TEST Engineering | Mobile App Launch |
| CEO-102 | Identify two pilot customers for the demo | Done | TEST Admin | TEST Sales | — |
| CEO-103 | Draft a five-minute mobile demo script for pilot customers | **Blocked** | TEST Admin | TEST Sales | — |
| CEO-104 | Test sign-in with a valid account on Android | Done | TEST Developer | TEST Engineering | Mobile App Launch |
| CEO-105 | Verify password reset email on staging | **Blocked** | TEST Developer | TEST Engineering | Mobile App Launch |
| CEO-106 | RT20 Check sign-in on iPhone | To do | TEST Developer | TEST Engineering | Mobile App Launch |
| CEO-107 | RT20 Check sign-out on Android | To do | TEST Developer | TEST Engineering | Mobile App Launch |

People: TEST Engineering = TEST CEO, TEST Lead (lead), TEST Developer. TEST Sales = TEST CEO, TEST Admin. Mobile App Launch = TEST Lead (lead), TEST Developer.

End-of-day reports of **19 December**: TEST Lead (On track), TEST Admin (**Blocked**), TEST Developer (**Blocked**, blocker "Need staging inbox access from TEST Lead").

In retest 24, TEST Lead and TEST Developer saw the same tasks on their Tasks page ("Everyone"): CEO-101, CEO-104 (finished), CEO-105, CEO-106, CEO-107. Not CEO-102 or CEO-103.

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

**Not approved: always ask** (with the steps above): any change that is not in S0, creating a task, team or project, sending a question to GodsEye, any delete (also chat history), deleting a workspace (never do this), any change to settings or roles, signing in to Google Drive.

---

## 2. What changed since retest 24

| Item | Before (retest 24) | Now | Steps |
|---|---|---|---|
| F1 | For a name ("TEST Developer", "TEST Engineering", "Mobile App Launch"), Home first showed Tasks, People and Reports, then **removed** People and Reports after about 1 second. | When Home is sure what the words mean, it shows the widgets **at once and they do not change**. | H4, H5, H7, C2, D4 |
| F2 | "new team" changed from "New team" to "Invite someone". | "new team" shows **"New team"** and it does not change. | H13 |
| F3 | "add task: …" showed "New to-do". "blokced taks" and "blocked tasks" (as TEST Developer) added a **"To-dos"** control and showed "No tasks". | The kind of task comes only from the words: "bug", "error", "crash" → error; "to-do" → to-do; anything else → all tasks. | H11, H17, D1 |
| F4 | "blocked reports …" showed `Blocked ×` **and** `With blockers ×`. | Only `Blocked ×`. | H6 |
| F5 | A question showed "Ask GodsEye" **and** a task list. | A question shows **only** the button "Ask GodsEye". | H15 |
| F6 | The brief said Enter on a person opens that person's page. | Correction: the app has no page for one person. **Enter on a person opens their team's People tab.** This is the expected result. | H8 |

The rules of retest 24 stay: Home shows only widgets with fixed names ("Tasks", "Reports", "People", "Projects", "Teams"), controls, rows, short empty lines ("No tasks") and buttons. **Any other sentence is a Fail.**

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use one browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860**.
4. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each search step, record `start` (UTC time when you finish typing), `visible` (UTC time when the widgets stop changing) and `seconds` = `visible − start`. Classes: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s.
6. **Watch each search for 3 seconds after it first shows.** If the widgets, controls or rows change in that time, record both states and the time of the change. For the steps marked **(no change)**, any change is a Fail.
7. On Windows and Linux, use Ctrl instead of ⌘.
8. Record the date and weekday of the test day (in India time).
9. To start each search: click the Home search box, select all text (⌘A), type the words given in the step **exactly**. Do not press Enter unless the step says so.
10. For every H, C and D step, write all text you see under the search box, from top to bottom, word for word. Mark any sentence that breaks the rule in section 2.
11. To leave a search, press **Escape** in the box.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the twenty-fifth retest in TEST Company: (1) I type searches on Home as TEST CEO, TEST Lead and TEST Developer; (2) I open the "New task" and "New team" windows from Home and close them without creating anything. I do not send a question to GodsEye, I do not create, change or delete anything, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### H. Home search (account A, TEST CEO)

**H1. Still works.** Type `blocked tasks`. Expected **(no change)**: "Tasks", one control `Blocked ×`, rows CEO-103 and CEO-105. No "To-dos" control.

**H3. Still works.** Type `my tasks`. Expected **(no change)**: "Tasks", no control, "No tasks".

**H4. A person.** Type `TEST Developer`. Expected **(no change)**, in this order:
- "Tasks" with `Open ×` and `TEST Developer ×` (no `TEST Engineering ×`); rows CEO-105, CEO-106, CEO-107.
- "Reports" with `Last 7 days` (no ×) and `TEST Developer ×`; the 19 December report of TEST Developer, Blocked, with its blocker.

**H5. A team.** Type `TEST Engineering`. Expected **(no change)**, in this order:
- "Tasks" with `Open ×` and `TEST Engineering ×`; rows CEO-101, CEO-105, CEO-106, CEO-107.
- "People" with `TEST Engineering ×`; TEST CEO, TEST Lead, TEST Developer.
- "Reports" with `Last 7 days` and `TEST Engineering ×`. Record the rows.

**H6. Reports.** Type `blocked reports in the last 7 days`. Expected: "Reports" with `Last 7 days` and `Blocked ×` **only** (no `With blockers ×`); the reports of TEST Admin and TEST Developer.

**H7. A project.** Type `Mobile App Launch`. Expected **(no change)**: "Tasks" (`Mobile App Launch ×` only; rows CEO-101, CEO-105, CEO-106, CEO-107, and "Show 1 finished" for CEO-104), "People" (TEST Lead, TEST Developer), "Reports" (`Last 7 days`, `Mobile App Launch ×`). Record the report rows (an empty line "No reports" is correct if no report names the project).

**H8. Who leads.** Type `who leads engineering`. Expected: "People" with controls for TEST Engineering and leads; row **TEST Lead**. Press **Enter**. Expected (corrected): the **TEST Engineering** team page opens on its **People** tab. Go back to Home.

**H11. New task.** Type `add task: update the pilot customer list`. Expected: one button **"New task"** (not "New to-do"), no other text. Click it. Expected: the new task window opens as a **task**, with the title **"Update the pilot customer list"**. Record the team and the project that the window shows. Close the window **without** creating.

**H13. New team.** Type `new team`. Expected **(no change)**: one button **"New team"**. Click it: the "New team" window opens. Close it **without** creating.

**H15. A question (do not send).** Type `why is CEO-105 blocked?`. Expected: **only** the button **"Ask GodsEye"**. No task list. **Do not press Enter and do not click the button.** Press Escape.

**H17. Typing errors.** Type `blokced taks`. Expected: "Tasks", `Blocked ×` (no "To-dos"), rows CEO-103 and CEO-105. Record the time until this shows.

**H19. Errors by kind.** Type `open bugs`. Expected: "Tasks" with `Open ×` and `Errors ×`, and the line "No tasks" (no task is an error). Record what shows.

### C. Team lead (account C, TEST Lead)

**C1. Still works.** Type `my tasks`. Expected: "Tasks", no "TEST Lead ×" control, row CEO-101.

**C2. Another team.** Type `TEST Sales`. Expected **(no change)**: "Tasks" (`Open ×`, `TEST Sales ×`, "No tasks", because TEST Lead cannot see CEO-103), "People" (`TEST Sales ×`; TEST CEO, TEST Admin), "Reports" (`Last 7 days`, `TEST Sales ×`). Record all rows. A task that is not on TEST Lead's Tasks page is a Fail.

### D. Member (account D, TEST Developer)

**D1. Blocked tasks.** Type `blocked tasks`. Expected **(no change)**: "Tasks", `Blocked ×` only, row **CEO-105**. No "To-dos" control. No CEO-103.

**D2. Still works.** Type `why is CEO-105 blocked?`. Expected: **no** "Ask GodsEye" button; records instead. Record what shows.

**D3. Still works.** Type `new team`. Expected: no "New team" button. Record what shows.

**D4. Another person.** Type `TEST Admin`. Expected **(no change)**: "Tasks" (`Open ×`, `TEST Admin ×`, "No tasks"), "Reports" (`Last 7 days`, `TEST Admin ×`). Record all rows. A task that is not on TEST Developer's Tasks page is a Fail.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: the test date and weekday, whether any widget changed after it first showed (F1), whether the task kind is right (F3), whether Home showed any sentence that is not allowed, the typical time to the final widgets, and the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.** For every H, C and D step: all text under the search box, top to bottom, word for word.
4. **Changes after first show.** Each step where the widgets changed in the 3 seconds after they first showed: what showed first, what showed after, and the times.
5. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
6. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
7. **Full step record.** One row for each step of S0 to D4:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
