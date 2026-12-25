# CEODesk: fiftieth retest, three search fixes (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the demo company **Drishti Labs**, after three fixes from run 49:

1. **A first name with only kind words finds that person.** `Vikram plans` now shows Vikram Singh's reports. A name counts as a person when the other words are only words like "plans", "tasks", "reports", "blocked", "yesterday". When other words are there (for example `call Meera about the agreement`), the words are searched as text. "Plan", "plans" and "planned" now mean daily reports (a plan is the "next" part of a report).
2. **The × in the search bar shows on a phone.** It shows when there are words in the bar, also while you type. A tap on it ends the search.
3. **Nothing from the page below shows through the search page.** In run 49, "Approve" and "Send back" from Home showed over the search results.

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
| Visitor names to type | `Meera` (CEO), `Asha` (member) |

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

**Approved at S0 (if the user says yes):** entering the demo (as CEO, then as member), typing a first name in the welcome, typing searches, tapping or clicking the × in the bar, clicking the "with their team leads" line, opening a task or a report and closing it, and leaving **without rating**.

**Not approved: always ask** (with the steps above):
- any change: no "Approve", "Send back", "New date" or "Done"; no to-do ticks; no saved tasks, comments or messages; **no rating sent**;
- any GodsEye question. **Never click an "Ask GodsEye" row or button**;
- any change in **TEST Company** or any other real workspace;
- any delete, or deleting a workspace (never do this);
- signing in to Google or Google Drive.

If a form opens, do not type in it. Close it with **Cancel** or **Escape**.

---

## 2. What changed

| Item | What is new | Steps |
|---|---|---|
| F1 | **Name with kind words.** `Vikram plans`, `Priya reports`, `Imran blocked tasks`: the list is filtered to that person (a control with their name, or "by" and their name). | A1 |
| F2 | **Name with a topic stays text.** `call Meera about the agreement` is searched as words. There is **no** person filter for Meera Pillai. | A2 |
| F3 | **Plans mean reports.** `plans yesterday` shows a **Reports** list. | A3 |
| F4 | **× while typing on a phone.** At 390 px the × shows in the bar at rest **and** while the field has the keyboard focus. A tap on it ends the search and brings the page back. | P1, P2 |
| F5 | **No show-through.** On the search page, no button or text from the page below shows (for example "Approve", "Send back", "New date", "Done"). | B1, P1 |
| F6 | **Member scope.** A member who types another person's first name with kind words finds only what the member can see. | M1 |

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
7. **Write what is on the screen word for word**: section names, filter controls, row titles and grey lines.
8. **Wait before you read.** After you type, look again after 3 s before you record results or write "not shown".

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the fiftieth retest (the demo company, Drishti Labs, three search fixes):
> Please give me (a) the app address for the demo page and (b) the demo password. I will not write the password in the report.
> I will enter the demo as the CEO and then as the member in one private window, type searches, use the × in the search bar, click the "with their team leads" line, and open tasks or reports and close them. I will not click Approve, Send back, New date, Done or a to-do tick. I will always choose "Leave without rating". I will change nothing in the demo, in TEST Company or in any other workspace. I will not click any "Ask GodsEye" row or button, delete anything or sign in to Google. Do you approve?

Wait for the answer.

### D. Enter as the CEO

**D1.** Open `[APP]/demo`. Select **CEO**. Type the password. Click **"Open the demo"**. Type `Meera`, press Enter, press Space, press Enter.

Expected: Home with "Hi Meera,".

### A. Names in search (CEO, desktop)

**A1. Name with kind words.** For each row: click the search bar, type the words, wait 3 s, write every section, filter control and row, then press Escape.

| ID | Words | Expected |
|---|---|---|
| A1a | `Vikram plans` | A **Reports** list for **Vikram Singh** (a control or label with his name). His report "Fixed the dashboard search for plates typed with spaces. The route map is half done." No reports by other people in that list. |
| A1b | `Priya reports` | A **Reports** list for **Priya Nair** only. |
| A1c | `Imran blocked tasks` | A **Tasks** list with "Blocked" and **Imran Shaikh**: CEO-130 "Get more GPU hours from the cloud provider". |
| A1d | `Kavya Iyer` | As before: Tasks, Reports, People and more about Kavya Iyer. |

Open the first report of A1a. Expected: its side panel, with Vikram Singh's report and his plan (for example "Finish the route on the map"). Write what the panel shows. Close it, then press Escape.

**A2. Name with a topic.** Type `call Meera about the agreement`. Wait 3 s. Write every section and row.

Expected: results about the words, for example the to-do or task about calling Meera and the second city agreement. There is **no** person filter control "Meera Pillai ×", and the list is not "Meera Pillai's reports" only. Press Escape.

**A3. Plans.** Type `plans yesterday`. Wait 3 s.

Expected: a **Reports** list with "Yesterday", with reports by several people. Write the first three rows. Press Escape.

### B. No show-through (CEO, desktop)

**B1.** On Home, scroll to **Needs you**. Write if you see "Approve" and "Send back" on the row "Make car re-ID 2× faster on the edge box" (expected: yes, on Home). Do **not** click them.

Click **"3 blocked tasks are with their team leads"** (or the line with the actual number). Expected: the search page with the blocked tasks.

Look at the whole search page, from top to bottom, and scroll it. Expected: **no** "Approve", "Send back", "New date" or "Done" words or buttons show anywhere on the search page. No text from Home shows through. Press Escape. Expected: Home comes back with the same rows.

### P. Phone width (CEO)

**P1. The × at rest.** In DevTools, use the device toolbar at **390 × 860**. Reload. On Home, tap the search bar. Type `blocked tasks`. Then tap an empty part of the search page (not a row), so the bar goes back down.

Expected:
- the bar shows the words and a **×** on its right side;
- the search page shows the blocked tasks; **no** "Approve" or "Send back" covers any row, also when you scroll the search page.

Tap the **×**. Expected: the search ends; Home comes back; the bar is empty.

**P2. The × while typing.** Tap the search bar. Type `night camera problem`. Do **not** tap elsewhere.

Expected: while the field has the focus (the bar is larger, with the **Search** button), a **×** shows in the bar. Tap the **×**. Expected: the search ends at once and Home comes back. Nothing else opens.

If the on-screen keyboard cannot be shown, write "Unverified: keyboard".

Set the window back to 1440 × 860. Click **"Leave demo"** → **"Leave without rating"**.

### M. Member

**M1.** On the demo page, select **Member**. Type the password. Click **"Open the demo"**. Type `Asha`, Enter, Space, Enter. For each row: click the bar, type the words, wait 3 s, write every section and row, press Escape.

| ID | Words | Expected |
|---|---|---|
| M1a | `Priya plans` | Nothing about Priya Nair (she is not in the member's team or project). "Nothing matches" or results that do not name her. |
| M1b | `my plans` | A **Reports** list with the member's own reports (Rohan Das's, shown as the member's). |
| M1c | `Kavya reports` | Record what shows. Write each person named in it. |

Click **"Leave demo"** → **"Leave without rating"**.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 4 lines or fewer:
   - D and its weekday;
   - whether a first name with kind words found that person, and a name with a topic stayed text (A1, A2);
   - whether the × showed at rest and while typing on a phone, and whether anything showed through the search page (B1, P1, P2);
   - the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.**
   - A1 to A3 and M1: every section name, its filter controls, and every row with its grey line, word for word.
   - A1a: the report panel.
   - B1 and P1: anything from Home seen on the search page.
   - P1 and P2: the bar's contents (words, ×, Search button).
   - Every new notice, word for word.
4. **User actions.** Each time you asked the user (section 1): step, the message (without the password), the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to M1:

   | ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|---|

7. **What changed.** In the demo company: nothing (no rating sent). In TEST Company: nothing.

Do not include tokens or passwords.
