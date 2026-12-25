# CEODesk: fifty-third retest, search sections (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the demo company **Drishti Labs**, after this change:

**Search can now show the app's own sections.** Before, search knew only plain lists (tasks, reports, people, projects, teams). Questions like "What needs you today?" got a smaller answer than Home. Now there is one catalog of sections, and Home and search both use it:

| Section | What it holds |
|---|---|
| **Needs you** | What waits for you: your reviews, your late, urgent or due-today work, critical bugs, urgent work with no owner, and stuck reports that only you can help with |
| **Stuck** | Blocked tasks and people whose latest report says Blocked or At risk, **grouped by team**, each with the **reason** they wrote |
| **Today** | Your tasks due today and the plan from your last report (no to-dos: those are private) |
| **Yesterday** | What was finished and reported on the last working day |
| **Ahead** | Active projects, then important work coming up (urgent or high priority, not bugs, not blocked, not finished) |

Also new:
- When a section or GodsEye already answers a **question**, search no longer adds loose matches (records that only share a word with the question) under it.
- A blocked task shows its reason (the words written when it was marked Blocked) on its row, on Home and in search. One problem shows **once**: a person's blocked report joins their blocked task's row.

**This retest changes nothing.** You only type searches, open panels and close them. You always choose **"Leave without rating"**.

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
| Demo people | CEO: Arjun Rao. Team lead: Kavya Iyer (Vision AI). Member: Rohan Das (Vision AI). The screen greets you with the name you type. |

The demo company is rebuilt every night, and its dates move with the day. A date word ("Due today", "Overdue", "Due 7 Jan") can differ on your test day. If a fact differs, write the fact you see and use it for the expected result.

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user's answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4). Do not do the steps before the answer.

**Approved at S0 (if the user says yes):** entering the demo (as CEO, team lead and member), typing a first name in the welcome, typing searches and pressing Enter, opening tasks, reports and projects and closing them, clicking a section's own line (for example "3 blocked tasks are with their team leads"), and leaving **without rating**.

**Not approved: always ask** (with the steps above):
- any change: no "Approve", "Send back", "New date" or "Done"; no status or field change; no to-do ticks; no report written or saved; no tasks, comments or messages; **no rating sent**;
- "Mark all read" on the Notifications page;
- any GodsEye question. **Never click an "Ask GodsEye" row or button**;
- any change in **TEST Company** or any other real workspace;
- any delete, or deleting a workspace (never do this);
- signing in to Google or Google Drive.

If a form opens, do not type in it. Close it with **Cancel** or **Escape**.

---

## 2. What changed

| Item | What is new | Steps |
|---|---|---|
| F1 | **Stuck.** "which team is stuck, and on what?" shows Stuck, grouped by team, with each reason, each problem once | C2, L2, M2 |
| F2 | **Needs you.** "What needs you today?" shows the same items as Home's "Today" tasks and "Needs you" together | C1, C3, L1, L3, M1, M3 |
| F3 | **Ahead.** "What is the company betting on next?" shows active projects and important work coming up | C4, L4 |
| F4 | **Today and Yesterday** sections answer "my day" and "what happened yesterday" | C5 |
| F5 | **Reworded questions.** A question with other words still finds the right section (the AI reads it after Enter) | C6 |
| F6 | **Plain searches are unchanged.** "blocked tasks", "Vikram plans" and "CEO-130" show their usual list or record, not a section | C7 |
| F7 | **No loose matches under an answered question.** Under a section, only the section's rows and the "Ask GodsEye: …" line show | C2, C3, C4 |
| F8 | **Each person sees only their own scope.** Lead: their team. Member: their own work. | L2, M2, M4 |
| F9 | **Rows open.** A task row opens its panel, a report row opens the report panel, a project row opens the project | C2, C4 |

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
7. **Write what is on the screen word for word**: section names, group headings, row titles, the red word on each row (Blocked, At risk, Urgent, …), the person, the team, the words in quotes, and the word at the right end of the row.
8. **How to search.** Click the search bar, type the words, then **press Enter**. Wait **4 s**, then read. Press Escape to end the search before the next one.
9. **Use real clicks** where you can. If your tool can only activate elements another way, write which way you used, for each step.
10. **Count rows.** For each section, write how many rows it shows, and any "and N more" line. Do not click "and N more" unless a step says so.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the fifty-third retest (the demo company, Drishti Labs, search sections):
> Please give me (a) the app address for the demo page and (b) the demo password. I will not write the password in the report.
> I will enter the demo as the CEO, the team lead and the member in one private window, type searches, and open and close tasks, reports and projects. I will make no change: no Approve, Send back, New date, Done, status change, to-do tick, comment, report or rating, and no "Mark all read". I will always choose "Leave without rating". I will change nothing in TEST Company or any other workspace. I will not click any "Ask GodsEye" row or button, delete anything or sign in to Google. Do you approve?

Wait for the answer.

### C. CEO (Meera)

**D1.** Open `[APP]/demo`. Select **CEO**. Type the password. Click **"Open the demo"**. Type `Meera`, press Enter, press Space, press Enter. Expected: Home with "Hi Meera,".

**C1. Home.** Scroll down below the briefing. Write every row of **Today** and **Needs you**, word for word. Expected (approximately):
- Today: your to-dos, then **"Approve the GPU budget for January–March 2027"** (You, Due today).
- Needs you: **"Make car re-ID 2× faster on the edge box"** (Waiting for your review, Priya Nair, Platform, with Approve and Send back), **"Two cars close together get each other's plate numbers"** (Critical bug, Rohan Das, Vision AI), **"Hire 2 ML engineers"** (Urgent, No owner, Vision AI); then the line **"3 blocked tasks are with their team leads"**.

Click the line **"3 blocked tasks are with their team leads"**. Expected: the search page opens with the words `which team is stuck, and on what?` and the **Stuck** section (the same as C2). Press Escape.

**C2. Stuck.** Search `which team is stuck, and on what?`. Expected: one section **Stuck**, rows under team headings, in this order:

| Team heading | Row | Red word | Person | Words in quotes | Right end |
|---|---|---|---|---|---|
| Field & Partnerships | Sign the data agreement with the second city | Blocked | Meera Pillai | “Their legal team wants changes to the data storage part. Waiting for their draft.” | Task |
| Platform | Silk Board camera sends no images after 9 pm | Blocked | Ananya Bose | “The camera's power box needs a city electrician. …” | Task |
| Vision AI | Get more GPU hours from the cloud provider | Blocked | Imran Shaikh | “Our GPU limit is 2 cards. …” | Task |
| Vision AI | Need about 800 more Hindi plate examples. | At risk | Rohan Das | (none) | Report |

Check:
- Meera Pillai, Ananya Bose and Imran Shaikh each show **once** (no second row for their report).
- The rows show no team name next to the person (the heading is the team).
- Under the section there is only the line **"Ask GodsEye: which team is stuck, and on what?"** (do not click it). No other sections of loose matches.

Click **"Get more GPU hours from the cloud provider"**. Expected: its task panel on the right. Close it. Click **"Need about 800 more Hindi plate examples."**. Expected: **"Rohan Das’s report"** panel on the right. Press Escape twice (panel, then search).

**C3. Needs you.** Search `What needs you today?`. Expected: one section **Needs you** with these rows (the CEO's own due-today task is here too):
1. Approve the GPU budget for January–March 2027 · Due today · You
2. Make car re-ID 2× faster on the edge box · Waiting for your review · Priya Nair · Platform · To review
3. Two cars close together get each other's plate numbers · Critical bug · Rohan Das · Vision AI
4. Hire 2 ML engineers · Urgent · No owner · Vision AI · No owner

Then the line **"3 blocked tasks are with their team leads"**. Under it, only the "Ask GodsEye: …" line.

Compare with C1: the tasks here must be the same as Home's "Today" task plus Home's "Needs you" rows. Write any difference. Press Escape.

**C4. Ahead.** Search `What is the company betting on next?`. Expected: one section **Ahead** with two group headings:
- **Active projects:** "Face clean-up v2" (Kavya Iyer, Vision AI, its goal in quotes, "4 open") and "Signal Pilot (Phase 2)" (Priya Nair, Platform, its goal in quotes, "9 open"). **Not** "TrafficEye v1" (finished).
- **Important work coming up:** "Hire 2 ML engineers" (Urgent, Due 7 Jan) first, then tasks such as "Read Hindi and Kannada number plates", "Plan the 2027 roadmap for Vision AI", "Approve the GPU budget for January–March 2027", "Train face clean-up v2 on the hackathon photos". **No** bug (no "Two cars close together…", no "Silk Board camera…") and no blocked task.

Write every row and the "and N more" line if one shows. Click **"Face clean-up v2"**. Expected: the project's page opens (the search ends). Write the page title. Go back to Home (side menu **Home**).

**C5. Today and Yesterday.**
- Search `my day`. Expected: section **Today** with "Approve the GPU budget for January–March 2027" (Due today). **No to-dos** in search (they are private and only on Home). Press Escape.
- Search `what happened yesterday`. Expected: a section titled **Yesterday** (or the last working day's weekday) with finished tasks (right end "Task done") and reported work (right end "Reported"). Write the first 5 rows and the count. Press Escape.

**C6. Reworded questions (the AI reads them).** For each search, press Enter and wait 4 s:
- `what should I deal with first?` Expected: the **Needs you** section shows (other lists may show too). Write all section and list names in order.
- `where is the company heading?` Expected: the **Ahead** section shows. Write all section and list names in order.

**C7. Plain searches are unchanged.**
- `blocked tasks`: expected **Tasks** with "Blocked ×" and three tasks (ERR-112, CEO-130, CEO-118). **Not** the Stuck section.
- `Vikram plans`: expected **Reports** with "Vikram Singh ×" and his report "Fixed the dashboard search for plates typed with spaces. …".
- `CEO-130`: expected the task "Get more GPU hours from the cloud provider".

Click **"Leave demo"** → **"Leave without rating"**.

### L. Team lead (Kiran)

**L1.** Select **Team lead**. Password. **"Open the demo"**. Type `Kiran`, Enter, Space, Enter. Write every row of **Needs you** on Home. Check: **"Get more GPU hours from the cloud provider"** (Imran Shaikh) shows **once**, with “Our GPU limit is 2 cards. …”; there is **no** second Imran row "Our GPU limit is still 2 cards." (Report).

**L2.** Search `which team is stuck, and on what?`. Expected: **Stuck** with only the heading **Vision AI**: "Get more GPU hours from the cloud provider" (Blocked, Imran Shaikh, with his reason) and "Need about 800 more Hindi plate examples." (At risk, Rohan Das, Report). **No** Platform or Field & Partnerships rows.

**L3.** Search `What needs you today?`. Expected: **Needs you** with the same tasks and reports as Home's "Today" task plus Home's "Needs you" (L1). Write any difference.

**L4.** Search `What is the company betting on next?`. Expected: **Ahead**, with only the lead's projects and work (for example "Face clean-up v2" and "Hire 2 ML engineers"). Write every row.

Click **"Leave demo"** → **"Leave without rating"**.

### M. Member (Asha)

**M1.** Select **Member**. Password. **"Open the demo"**. Type `Asha`, Enter, Space, Enter. Write every row of **Today** and **Needs you** on Home.

**M2.** Search `which team is stuck, and on what?`. Expected: **Stuck** with only the member's own row: "Need about 800 more Hindi plate examples." (At risk, You, Report). Nobody else's rows.

**M3.** Search `What needs you today?`. Expected: **Needs you** with the member's own items, for example "Read Hindi and Kannada number plates" (Overdue), "Label 3,000 rainy night plates" (Due today), "Two cars close together get each other's plate numbers" (Critical bug), "Write the model card for the plate reader" (Changes asked, with the reviewer's words in quotes), "Need about 800 more Hindi plate examples." (At risk, Report). It must match Home's "Today" tasks plus "Needs you" (M1). Write any difference. Expected: **no** "Ask GodsEye" line (members do not have GodsEye).

**M4.** Search `What is the company betting on next?`. Expected: **Ahead** with only projects the member is on and their own important work. Write every row.

Click **"Leave demo"** → **"Leave without rating"**.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 4 lines or fewer:
   - D and its weekday;
   - whether the three questions showed Stuck, Needs you and Ahead with the expected rows (C2, C3, C4);
   - whether each role saw only their own scope (L2, M2) and whether search matched Home (C3, L3, M3);
   - the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.**
   - C1, L1, M1: every row of Home's Today and Needs you.
   - C2 to C7, L2 to L4, M2 to M4: for each search, every section or list name in order, every group heading and row (with the red word, person, team, words in quotes, right end), the row count, and any "and N more" line.
   - Everything else that showed under the section, word for word.
   - C2, C4: what opened when you clicked a row, and where.
   - For each step: how you clicked and typed (real mouse click, keyboard, or another way).
4. **User actions.** Each time you asked the user (section 1): step, the message (without the password), the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to M4:

   | ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|---|

7. **What changed.** Expected: nothing in the demo company (no rating sent, no report written, nothing marked read, no task changed), and nothing in TEST Company.

Do not include tokens or passwords.
