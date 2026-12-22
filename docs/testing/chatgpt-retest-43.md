# CEODesk: forty-third retest, the demo Projects page (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the demo company **Drishti Labs**, after the fixes from retest 42.
1. **Team and lead on the Projects page (retest 42, problem 1).** In retest 42, Rohan Das saw "No lead" and no team on Signal Pilot (Phase 2). The CEO saw "Platform" and "Led by Priya Nair" on the same project.
2. **The totals sentence on the Projects page (retest 42, problem 2).** In retest 42, the sentence at the top counted tasks that are in no project, so it did not match the rows below it.

This retest **changes nothing**. There is no GodsEye question. You only open pages and read them. The user must still approve the scope at S0.

You do **not** need a Google account for this retest. The demo signs you in.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Window | Who you are in the demo | Use |
|---|---|---|
| W1 | Starts as **Arjun Rao** (CEO). Later **Kavya Iyer** (Team lead), then **Rohan Das** (Member) | All steps |

Use a **private window**. Do **not** use a window where you are signed in to TEST Company or another real workspace.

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

**Approved at S0 (if the user says yes):** reading pages only. In step L2 you may also **open** the "New project" window and close it with **Cancel**. Do not type a name and do not create a project.

**Not approved: always ask** (with the steps above):
- any change: no new projects, no approvals, no status changes, no messages, no comments, no to-do ticks;
- any GodsEye question;
- any change in **TEST Company** or any other real workspace;
- any delete, or deleting a workspace (never do this);
- signing in to Google or Google Drive.

---

## 2. What changed since retest 42

| Item | What is new | Steps |
|---|---|---|
| F1 | **Team and lead names.** Each project row on the Projects page shows the project's team and its lead, also when they are outside your own team. Example: Rohan Das is in Vision AI, and Signal Pilot (Phase 2) belongs to Platform and is led by Priya Nair. Rohan now sees "Platform" and "Led by Priya Nair". | P1, L1, M1 |
| F2 | **The totals sentence.** The sentence at the top of the Projects page ("3 projects, 13 open tasks, …") now counts only the tasks of the projects listed below it. Its numbers are the sums of the rows. | P1, L1, M1 |
| — | **No change** to the "New project" window. A team lead still picks people from their own team only. | L2 |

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
7. **Wait before you read.** After a page opens, look again after 2 s and after 5 s before you record numbers or write "not shown".
8. **How to add up the rows.** Each project row shows "N open, M done", then "B blocked" and "E errors" when they are more than 0. For each page:
   - open tasks in the sentence = the sum of N over the rows;
   - blocked in the sentence = the sum of B;
   - open errors in the sentence = the sum of E;
   - projects in the sentence = the number of rows.
   A part of the sentence that is 0 does not show ("0 blocked" is left out).

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the forty-third retest (the demo company, Drishti Labs):
> Please give me (a) the app address for the demo page and (b) the demo password. I will not write the password in the report.
> I will only open and read pages as the CEO, the team lead and the member. As the team lead, I will open the "New project" window and close it with Cancel, without creating a project. I will not ask GodsEye, and I will change nothing in the demo, in TEST Company or in any other workspace. I will not delete anything and I will not sign in to Google. Do you approve?

Wait for the answer.

### D. Open as the CEO

**D1. Open (W1).** Open `[APP]/demo`. Select **CEO**. Type the demo password. Click **"Open the demo"**. Record `start` at the click.

Expected: Home as **Arjun Rao**, workspace **Drishti Labs**.

### P. CEO Projects page

**P1. Rows and sentence (W1).** In the side menu, click **"All projects"**. Wait 2 s and 5 s (rule 7).

1. Record the sentence at the top, word for word.
2. Record every project row: name, team, lead, "N open, M done", blocked, errors, people.
3. Add up the rows (rule 8) and compare with the sentence.

Expected:
- Three rows: **Face clean-up v2** (Vision AI, Led by Kavya Iyer), **Signal Pilot (Phase 2)** (Platform, Led by Priya Nair), **TrafficEye v1** (Vision AI, Led by Kavya Iyer, Completed).
- **The sentence equals the sums of the rows.** With the retest 42 numbers that is **"3 projects, 13 open tasks, 3 blocked, 3 open errors"**. In retest 42 it said 17 open tasks. If the row numbers are different today, the sentence must still equal their sums.

### L. Team lead

**L1. Kavya's Projects page (W1).** In the demo bar, click **Team lead**. Expected: Home as **Kavya Iyer**. In the side menu, click **"All projects"**. Wait 2 s and 5 s.

1. Record the sentence and every row, as in P1.
2. Add up the rows and compare with the sentence.

Expected:
- Two rows: **Face clean-up v2** and **TrafficEye v1**. Each shows "Vision AI" and "Led by Kavya Iyer".
- **The sentence equals the sums of the rows.** With the retest 42 numbers that is **"2 projects, 4 open tasks, 1 blocked, 1 open error"**. In retest 42 it said 10 open tasks and 2 open errors.

**L2. New project window, people only (W1).** On Kavya's Projects page, click **"New project"** (top right). Wait 2 s.

1. If the window asks for a team, record the teams offered. Expected: **Vision AI** only. Do not change the choice.
2. Record every person offered in the window (for example, in the lead or people list). If the list opens as a menu, open it, record it, and close it with Escape.
3. Click **Cancel**. Expected: the window closes and no project is made. The Projects page still shows two rows.

Expected: the people offered are **Vision AI people only** (the 5 people of Vision AI, as on the Teams page in retest 42). In the lead list, Kavya shows as **"You"**. Nobody from Platform (for example Priya Nair) or Field & Partnerships (for example Meera Pillai) is offered.

**Do not type a project name. Do not click "Create" or any button except Cancel.**

### M. Member

**M1. Rohan's Projects page (W1). Main check for F1.** Click **Member** in the demo bar. Expected: Home as **Rohan Das**. In the side menu, click **"All projects"**. Wait 2 s and 5 s.

1. Record the sentence and every row, as in P1.
2. Add up the rows and compare with the sentence.

Expected:
- Two rows: **Signal Pilot (Phase 2)** and **TrafficEye v1**.
- **Signal Pilot (Phase 2)** shows **"Platform"** and **"Led by Priya Nair"**. It does **not** show "No lead". (In retest 42 it showed "No lead".)
- **TrafficEye v1** shows "Vision AI" and "Led by Kavya Iyer".
- **The sentence equals the sums of the rows.** With the retest 42 numbers that is **"2 projects, 9 open tasks, 2 blocked, 2 open errors"**.
- Rohan sees no "New project" button.

**M2. Signal Pilot page (W1).** Click **Signal Pilot (Phase 2)** on the Projects page. Record the header of the project page: name, team, lead, and any numbers. Do not send anything in the project channel. Click **Home**.

**M3. Leave (W1).** Click **Leave demo**. Expected: the `/demo` page.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 4 lines or fewer:
   - D and its weekday;
   - whether Rohan saw "Platform" and "Led by Priya Nair" on Signal Pilot (M1);
   - whether the sentence equalled the sums of the rows for all three people (P1, L1, M1);
   - the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.**
   - For P1, L1 and M1: the sentence word for word, then a table of the rows (name, team, lead, open, done, blocked, errors, people), then the sums.
   - For L2: the teams and every person offered, then the screen after Cancel.
   - For M2: the project page header.
   - Every new notice, word for word.
4. **User actions.** Each time you asked the user (section 1): step, the message (without the password), the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to M3:

   | ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|---|

7. **What changed.** In the demo company: nothing. In TEST Company: nothing.

Do not include tokens or passwords.
