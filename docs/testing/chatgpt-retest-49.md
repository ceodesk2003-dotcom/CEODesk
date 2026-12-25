# CEODesk: forty-ninth retest, Home as a priority page (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the demo company **Drishti Labs**, after these changes:

1. **Home shows only what is yours to act on.** It has two lists: **Today** (your own to-dos, your own tasks due today, your own plan) and **Needs you** (what you must act on). The **Yesterday** list is gone. Other people's plans are gone from Today. The briefing sentence at the top still says what happened.
2. **The CEO's "Needs you" is short.** It lists only: the CEO's own work and reviews, critical bugs, urgent work with no owner, and blocked work that no team lead can unblock. Other blocked work becomes **one line**, for example "3 blocked tasks are with their team leads". A click on that line opens the search page with those tasks.
3. **Team leads and members:** "Needs you" works as before (their teams' and their own problems). Today shows only their own plan.
4. **The rest is in search**, for example `done yesterday`, `reports yesterday`, `blocked tasks`.
5. **No demo person's name in the welcome or the side menu.** The welcome no longer says "You sign in as …". The name at the bottom of the side menu is the name the visitor typed.

This retest **changes nothing**. You open tasks and reports and close them. You do **not** click "Approve", "Send back", "New date", "Done" or a to-do tick. You always choose **"Leave without rating"**. The user must still approve the scope at S0.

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

The demo company is rebuilt every night, so the same tasks are there each day. If a fact changed before your test, write the new fact in the report and use it for the expected result.

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user's answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4). Do not do the steps before the answer.

**Approved at S0 (if the user says yes):** entering the demo three times (once for each role), typing a first name in the welcome, reading Home, clicking the "with their team leads" line, typing searches, opening a task or a report and closing it, and leaving **without rating**.

**Not approved: always ask** (with the steps above):
- any change: no "Approve", "Send back", "New date" or "Done"; no to-do ticks; no saved tasks, comments or messages; **no rating sent**;
- any GodsEye question. **Never click an "Ask GodsEye" row or button**, and do not click the suggested questions under "Ask GodsEye" on Home;
- any change in **TEST Company** or any other real workspace;
- any delete, or deleting a workspace (never do this);
- signing in to Google or Google Drive.

If a form opens, do not type in it. Close it with **Cancel** or **Escape**.

---

## 2. What changed

| Item | What is new | Steps |
|---|---|---|
| F1 | **Two lists on Home.** Only **Today** and **Needs you**. **No** "Yesterday" list (and no list named after a weekday, for example "Monday"). | C1, L1, M1 |
| F2 | **Today is yours only.** To-dos, your own tasks due today, and your own plan ("Planned" with **You**). **No** plan from another person. | C2, L2, M2 |
| F3 | **The CEO's short list.** Only the CEO's own work and reviews, critical bugs, urgent work with no owner, and blocked work no lead can unblock. Then one line "N blocked tasks are with their team leads". | C3 |
| F4 | **The line opens search.** A click on "… with their team leads" opens the search page with **Tasks** and the filter **"Blocked ×"**, and the blocked tasks. Escape brings Home back. | C4 |
| F5 | **The rest is in search.** `done yesterday` and `reports yesterday` find what the old Yesterday list showed. | C5 |
| F6 | **Leads and members.** "Needs you" still has their teams' or their own problems (blocked, at risk, overdue, reviews, changes asked, bugs). | L3, M3 |
| F7 | **No demo person's name for the visitor.** The welcome has no "You sign in as …" sentence. The name at the bottom of the side menu is the visitor's name. The greeting is "Hi" and the visitor's name. | C0, L0, M0 |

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
   - `start`: the UTC time of the key press or click;
   - `visible`: the UTC time when the result shows;
   - `seconds` = `visible − start`.
   - Classes: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s.
   - The welcome types on purpose: press Space to show all of it. For a reading step, write "reading" in the Inference column, not a speed class.
5. On Windows and Linux, use Ctrl instead of ⌘.
6. Record D, the date and weekday of the test day (in India time).
7. **Write what is on the screen word for word**: section names, every row title, its red word (for example "Blocked", "Critical bug"), its person, its grey side text, and every line under a list.
8. **Wait before you read.** Home loads in steps. After Home shows, wait 5 s, then scroll down to the end of the page, then read.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the forty-ninth retest (the demo company, Drishti Labs, Home as a priority page):
> Please give me (a) the app address for the demo page and (b) the demo password. I will not write the password in the report.
> I will enter the demo three times in one private window (as CEO, team lead and member), type a first name each time, read Home, click the "with their team leads" line, type searches, open tasks and reports and close them. I will not click Approve, Send back, New date, Done or a to-do tick. I will always choose "Leave without rating". I will change nothing in the demo, in TEST Company or in any other workspace. I will not click any "Ask GodsEye" row, button or suggested question, delete anything or sign in to Google. Do you approve?

Wait for the answer.

### C. CEO

**C0. Enter.** Open `[APP]/demo`. Select **CEO**. Type the password. Click **"Open the demo"**. Type `Meera`, press Enter. Press **Space** to show all the story. Write the story word for word.

Expected:
- the story has **no** sentence "You sign in as …", and no "Arjun";
- the story has the three questions (What needs you today? / Which team is stuck, and on what? / What is the company betting on next?).

Press **Enter**. Expected: Home with **"Hi Meera,"**. The name at the bottom of the side menu is **"Meera"**, not "Arjun Rao". The top bar says "You are the CEO.".

**C1. The lists.** Wait 5 s. Scroll to the end of Home. Write every section name in order.

Expected: **Today**, then **Needs you**. Nothing after "Needs you" except, perhaps, a notice. **No** "Yesterday" or weekday list.

**C2. Today.** Write every row.

Expected (today's demo; the words can differ a little):
- three to-dos, for example "Read Priya's re-ID speed results", "Call Meera about the second city agreement", "Decide on the GPU budget";
- the task **CEO-117 "Approve the GPU budget for January–March 2027"**, You, Due today.

There is **no** row marked "Planned" with another person (for example Vikram Singh, Priya Nair, Imran Shaikh, Sneha Kulkarni, Rohan Das).

**C3. Needs you.** Write every row and the line under them.

Expected, in this order or close to it:
1. **"Make car re-ID 2× faster on the edge box"**, "Waiting for your review", Priya Nair, Platform (with Approve / Send back: **do not click them**);
2. **"Two cars close together get each other's plate numbers"**, "Critical bug", Rohan Das, Vision AI;
3. **"Hire 2 ML engineers"**, "Urgent", "No owner", Vision AI;
4. then the line **"3 blocked tasks are with their team leads"**.

**Not** listed as rows: "Silk Board camera sends no images after 9 pm", "Get more GPU hours from the cloud provider", "Sign the data agreement with the second city", and Rohan Das's "at risk" report.

**C4. The line.** Click **"3 blocked tasks are with their team leads"**.

Expected: the search page replaces Home. The search bar shows `blocked tasks`. A **Tasks** list with **"Blocked ×"** and **3** rows: ERR-112 "Silk Board camera sends no images after 9 pm", CEO-130 "Get more GPU hours from the cloud provider", CEO-118 "Sign the data agreement with the second city". Write the rows.

Click **CEO-130**. Expected: its side panel opens. Close it. Expected: the search page is still there. Press **Escape**. Expected: Home comes back.

**C5. What moved to search.** For each row: click the search bar, type the words, wait 3 s, write every section and row, press Escape.

| ID | Words | Expected |
|---|---|---|
| C5a | `done yesterday` | A **Tasks** list with "Done" (and a date filter) and the tasks finished yesterday, for example "Test the pilot on 5 new signals". |
| C5b | `reports yesterday` | A **Reports** list with yesterday's reports by several people. |
| C5c | `Vikram plans` | Rows about Vikram Singh (for example his report with "Finish the route on the map"). Record what shows. |

**C6. The briefing.** Write the briefing sentence under "Hi Meera," word for word.

Expected: the briefing is written each night. **If D is 24 December 2026 or later**, the number of things it says "need your attention" matches the rows in "Needs you" (C3), not nine. If D is 23 December, write "Briefing written before the change" and do not count it as a failure.

**C7. Leave.** Click **"Leave demo"** → **"Leave without rating"**. Expected: the demo page.

### L. Team lead

**L0. Enter.** Select **Team lead**. Type the password. Click **"Open the demo"**. Type `Kiran`, press Enter, press Space, write the second line and check there is **no** "You sign in as …" sentence. Press Enter.

Expected: Home with **"Hi Kiran,"**. The side menu name is **"Kiran"**. The top bar says "You lead Vision AI.".

**L1. The lists.** Wait 5 s, scroll to the end. Expected: only **Today** and **Needs you**.

**L2. Today.** Write every row. Expected: to-dos (for example "Look at Sneha's night unblur results", "Write the first page of the 2027 roadmap") and **one** plan with **You** ("Review Sneha's night unblur results. Start the 2027 roadmap."). **No** plan from another person.

**L3. Needs you.** Write every row. Expected, close to:
- "Plan the 2027 roadmap for Vision AI", Overdue, You;
- "Night unblur: test GFPGAN and CodeFormer on 500 night faces", Waiting for your review, Sneha Kulkarni;
- "Get more GPU hours from the cloud provider", Blocked, Imran Shaikh, with "Our GPU limit is still 2 cards.";
- "Need about 800 more Hindi plate examples.", At risk, Rohan Das, Report;
- "Two cars close together get each other's plate numbers", Critical bug, Rohan Das;
- "and 1 more waiting".

There is **no** "with their team leads" line for the team lead. Do not click "New date", "Done", "Approve" or "Send back".

**L4. Leave.** **"Leave demo"** → **"Leave without rating"**.

### M. Member

**M0. Enter.** Select **Member**. Password. **"Open the demo"**. Type `Asha`, Enter, Space, check there is no "You sign in as …" sentence, Enter.

Expected: **"Hi Asha,"**, side menu name **"Asha"**, top bar "You are an engineer in Vision AI.".

**M1. The lists.** Expected: only **Today** and **Needs you**.

**M2. Today.** Write every row. Expected: to-dos, **CEO-115 "Write the model card for the plate reader"** (or the task due today), and **one** plan with **You**. No other person's plan.

**M3. Needs you.** Write every row. Expected, close to:
- "Read Hindi and Kannada number plates", Overdue, You;
- "Two cars close together get each other's plate numbers", Critical bug, You;
- "Write the model card for the plate reader", Changes asked, with the reviewer's words;
- "Need about 800 more Hindi plate examples.", At risk, You, Report.

Every row is the member's own (**You**).

**M4. Leave.** **"Leave demo"** → **"Leave without rating"**.

### P. Phone width

**P1.** In DevTools, use the device toolbar at **390 × 860**. Enter as **CEO** (`Meera`). On Home, scroll to the end.

Expected: **Today** and **Needs you** only; the line "3 blocked tasks are with their team leads" fits the width and can be tapped. Tap it: the search page shows the 3 blocked tasks. Tap **×** in the bar: Home comes back. **"Leave demo"** → **"Leave without rating"**. Set the window back to 1440 × 860.

If the on-screen keyboard cannot be shown, write "Unverified: keyboard".

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 4 lines or fewer:
   - D and its weekday;
   - whether Home showed only Today and Needs you for all three roles, and no one else's plan (C1, C2, L1, L2, M1, M2);
   - whether the CEO's Needs you had only the expected rows and the line opened the 3 blocked tasks (C3, C4);
   - the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.**
   - C0, L0, M0: the story lines and the side menu name.
   - C2, C3, L2, L3, M2, M3: every row, word for word, in order.
   - C4 and C5: every section, filter and row.
   - C6: the briefing sentence.
   - Every new notice, word for word.
4. **Is anything important missing?** 3 lines or fewer: as each role, did Home leave out something you think that person must act on today? Write only what you saw, with the step.
5. **User actions.** Each time you asked the user (section 1): step, the message (without the password), the time asked, the time answered.
6. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
7. **Full step record.** One row for each step of S0 to P1:

   | ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|---|

8. **What changed.** In the demo company: nothing (no rating sent). In TEST Company: nothing.

Do not include tokens or passwords.
