# CEODesk: twenty-fourth retest, the Home search shows widgets (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the search box on Home. You type plain words. Home must show only the app's own widgets (lists and buttons), never a sentence written for you. All steps give a result in seconds.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company | Has "Ask GodsEye" |
|---|---|---|---|
| A | TEST CEO | Master admin, in TEST Engineering and TEST Sales | Yes |
| B | TEST Admin | Admin, in TEST Sales | Yes |
| C | TEST Lead | **Team lead** of TEST Engineering | Yes |
| D | TEST Developer | Member of TEST Engineering | **No** |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Facts for the expected results (do not change them):

| Task | Title | Status | Owner | Team | Project | Due |
|---|---|---|---|---|---|---|
| CEO-101 | Prepare launch readiness checklist | To do | TEST Lead | TEST Engineering | Mobile App Launch | 21 Dec |
| CEO-102 | Identify two pilot customers for the demo | Done | TEST Admin | TEST Sales | — | 22 Dec |
| CEO-103 | Draft a five-minute mobile demo script for pilot customers | **Blocked** | TEST Admin | TEST Sales | — | 23 Dec |
| CEO-104 | Test sign-in with a valid account on Android | Done | TEST Developer | TEST Engineering | Mobile App Launch | 21 Dec |
| CEO-105 | Verify password reset email on staging | **Blocked** | TEST Developer | TEST Engineering | Mobile App Launch | 22 Dec |
| CEO-106 | RT20 Check sign-in on iPhone | To do | TEST Developer | TEST Engineering | Mobile App Launch | 24 Dec |
| CEO-107 | RT20 Check sign-out on Android | To do | TEST Developer | TEST Engineering | Mobile App Launch | 23 Dec |

TEST CEO owns **no** task. No task is unassigned.

| Project | Team | Lead |
|---|---|---|
| Mobile App Launch | TEST Engineering | TEST Lead |
| RT23 Pilot demo | TEST Sales | TEST CEO |
| RT23 Android beta | TEST Engineering | TEST Lead |

End-of-day reports of **19 December**: TEST Lead (On track), TEST Admin (**Blocked**, blocker about CEO-103), TEST Developer (**Blocked**, blocker "Need staging inbox access from TEST Lead").

If a fact changed before your test (for example, someone finished a task), write the new fact in the report and use it for the expected result.

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, a sign-in, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user's answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4). Do not do the steps before the answer.

**Not approved: always ask** (with the steps above): any change that is not in S0, creating a task, team or project, any delete (also chat history), deleting a workspace (never do this), any change to settings or roles, signing in to Google Drive.

---

## 2. What changed

| Item | Now | Steps |
|---|---|---|
| W1 | **Widgets only.** Home reads the words and shows up to **three** of the app's widgets: Tasks, Reports, People, Projects, Teams, search results, or a button. Each widget has only its fixed name ("Tasks", "Reports"). **No sentence, no summary, no count line, no text next to a button.** | All H steps |
| W2 | **Controls instead of words.** The settings Home chose show as small controls under the widget name, for example `Blocked ×` or `TEST Engineering ×`. Click the word: a menu opens to change it. Click **×**: the setting goes away. The days of a Reports widget (for example `Last 7 days`) can be changed but have **no ×**. | H2, H6, H9 |
| W3 | **Your own name is not shown.** "my tasks" shows your tasks with **no** control that says your own name. Another person's name does show as a control. | H3, C1 |
| W4 | **Empty widgets stay.** If nothing matches, the widget shows with a short line, such as "No tasks", "No reports", "No projects", "Nothing found". | H3, H10 |
| W5 | **Actions are one button.** "add task: …" shows only the button "New task" (or "New error", "New to-do", "New team", "New project", "Write report", "Invite someone"). Click it or press Enter: the usual window opens, with the title already typed from your words. | H11 to H13 |
| W6 | **Places.** A place name ("notifications") shows one button "Open Notifications". Under a list, there is **no** "Open …" button. | H1, H14 |
| W7 | **Questions.** For people with Ask GodsEye, a question shows the button "Ask GodsEye". Press Enter: the GodsEye page opens and sends the question **once**. People without GodsEye see records instead, and no GodsEye button. | H15, D2 |
| W8 | **The task list on Home shows only rows.** No "Filter", "List", "Board", "Mine", "Everyone" bar inside the Tasks widget. | H1 |
| W9 | **Same access as the rest of the app.** Home never shows a task, report, person or button that the account cannot see or use on its own pages. | C2, D1 to D5 |
| W10 | **AI reads the words.** The search understands plain words and small typing errors (for example "blokced taks"). | H17 |

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use one browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860**.
4. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each search step, record `start` (UTC time when you finish typing), `visible` (UTC time when the widgets stop changing) and `seconds` = `visible − start`. Classes: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s. If the widgets change after they first show (for example a list first, then a different list), record **both** and the time of the change.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. Record the date and weekday of the test day (in India time).
8. To start each search: click the Home search box, select all text (⌘A), type the words given in the step **exactly**. Do not press Enter unless the step says so.
9. **For every H, C and D step, write all text you see under the search box, from top to bottom**, word for word. Mark any sentence that is not a widget name, a control, a row, an empty line ("No tasks") or a button. Each such sentence is a Fail of W1.
10. Quote screen text exactly as written.
11. To leave a search, press **Escape** in the box. Expected: the box clears and the usual Home comes back.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the twenty-fourth retest in TEST Company: (1) I type searches on Home as TEST CEO, TEST Lead and TEST Developer; (2) I open the "New task", "New error" and "New team" windows from Home and close them without creating anything; (3) as TEST CEO I let Home send one question to GodsEye ("why is CEO-105 blocked?"), which adds one chat to TEST CEO's GodsEye history. I do not create, change or delete anything else, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### H. Home search (account A, TEST CEO)

**H1. A simple list.** Type `blocked tasks`. Expected:
- One widget, **"Tasks"**, with one control `Blocked ×`.
- Rows: **CEO-103** and **CEO-105** only.
- **No** "Filter", "List", "Board", "Mine" or "Everyone" in the widget (W8).
- **No** "Open Tasks" button (W6). No sentence (W1).

Click the row CEO-105. Expected: the task opens. Close it.

**H2. Change and remove a control.** Click the word **Blocked**. Expected: a menu with Open, Backlog, To do, In progress, Blocked, In review, Done, Canceled; Blocked has a check mark. Pick **To do**. Expected: the control says `To do ×`; rows CEO-101, CEO-106, CEO-107. Click **×**. Expected: the control goes away; the rows are all open tasks (CEO-101, CEO-103, CEO-105, CEO-106, CEO-107) and a link to show the 2 finished tasks.

**H3. My tasks, empty.** Type `my tasks`. Expected: "Tasks", **no control** (no "TEST CEO ×"), and the line **"No tasks"** (TEST CEO owns no task).

**H4. A person.** Type `TEST Developer`. Expected, in this order:
- "Tasks" with controls `Open ×` and `TEST Developer ×`; rows CEO-105, CEO-106, CEO-107.
- "Reports" with controls `Last 7 days` (no ×) and `TEST Developer ×`; the 19 December report of TEST Developer, marked Blocked, with the blocker.
- Nothing else.

**H5. A team.** Type `TEST Engineering`. Expected: up to three widgets: "Tasks" (open tasks of TEST Engineering: CEO-101, CEO-105, CEO-106, CEO-107), "People" (TEST CEO, TEST Lead, TEST Developer), "Reports" (Last 7 days). Record the widgets and rows.

**H6. Reports and their days.** Type `blocked reports in the last 7 days`. Expected: "Reports" with `Last 7 days` (no ×) and `Blocked ×`; the reports of TEST Admin and TEST Developer of 19 December. Click **Last 7 days**: a menu with Today, Yesterday, This week, Last week, Last 7 days, This month, Last month, Last 30 days. Pick **Last 30 days**. Expected: the same two reports. Click one report. Expected: it opens in a side panel. Close it.

**H7. A project.** Type `Mobile App Launch`. Expected: "Tasks" (CEO-101, CEO-104 shown as finished or behind the finished link, CEO-105, CEO-106, CEO-107), "People", "Reports". Record what shows.

**H8. Who leads.** Type `who leads engineering`. Expected: "People" with controls for TEST Engineering and for leads; row **TEST Lead**. Press **Enter**. Expected: the page of TEST Lead opens (Enter opens a list's only row). Go back to Home.

**H9. Change a person.** Type `tasks of TEST Admin`. Expected: "Tasks" with `TEST Admin ×`; rows CEO-103 (and CEO-102 as finished). Click **TEST Admin**: the menu lists the people of the workspace. Pick **TEST Lead**. Expected: row CEO-101 only.

**H10. Projects.** Type `projects`. Expected: "Projects" with Mobile App Launch, RT23 Pilot demo, RT23 Android beta. Then type `finished projects`. Expected: "Projects", control `Finished ×`, line **"No projects"**.

**H11. New task.** Type `add task: update the pilot customer list`. Expected: only one button, **"New task"**. No other text (no quote of your words, no "or press Enter"). Click it. Expected: the new task window opens with the title **"Update the pilot customer list"**. Close the window **without** creating.

**H12. New error.** Type `report a bug: sign-in page freezes on iPhone`. Expected: one button **"New error"**. Press **Enter**. Expected: the window opens as an error, title **"Sign-in page freezes on iPhone"**. Close it **without** creating.

**H13. New team.** Type `new team`. Expected: one button **"New team"**. Click it: the "New team" window opens. Close it **without** creating.

**H14. A place.** Type `notifications`. Expected: one button **"Open Notifications"**. Press Enter. Expected: the Notifications page opens. Go back to Home.

**H15. A question.** Type `why is CEO-105 blocked?`. Expected: one button **"Ask GodsEye"**, no sentence. Press **Enter**. Expected: the GodsEye page opens, the question shows as sent, and an answer comes. Record the answer's first line. Go to Home, then open Ask GodsEye again from the side menu. Expected: the question is **not** sent a second time.

**H16. Docs.** Type `docs about pricing`. Expected: a search-results widget (for example "Docs"). If no doc matches: **"Nothing found"**. Record what shows.

**H17. Typing errors.** Type `blokced taks`. Expected: as in H1 ("Tasks", `Blocked ×`, CEO-103 and CEO-105). If it first shows something else and then changes, record both and the time.

**H18. Leave.** Press **Escape**. Expected: the box clears and the usual Home (the greeting and the briefing) comes back.

### C. Team lead (account C, TEST Lead)

**C1. My tasks.** Type `my tasks`. Expected: "Tasks", **no** "TEST Lead ×" control, row **CEO-101**.

**C2. Another team.** First open the **Tasks** page and choose **Everyone**; write the task keys you see. Then on Home type `TEST Sales`. Expected: Home shows **no task that was not on that Tasks page**. Record what shows.

### D. Member (account D, TEST Developer)

First open the **Tasks** page, choose **Everyone**, and write the task keys you see. Also note whether the side menu has "Ask GodsEye" (expected: no).

**D1. Blocked tasks.** Type `blocked tasks`. Expected: only blocked tasks that were on D's Tasks page. If CEO-103 was not on that page, it must **not** show here.

**D2. A question without GodsEye.** Type `why is CEO-105 blocked?`. Expected: **no** "Ask GodsEye" button. Home shows records instead (for example search results). Press Enter. Expected: the GodsEye page does **not** open.

**D3. Actions D may not do.** Type `new team`. Then type `new project`. Expected for both: **no** "New team" and **no** "New project" button. Record what shows instead.

**D4. Another person.** Type `TEST Admin`. Expected: no task that was not on D's Tasks page. Record what shows.

**D5. My tasks.** Type `my tasks`. Expected: "Tasks", no "TEST Developer ×" control; rows CEO-105, CEO-106, CEO-107 (and CEO-104 as finished).

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: the test date and weekday, whether Home showed any written sentence (W1), whether the controls work (W2), whether access is the same as the rest of the app (W9), the typical time to the final widgets, and the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.** For every H, C and D step: all text under the search box, top to bottom, word for word. Mark each sentence that breaks W1.
4. **Changes after first show.** Each step where the widgets changed after they first showed: what showed first, what showed after, and the times.
5. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
6. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
7. **Full step record.** One row for each step of S0 to D5:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
