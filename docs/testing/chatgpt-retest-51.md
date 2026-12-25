# CEODesk: fifty-first retest, reports open over the search page (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the demo company **Drishti Labs**, after one fix from run 50:

1. **A report opens in a side panel over the search page.** In run 50, a report opened from the search page closed the search and opened the whole team page. Now the report opens in a side panel, like a task. The panel shows the date, status, team, **Done**, **Next** and **Blockers**, and a button **"Show in Reports"**.
2. **Escape, step by step.** The first Escape closes the panel; the search page stays with the same words. The second Escape ends the search.
3. **"Show in Reports"** in the panel goes to the report on its team's page (this ends the search).
4. **Home uses the same panel.** A report row on Home opens the same panel.

The run also measures one slow search from run 50 (member, `Priya plans`).

This retest **changes nothing**. You do **not** click "Approve", "Send back", "New date", "Done" or a to-do tick. You always choose **"Leave without rating"**. The user must still approve the scope at S0.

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

**Approved at S0 (if the user says yes):** entering the demo (as CEO, team lead and member), typing a first name in the welcome, typing searches, opening reports and tasks and closing them, clicking "Show in Reports", and leaving **without rating**.

**Not approved: always ask** (with the steps above):
- any change: no "Approve", "Send back", "New date" or "Done"; no to-do ticks; no report written or saved; no tasks, comments or messages; **no rating sent**;
- any GodsEye question. **Never click an "Ask GodsEye" row or button**;
- any change in **TEST Company** or any other real workspace;
- any delete, or deleting a workspace (never do this);
- signing in to Google or Google Drive.

If a form opens, do not type in it. Close it with **Cancel** or **Escape**. On a team's Reports tab, **do not type** in "Your update for today".

---

## 2. What changed

| Item | What is new | Steps |
|---|---|---|
| F1 | **Report panel over search (from a Reports list).** A row in a **Reports** list on the search page opens a side panel. The search page stays behind it. | A1 |
| F2 | **Report panel over search (from a word search).** A row like "Meera Pillai's report" (from a search for words) opens the same panel. | A2 |
| F3 | **Escape order.** First Escape: the panel closes, the search page stays. Second Escape: the search ends and the page you were on comes back. | A1, A2 |
| F4 | **The panel's Close button** works the same as the first Escape. | A3 |
| F5 | **"Show in Reports"** goes to the team's Reports tab with that report; the search ends. | A4 |
| F6 | **Tasks still open over search**, as before. | A5 |
| F7 | **Home's report panel** is the same panel. | H1 |
| F8 | **Keyboard into a report.** ↓ from the bar, then Tab to a report row and Enter, opens the panel. | K1 |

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
7. **Write what is on the screen word for word**: section names, filter controls, row titles, and every line of each panel.
8. **Wait before you read.** After you type, look again after 3 s before you record results or write "not shown".
9. **Use real clicks** where you can (a mouse click on the row). If your tool can only activate elements another way, write which way you used, for each step.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the fifty-first retest (the demo company, Drishti Labs, reports open over the search page):
> Please give me (a) the app address for the demo page and (b) the demo password. I will not write the password in the report.
> I will enter the demo as the CEO, the team lead and the member in one private window, type searches, open reports and tasks and close them, and click "Show in Reports". I will not type in any form or report, and I will not click Approve, Send back, New date, Done or a to-do tick. I will always choose "Leave without rating". I will change nothing in the demo, in TEST Company or in any other workspace. I will not click any "Ask GodsEye" row or button, delete anything or sign in to Google. Do you approve?

Wait for the answer.

### D. Enter as the CEO

**D1.** Open `[APP]/demo`. Select **CEO**. Type the password. Click **"Open the demo"**. Type `Meera`, press Enter, press Space, press Enter.

Expected: Home with "Hi Meera,". Click **Tasks** in the side menu (you start the searches from the Tasks page).

### A. Reports over the search page (CEO, desktop)

**A1. From a Reports list.** Click the search bar. Type `Vikram plans`. Wait 3 s. Expected: **Reports** with "Vikram Singh ×" and his report "Fixed the dashboard search for plates typed with spaces. The route map is half done.".

Click that report row (do not press Enter in the bar first). Expected:
- a side panel opens **over** the search page; the search page and the bar with `Vikram plans` stay behind it;
- the panel title: **"Vikram Singh’s report"**;
- Date, Status ("On track"), Team ("Platform");
- **Done**: "Fixed the dashboard search for plates typed with spaces. The route map is half done.";
- **Next**: "Finish the route on the map.";
- a button **"Show in Reports"**;
- the page does not freeze: the panel scrolls and the buttons react.

Write every line of the panel.

Press **Escape** once. Expected: the panel closes; the search page with `Vikram plans` is still there.
Press **Escape** again. Expected: the search ends; the **Tasks** page comes back.

**A2. From a word search.** Click the bar. Type `call Meera about the agreement`. Wait 3 s. Click the row **"Meera Pillai’s report"** (the one from 21 Dec or 22 Dec). Expected: the same kind of panel, titled **"Meera Pillai’s report"**, with Done, Next and (for the 22 Dec report) Blockers "Waiting for their draft.". Write every line.

Press Escape once (panel closes, search stays), then again (search ends).

**A3. The Close button.** Click the bar. Type `Priya reports`. Wait 3 s. Click the first report. Expected: "Priya Nair’s report". Click the panel's **Close** button (top). Expected: the panel closes; the search page stays. Press Escape: the search ends.

**A4. "Show in Reports".** Click the bar. Type `Vikram plans`. Click his report. In the panel, click **"Show in Reports"**.

Expected: the search ends; the **Platform** team page opens with its **Reports** tab, at Vikram Singh's report. **Do not type** in "Your update for today". Write the page title, the tab and where the page is scrolled to.

Go back to **Tasks** with the side menu.

**A5. A task still opens over search.** Click the bar. Type `blocked tasks`. Click **CEO-130 "Get more GPU hours from the cloud provider"**. Expected: the task's side panel over the search page. Close it. Expected: the search page is still there. Press Escape: the search ends.

### K. Keyboard

**K1.** Click the bar. Type `Vikram plans`. Wait 3 s. Press **↓** (the keyboard moves to the first thing on the search page). Press **Tab** until Vikram's report row has the focus outline. Press **Enter**.

Expected: the report panel opens. Write what had the focus outline after Enter (inside the panel). Press Escape twice: panel closes, then the search ends.

### H. Home

**H1.** Click **Home**. Scroll to **Needs you**. There is no report row for the CEO there, so this step uses the team lead: click **"Leave demo"** → **"Leave without rating"**. Select **Team lead**. Password. **"Open the demo"**. Type `Kiran`, Enter, Space, Enter.

On Home, in **Needs you**, click the row **"Need about 800 more Hindi plate examples."** (Rohan Das, At risk, Report). Expected: the same side panel, titled **"Rohan Das’s report"**, with Done, Next, Blockers ("Need about 800 more Hindi plate examples.") and **"Show in Reports"**. Write every line. Press Escape: the panel closes and Home stays.

Then type `Rohan reports` in the bar, wait 3 s, click his first report. Expected: the same panel over the search page. Escape twice.

Click **"Leave demo"** → **"Leave without rating"**.

### M. Member, timing

**M1.** Select **Member**. Password. **"Open the demo"**. Type `Asha`, Enter, Space, Enter.

Do these two searches. For each: click the bar, type the words, and record the time from the **last letter typed** to the moment the result is complete (no grey loading rows). Look every second for up to 15 s. Then press Escape.

| ID | Words | Expected result |
|---|---|---|
| M1a | `Priya plans` | No report by Priya Nair ("No reports" or nothing about her). |
| M1b | `my plans` | The member's own reports (Rohan Das's). Click the first one: the report panel opens over the search page. Escape twice. |

Do M1a **twice** (Escape, then type it again), and record both times. If the first is slow and the second fast, write that.

Click **"Leave demo"** → **"Leave without rating"**.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 4 lines or fewer:
   - D and its weekday;
   - whether reports opened in a panel over the search page from a Reports list and from a word search (A1, A2, H1), and whether the page froze at any time;
   - whether Escape closed the panel first and then ended the search, and whether "Show in Reports" went to the team page (A1 to A4);
   - the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.**
   - A1, A2, A3, H1: every line of each report panel.
   - A4: the page title, tab and scroll position.
   - K1: what had the focus outline in the panel.
   - M1: the results and both times for M1a.
   - Every new notice, word for word.
   - For each step: how you clicked (real mouse click, keyboard, or another way).
4. **User actions.** Each time you asked the user (section 1): step, the message (without the password), the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to M1:

   | ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|---|

7. **What changed.** In the demo company: nothing (no rating sent, no report written). In TEST Company: nothing.

Do not include tokens or passwords.
