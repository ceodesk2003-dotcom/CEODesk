# CEODesk: fifty-second retest, task panel over search and notices to the task owner (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the demo company **Drishti Labs**, after these changes:

1. **The task panel over the search page is on the right.** In run 51, task CEO-130 opened from the search page as a short box in the middle of the screen. Now it opens as a full-height side panel on the right, like the report panel.
2. **A task panel opens at the top.** Before, the panel scrolled down to the last comment when it opened, so the task title was hidden. Now the title shows first. (A new comment, written while the panel is open, still scrolls into view.)
3. **No "New task" button on the search page.** In run 51, the page's white "New task" button showed on the search page and inside the report panel. Now it is not on the search page, and panels cover it. It comes back when the search ends.
4. **The task owner gets a notice when someone else changes their task.** New notices: any status change, review turned on or off, description changed, due date moved, task given to someone else, team or project moved. Nobody gets a notice for their own change.

**This retest makes small changes in the demo company** (step N1 only): the CEO turns review on and off on one task and changes its status, then puts it back. The demo company is rebuilt every night, so these changes go away. The user must approve this at S0. You always choose **"Leave without rating"**.

You do **not** need a Google account. The demo signs you in.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Window | Use |
|---|---|
| W1 | **One** private Chrome window for all steps |

**Use only one private window at a time.** All private windows of Chrome share one sign-in.

Do **not** use a window where you are signed in to TEST Company or another real workspace.

| Fact | Value |
|---|---|
| Demo page | `[APP]/demo`. `[APP]` is the app address. The user gives it at S0. |
| Demo password | The user gives it at S0. **Do not write it in the report.** |
| Visitor names to type | `Meera` (CEO), `Kiran` (team lead), `Asha` (member) |
| Task for N1 | **CEO-121 "Label 3,000 rainy night plates"**, owner Rohan Das (the member), status **In Progress**, review off |

The demo company is rebuilt every night. If a fact changed before your test, write the new fact in the report and use it for the expected result.

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user's answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4). Do not do the steps before the answer.

**Approved at S0 (if the user says yes):** entering the demo (as CEO, team lead and member), typing a first name in the welcome, typing searches, opening reports and tasks and closing them, and leaving **without rating**. In step **N1 only**: on task **CEO-121**, turning **Needs review** on and then off, and changing its status to **Pending** and then back to **In Progress**. Opening the member's Notifications page and clicking a notice.

**Not approved: always ask** (with the steps above):
- any other change: no "Approve", "Send back", "New date" or "Done"; no other status or field change; no to-do ticks; no report written or saved; no tasks, comments or messages; **no rating sent**;
- any change to a task other than CEO-121;
- "Mark all read" on the Notifications page;
- any GodsEye question. **Never click an "Ask GodsEye" row or button**;
- any change in **TEST Company** or any other real workspace;
- any delete, or deleting a workspace (never do this);
- signing in to Google or Google Drive.

If a form opens, do not type in it. Close it with **Cancel** or **Escape**. On a team's Reports tab, **do not type** in "Your update for today".

---

## 2. What changed

| Item | What is new | Steps |
|---|---|---|
| F1 | **Task panel over search, on the right.** A task opened from the search page is a full-height panel on the right. The search page stays behind it. | A1 |
| F2 | **Task panel opens at the top.** The task title is in view when the panel opens, also for a task with comments (CEO-130 has one). | A1, T1 |
| F3 | **No "New task" on the search page.** The white "New task" button (top right) is not on the search page and not inside a panel. It comes back when the search ends. | A1, A2, H1 |
| F4 | **Report panel, not covered.** The report panel shows no "New task" button inside it. | A2, H1 |
| F5 | **Notices to the owner.** When the CEO changes Rohan Das's task, Rohan gets a notice for each change. | N1, N2 |
| F6 | **Notice opens the task.** Clicking the notice opens that task's panel. | N2 |

---

## 3. Rules and time

1. Before the first step, close all old tabs of the app and all other private windows.
2. Use a window that is **1440 × 860**. Record the real size.
3. Database and data rules:
   - Do not type into the database. No database queries are needed.
   - Do not read the table `google_drive_connections`.
   - Do not copy invitation tokens.
   - Never delete a workspace. If a step seems to need it, stop and ask the user.
   - Do not write the demo password in the report.
4. Record these times for each step:
   - `start`: the UTC time of the key press, click or tap;
   - `visible`: the UTC time when the result shows;
   - `seconds` = `visible − start`.
   - Classes: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s.
5. On Windows and Linux, use Ctrl instead of ⌘.
6. Record D, the date and weekday of the test day (in India time).
7. **Write what is on the screen word for word**: section names, row titles, every line at the top of each panel, and every notice.
8. **Wait before you read.** After you type, look again after 3 s before you record results or write "not shown".
9. **Use real clicks** where you can (a mouse click on the row). If your tool can only activate elements another way, write which way you used, for each step.
10. **Where a panel is.** For each panel, write where it is on the screen (right side, full height / middle / other), and the first line you can read at its top.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the fifty-second retest (the demo company, Drishti Labs, task panels over search and notices to the task owner):
> Please give me (a) the app address for the demo page and (b) the demo password. I will not write the password in the report.
> I will enter the demo as the CEO, the team lead and the member in one private window, type searches, and open and close tasks and reports. In one step only (N1), as the CEO, I will change task CEO-121: turn "Needs review" on and then off, and change its status to Pending and then back to In Progress. The demo is rebuilt every night, so these changes go away. Then, as the member, I will open Notifications and click one notice. I will make no other change: no Approve, Send back, New date, Done, to-do tick, comment, report or rating, and no "Mark all read". I will always choose "Leave without rating". I will change nothing in TEST Company or any other workspace. I will not click any "Ask GodsEye" row or button, delete anything or sign in to Google. Do you approve?

Wait for the answer.

### D. Enter as the CEO

**D1.** Open `[APP]/demo`. Select **CEO**. Type the password. Click **"Open the demo"**. Type `Meera`, press Enter, press Space, press Enter.

Expected: Home with "Hi Meera,". Click **Tasks** in the side menu. Write whether the white **"New task"** button shows at the top right of the Tasks page (expected: yes).

### A. Panels over the search page (CEO)

**A1. Task over search.** Click the search bar. Type `blocked tasks`. Wait 3 s.

Expected: **Tasks** with "Blocked ×" and three tasks (ERR-112, CEO-130, CEO-118). **No "New task" button** at the top right of the search page.

Click **CEO-130 "Get more GPU hours from the cloud provider"**. Expected:
- a **full-height panel on the right** side of the screen; the search page with `blocked tasks` stays behind it, on the left;
- at the top of the panel: "CEO-130", "Task", "Close", then the task title **"Get more GPU hours from the cloud provider"**, then Status "Blocked";
- the comment from Imran Shaikh is lower in the panel; you must scroll down to it.

Write the panel's position and every line you can read at its top, before you scroll.

Click **Close**. Expected: the panel closes; the search page with `blocked tasks` stays. Press **Escape**. Expected: the search ends; the Tasks page comes back, **with** the "New task" button again.

**A2. Report over search.** Click the bar. Type `Vikram plans`. Wait 3 s. Expected: no "New task" button on the search page. Click Vikram Singh's report row.

Expected: the report panel on the right, titled **"Vikram Singh’s report"**, with Date, Status, Team, Done, Next and **"Show in Reports"**. **No "New task" button** shows anywhere inside the panel or over it.

Press Escape twice: the panel closes, then the search ends.

### T. Task panel from the Tasks page

**T1.** On the Tasks page, find **CEO-130** in the list (scroll or use the list's own filter if needed; do not use the search bar). Click it.

Expected: the task panel on the right; the task title **"Get more GPU hours from the cloud provider"** is in view at the top, without scrolling. Write the first lines at the top of the panel. Close it.

### N. Notices to the task owner (the only changes in this retest)

**N1. The CEO changes Rohan's task.** Click the bar. Type `CEO-121`. Wait 3 s. Click **CEO-121 "Label 3,000 rainy night plates"**. Expected: its panel, with Status **In Progress**, Review **Needs review** not ticked, Assigned to **Rohan Das**.

Do these four changes, in this order. Wait 2 s after each one, and write what the panel shows after it:

| ID | Change | Expected in the panel |
|---|---|---|
| N1a | Tick **Needs review** | Ticked |
| N1b | Untick **Needs review** | Not ticked |
| N1c | Change **Status** to **Pending** | Status "Pending" |
| N1d | Change **Status** back to **In Progress** | Status "In Progress" |

If a window or a question opens (for example, a reason), do not type in it. Press **Cancel** or **Escape**, and write what it said.

Close the panel. Press Escape to end the search. Click **"Leave demo"** → **"Leave without rating"**.

**N2. The member sees the notices.** Select **Member**. Password. **"Open the demo"**. Type `Asha`, Enter, Space, Enter.

Click **Notifications** in the side menu. Expected: new notices at the top, about CEO-121, one for each change in N1. The person's name is the demo CEO's. Expected wording (the name may differ):
- "Arjun Rao turned on review for CEO-121"
- "Arjun Rao turned off review for CEO-121"
- "Arjun Rao marked CEO-121 as Pending"
- "Arjun Rao marked CEO-121 as In Progress"

Each one has the task title "Label 3,000 rainy night plates" under it. Write every notice on the page, word for word, in the order shown, and the number next to **Notifications** in the side menu.

Click the notice **"… marked CEO-121 as In Progress"**. Expected: CEO-121's task panel opens, on the right, title in view. Write the first lines. Close it. Do **not** click "Mark all read".

Click **"Leave demo"** → **"Leave without rating"**.

### H. Team lead: Home report panel

**H1.** Select **Team lead**. Password. **"Open the demo"**. Type `Kiran`, Enter, Space, Enter.

Expected: Home with "Hi Kiran,". In **Needs you**, click the row **"Need about 800 more Hindi plate examples."** (Rohan Das, At risk, Report). Expected: **"Rohan Das’s report"** on the right, and **no "New task" button** inside the panel or over it. Press Escape: the panel closes and Home stays.

Click **Notifications**. Expected: **no** notice about the changes to CEO-121 from N1 (Kiran is not the task's owner). Write the notices at the top, word for word.

Click **"Leave demo"** → **"Leave without rating"**.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 4 lines or fewer:
   - D and its weekday;
   - whether the task panel opened on the right with its title in view, from search and from the Tasks page (A1, T1);
   - whether "New task" was gone from the search page and from the panels (A1, A2, H1), and whether the member got one notice for each change (N2);
   - the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.**
   - A1, T1, N2: the panel position and the first lines at the top of each task panel.
   - A2, H1: whether a "New task" button showed on the search page or in the panel.
   - N1: what the panel showed after each of N1a to N1d, and any window that opened.
   - N2, H1: every notice on the Notifications page, word for word, in order, and the number in the side menu.
   - Every new notice or error message, word for word.
   - For each step: how you clicked (real mouse click, keyboard, or another way).
4. **User actions.** Each time you asked the user (section 1): step, the message (without the password), the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to H1 (N1a to N1d as separate rows):

   | ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|---|

7. **What changed.** In the demo company: CEO-121 review on then off, status Pending then In Progress (back to the start); four notices for the member; nothing else (no rating sent, no report written, no notices marked read by "Mark all read"). In TEST Company: nothing.

Do not include tokens or passwords.
