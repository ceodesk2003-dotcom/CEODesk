# CEODesk: forty-sixth retest, the search page (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the demo company **Drishti Labs**, after one large change and some fixes.

1. **Search now replaces the page.** The list that floated above the search bar is gone. When you type in the bar, the page you are on is replaced by a **search page**. It shows every related thing, most related first: actions (for example "Report an error"), the app's own lists (Tasks, Reports, People, Projects, Teams) with removable filters such as "Blocked ×", and matching records (tasks, messages, reports, comments, docs).
2. **Nothing is filled in, and nothing starts by itself.** An action opens its usual form, **empty**. Enter and the Search button never open or start anything.
3. **Fixes from run 45:** no empty "No tasks" or "No reports" list next to results; "why" is never a filter; results stay when the AI is slow; "who leads Platform" shows the answer while you type.

This retest **changes nothing**. You type searches, read the search page, open a task or a form, and close it without saving. The user must still approve the scope at S0.

You do **not** need a Google account. The demo signs you in.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Window | Who you are in the demo | Use |
|---|---|---|
| W1 | Starts as **Arjun Rao** (CEO). Later **Rohan Das** (Member) | All steps |

Use a **private window** in Chrome. Do **not** use a window where you are signed in to TEST Company or another real workspace.

| Fact | Value |
|---|---|
| Demo page | `[APP]/demo`. `[APP]` is the app address. The user gives it at S0. |
| Demo password | The user gives it at S0. **Do not write it in the report.** |
| Demo workspace id | `[DEMO]` = `d5000000-0000-4000-8000-000000000001` |

If a fact changed before your test, write the new fact in the report and use it for the expected result.

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user's answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4). Do not do the steps before the answer.

**Approved at S0 (if the user says yes):** typing searches, pressing Search, reading the search page, removing a filter control (×) on a list, opening a task, a page or a form from the search page, and closing it **without saving** (Close, Cancel or Escape).

**Not approved: always ask** (with the steps above):
- any change: no saved tasks or errors, no status changes, no messages, no comments, no to-do ticks;
- any GodsEye question. **Never click an "Ask GodsEye" row or button**;
- any change in **TEST Company** or any other real workspace;
- any delete, or deleting a workspace (never do this);
- signing in to Google or Google Drive.

If a form opens, do not type in it. Close it with **Cancel** or **Escape**.

---

## 2. What changed

| Item | What is new | Steps |
|---|---|---|
| F1 | **The search page.** Typing in the bar replaces the page with the search page. There is **no** list floating above the bar. The page's own title goes away while you search. "New task" stays at the top right. The bar stays at the bottom. | A1, A2 |
| F2 | **Ending a search.** **Escape** or the **×** in the bar ends the search: the page you were on comes back as you left it, at the same scroll position. A click on an empty part of the search page only puts the bar back down: the words, the × and the search page stay. Going to any page (a result, the side menu) also ends the search. | A3, A6, A10 |
| F3 | **Actions.** Actions show at the top of the search page as rows with a mark, for example "Report an error", "New task", "New project". Each opens its usual form, **empty**: no words are written into it. Only actions this person may use are shown. | A4, M1 |
| F4 | **Lists with filters.** The app's own lists show with what the search understood as small controls, for example **Tasks** with "Blocked ×" and "Vision AI ×". An empty list is **hidden** when anything else on the page has results. | A2, A5, A8 |
| F5 | **Tasks open over the search page.** A task opens in its side panel. Closing the panel shows the search page again. | A7 |
| F6 | **Enter and Search.** They never open or start anything. They let the app re-order the lists (an AI choice, never AI text). If the AI is slow, what was showing stays. | A8, A9 |
| F7 | **Pages with a message box** (Inbox, Company, Ask GodsEye, a Channel tab): the bar is hidden at rest. ⌘K brings it up; typing replaces the chat with the search page; Escape brings the chat back. | A11 |
| F8 | **Keyboard.** ↓ in the field moves the keyboard to the first thing on the search page. | A12 |
| F9 | **Member.** Rohan Das sees only what he may use and see. No "Invite", no "New team". People outside his teams and project are not found by name. | M1, M2 |

---

## 3. Rules and time

1. Before the first step, close all old tabs of the app.
2. Use a window that is **1440 × 860**. Record the real size.
3. Database and data rules:
   - Do not type into the database. No database queries are needed.
   - Do not read the table `google_drive_connections`.
   - Do not copy invitation tokens.
   - Never delete a workspace. If a step seems to need it, stop and ask the user.
   - Do not write the demo password in the report.
4. Record these times for each step:
   - `start`: the UTC time of the key press or click;
   - `visible`: the UTC time when the result shows;
   - `seconds` = `visible − start`.
   - Classes: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s.
5. On Windows and Linux, use Ctrl instead of ⌘.
6. Record D, the date and weekday of the test day (in India time).
7. **Wait before you read.** After you type, look again after 2 s and after 5 s before you record results or write "not shown". Records from the server can come a moment after the first rows.
8. **Write what is on the screen word for word**: section names, filter controls, row titles and grey lines.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the forty-sixth retest (the demo company, Drishti Labs, the new search page):
> Please give me (a) the app address for the demo page and (b) the demo password. I will not write the password in the report.
> As the CEO and the member, I will type searches, press Search, read the search page, remove filter controls, and open a task, a page or a form from it and close it without saving. I will not type into any form, I will not click any "Ask GodsEye" row or button, and I will change nothing in the demo, in TEST Company or in any other workspace. I will not delete anything and I will not sign in to Google. Do you approve?

Wait for the answer.

### D. Open as the CEO

**D1. Open (W1).** Open `[APP]/demo`. Select **CEO**. Type the demo password. Click **"Open the demo"**. Record `start` at the click.

Expected: Home as **Arjun Rao**, workspace **Drishti Labs**. The search bar at the bottom says "Search".

### A. The search page (CEO, desktop)

**A1. Go to Tasks.** Click **Tasks** in the side menu. Scroll the task list down a little. Write the first task title you can see at the top of the list now (you need it in A3).

Expected: the Tasks page, the bar at rest at the bottom.

**A2. Type.** Click the search bar. Type `blocked tasks in Vision AI`. Do not press Enter.

Expected:
- The Tasks page is replaced by the search page. **No** list floats above the bar.
- A **Tasks** list with the controls **"Blocked ×"** and **"Vision AI ×"**, and the row **CEO-130 "Get more GPU hours from the cloud provider"**.
- "New task" is still at the top right.
- No empty list with "No tasks" or "No reports".

Write every section name and row, in order.

**A3. Escape.** Press **Escape**.

Expected: the search ends. The Tasks page comes back at the **same scroll position** (the same first task as in A1). The bar is empty.

**A4. An action.** Click the bar. Type `report an error`.

Expected: a row **"Report an error"** with a mark at the top of the search page. Click it.

Expected: the search ends and the **error form** opens (tabs "Task" and "Error", "Error" chosen). The title field is **empty** ("What broke?" in grey). Do not type. Click **Cancel**.

**A5. A person.** Click the bar. Type `Kavya Iyer`. Wait 5 s.

Expected, in this order or close to it:
- **Tasks** with "Open ×" and "Kavya Iyer ×", the row CEO-129 "Plan the 2027 roadmap for Vision AI";
- **Reports** with "Last 7 days" and "Kavya Iyer ×";
- **People**: Kavya Iyer;
- then Messages and Comments.

Then remove the control **"Open ×"** on the Tasks list (click its ×). Record what the Tasks list shows now. (This is only a view; it changes no data.)

**A6. Click elsewhere, then ×.** Click an empty part of the search page (not a row).

Expected: the bar goes back down to one line with the words and a **×**. The search page stays. Then click the **×** in the bar.

Expected: the search ends; the Tasks page is back.

**A7. A task over the search page.** Click the bar. Type `silk board`. Wait 5 s. Record the sections and rows. Click the task row **"Silk Board camera sends no images after 9 pm"**.

Expected: the task's side panel opens (ERR-112). Click **Close** in the panel.

Expected: the **search page is still there**, with the same words. Then press **Escape**: the Tasks page comes back.

**A8. Search with the button.** For each row below: click the bar, type the words, wait 3 s, and record the search page as **"typed"**. Then press the **Search** button once, wait 5 s, and record it again as **"after Search"**. Then press Escape.

| ID | Words | Look for |
|---|---|---|
| A8a | `night camera problem` | The Silk Board task and Ananya Bose's report. **No** empty list ("No tasks", "No reports") on the page. |
| A8b | `why is the signal pilot late` | Reports by Divya Menon and Farhan Qureshi. **No** control with the word "why". An "Ask GodsEye" row may show: **do not click it**. |
| A8c | `who leads Platform` | **While typing** (before Search): a **People** list with "Platform" and "Leads", and **Priya Nair**. |
| A8d | `what is waiting on the electrician` | Record what shows. Say whether each row is about the electrician. |

If you can open DevTools (Network tab, filter `home/intent`), also record: did a request with a `query` in its body start **while typing**, or only **after Search**? Do not copy headers, tokens or request bodies.

**A9. Enter opens nothing.** Click the bar. Type `CEO-114`. Press **Enter**.

Expected: **no** task opens. The search page shows the row **"Night unblur: test GFPGAN and CodeFormer on 500 night faces"** (CEO-114). Click that row: the task opens. Close it, then press Escape.

**A10. Going to a page ends the search.** Click the bar. Type `hackathon`. Wait 3 s. Click **Docs** in the side menu.

Expected: the Docs page shows. The bar is empty. The search page is gone.

**A11. A page with a message box.** Click **Company** in the side menu.

Expected: **no** bar at rest at the bottom (the Company message box is there). Press **⌘K**. Type `hackathon`.

Expected: the bar shows; the search page replaces the Company chat; rows about the hackathon (tasks, the message by Arjun Rao, a report). Click an empty part of the search page: the search page stays. Press **Escape**.

Expected: the Company chat comes back, its message box empty, and no bar at rest. Nothing was sent.

**A12. ↓ into the page.** Go to **Tasks**. Click the bar. Type `blocked`. Wait 3 s. Press **↓**.

Expected: the keyboard moves to the first thing on the search page; it has a visible focus outline. Write what has the outline. Press **Escape**, then Escape again if the search page is still there.

### P. Phone width

**P1.** In Chrome DevTools, use the device toolbar at **390 × 860**. Reload. On Home, tap the bar. Type `night camera problem`. Wait 5 s.

Expected: the search page fills the screen above the bar: **Tasks** with the Silk Board task, **Reports** with Ananya Bose's report. The rows fit the width. Tap the **Search** button once. Then tap **×**: Home comes back. Set the window back to 1440 × 860.

If the on-screen keyboard cannot be shown, write "Unverified: keyboard".

### M. Member

**M1.** Click **Member** in the bar at the top of the demo ("View as … Member"). Expected: Home as **Rohan Das**. For each row below: click the bar, type the words, wait 3 s, record the search page, press Escape.

| ID | Words | Expected |
|---|---|---|
| M1a | `invite` | "Nothing matches “invite”." No invite action. |
| M1b | `Priya` | "Nothing matches “priya”." No person row. |
| M1c | `new team` | **No** "New team" action. Other rows may show. |
| M1d | `blocked tasks` | **Tasks** with "Blocked ×": ERR-112 and CEO-118. |
| M1e | `report an error` | A **"Report an error"** row. Do **not** click it. |

**M2. People.** Type `people`. Wait 3 s. Record every name in the **People** list.

Expected: only people in Rohan's team (Vision AI) or on his project (Signal Pilot (Phase 2)). Write any name you think is outside both. Press Escape.

**M3.** Click **"Leave demo"** at the top right. Expected: the "Try the demo" page.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 4 lines or fewer:
   - D and its weekday;
   - whether typing replaced the page with the search page and Escape or × brought the page back (A2, A3, A6);
   - whether actions opened empty forms and Enter opened nothing (A4, A9), and whether empty lists stayed hidden (A8);
   - the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.**
   - For A2, A5, A7, A8 (typed and after Search), A9, A11, P1, M1 and M2: every section name, its filter controls, and every row with its grey line, word for word.
   - For A3: the first task you saw before and after.
   - For A4: the form's tabs and the title field, word for word.
   - For A8: the `home/intent` timing, if you could see it.
   - For A12: what had the focus outline.
   - Every new notice, word for word.
4. **User actions.** Each time you asked the user (section 1): step, the message (without the password), the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to M3:

   | ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|---|

7. **What changed.** In the demo company: nothing. In TEST Company: nothing.

Do not include tokens or passwords.
