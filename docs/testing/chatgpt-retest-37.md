# CEODesk: thirty-seventh retest, a late task gets a decision on Home (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: (1) A late task of yours now shows two choices on its Home row: **"New date"** and **"Done"**. (2) When the due date of a task moves, the **creator** of the task gets **one** notice with the old and the new date. This is true for Home and for the task panel. (3) Rows that are not your late tasks show **no** choices. This retest **changes one task** (CEO-106). The user must approve this at S0.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company |
|---|---|---|
| A | TEST CEO | Master admin (role admin), in TEST Engineering and TEST Sales |
| B | TEST Developer | Member of TEST Engineering |
| C | TEST Lead | Lead of TEST Engineering |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Facts for the expected results. The app shows "To do" as **"Pending"**, "Done" as **"Finished"**, and the "All" filter as **"Everyone"**.

| Task | Title | Status | Owner | Creator | Due |
|---|---|---|---|---|---|
| CEO-101 | Prepare launch readiness checklist | Pending | TEST Lead | TEST CEO | 21 Dec 2026 |
| CEO-103 | Draft a five-minute mobile demo script for pilot customers | Blocked | TEST Admin | TEST Admin | 23 Dec 2026 |
| CEO-106 | RT20 Check sign-in on iPhone | In review | TEST Developer | TEST Lead | 24 Dec 2026 |
| CEO-108 | RT27 Check the demo script | Pending | TEST Lead | TEST CEO | 31 Dec 2026 |

CEO-106 is TEST Developer's only open task. CEO-104 and CEO-105 are Finished, and CEO-107 is Canceled: they never show in "Needs you".

In this brief:
- **D** = the test day (India time).
- **D−1** = the day before D. **D−2** = two days before D.
- **D+1** = the day after D.
- Dates show as "24 Dec" in notices and messages.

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

**Approved at S0 (if the user says yes), and only these changes:**
- the due date of CEO-106 in steps P1, H5 and P2;
- "Done" on CEO-106 in step H6.

**Not approved: always ask** (with the steps above):
- any other change, any other task, creating any task or project, or writing a comment;
- sending a question to GodsEye;
- any delete, or deleting a workspace (never do this);
- any change to settings or roles;
- signing in to Google Drive;
- clicking "New date" or "Done" on any row other than CEO-106.

---

## 2. What changed since retest 36

| Item | Before | Now | Steps |
|---|---|---|---|
| N1 | A late task on Home only said "Overdue". To act, you opened the task. | Your own late task in **"Needs you"** shows **"New date"** and **"Done"** on the right of the row. The red word **"Overdue"** stays under the title. A click anywhere else on the row still opens the task. | H1 |
| N2 | — | **"New date"** opens a date field in the row, set to **tomorrow (D+1)**, with a **"Move"** button. "Move" (or Enter) saves the date. **Escape**, or a click outside the field, closes the field and changes nothing. Dates before D+1 can't be chosen. | H2–H4 |
| N3 | Nobody was told when a due date moved. | The task's **creator** gets one notice: "**TEST Developer moved CEO-106 from 24 Dec to 23 Dec**". Not when the creator moved it themself. | H4, C1 |
| N4 | — | In the **task panel**, every date you choose before you leave the date field counts as **one** move: one notice, from the date before to the last date. | P1, P2, C1 |
| N5 | — | **"Done"** marks the task Finished. The owner and the creator are told, but never the person who clicked. | H7, C1 |
| N6 | — | Only people who may change the task see the choices. Other rows (blocked tasks, reports, other people's tasks) show none. | H1, C2, A1 |

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use one browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860**. Record the real size.
4. Database and data rules:
   - Do not type into the database. No database queries are needed.
   - Do not read the table `google_drive_connections`.
   - Do not copy invitation tokens.
   - Never delete a workspace. If a step seems to need it, stop and ask the user.
5. Record these times for each step:
   - `start`: the UTC time of the key press or click;
   - `visible`: the UTC time when the result shows;
   - `seconds` = `visible − start`.
   - Classes: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. Record D, the date and weekday of the test day (in India time).
8. To choose a date, use the date field's calendar (the small calendar icon) or type the date in the field's own format. Record the format the field shows (for example dd/mm/yyyy).
9. Press Escape one time per check, and wait 1 s before you look.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the thirty-seventh retest in TEST Company I will change one task of TEST Developer, CEO-106. As TEST Developer: (1) In the task panel, I move its due date to the day before yesterday and then to yesterday, so that it is late. (2) On Home, I move it to tomorrow with "New date". (3) In the task panel, I move it back to yesterday. (4) On Home, I mark it as Finished with "Done". At the end CEO-106 is Finished. As TEST Lead and TEST CEO I only look at Home and Notifications. I do not create anything, I do not write a comment, I do not delete anything, I do not send a question to GodsEye, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### P. Task panel: one move, one notice (account B, TEST Developer)

**P1. Move CEO-106 twice in one visit.**
1. Open **Tasks** and open **CEO-106**.
2. Click the **due date** field.
3. Choose **D−2**. Wait 2 s.
4. Without leaving the field, choose **D−1**.
5. Click an empty place in the panel, so that you leave the field.

Expected:
- The due date shows D−1.
- No error message shows.

Record:
- the field's date format;
- whether the field ever shows an empty date.

### H. Home: the two choices (account B, TEST Developer)

**H1. The row.** Open **Home**. Look at **"Needs you"**.

Expected:
- **CEO-106** shows with the red word **"Overdue"** under the title.
- On the right of the row are two underlined words: **"New date"** and **"Done"**.
- Any other row (for example a report row) shows **no** "New date" or "Done".

Record:
- every row in "Needs you", with its words on the right;
- the rows that show the choices.

**H2. Open the row.** Click the **title** of CEO-106 (not the choices). Expected: the task panel of CEO-106 opens. Close it (Escape) and go back to Home.

**H3. Escape closes the date field.**
1. On the CEO-106 row, click **"New date"**.
   - Expected: a date field shows in the row with the date **D+1**, followed by **"Move"**. The cursor is in the date field.
   - Record whether dates before D+1 can be chosen in its calendar. Do not choose one.
2. Press **Escape** once.
   - Expected: the date field closes, **"New date"** and **"Done"** show again, and the keyboard focus is on "New date" (a thin outline).
   - CEO-106 is still in "Needs you" with "Overdue". Nothing else on the page changed.

**H4. A click outside closes it too.** Click **"New date"** again. Click an empty place on Home (not on the field or "Move"). Expected: the field closes and nothing is saved: CEO-106 is still "Overdue".

**H5. Move to tomorrow.**
1. Click **"New date"** on CEO-106. Do not change the date (it is D+1).
2. Click **"Move"**.

Expected:
- A message shows at the bottom: **"CEO-106 moved to [D+1]."** (for example "CEO-106 moved to 23 Dec.").
- Within 3 s, CEO-106 **leaves** "Needs you".

Record:
- the message text;
- the time until the row left.

Then open CEO-106 in Tasks. Expected: due date D+1, status In review.

**P2. Make it late again (task panel).** In the panel of CEO-106, set the due date to **D−1** (one choice), then leave the field. Expected: the due date shows D−1. Close the panel and open **Home**. Expected: CEO-106 is back in "Needs you" with "Overdue", "New date" and "Done".

**H6. Keyboard.** On Home, press Tab until the focus reaches the CEO-106 row. Record the order in which the focus moves (row, "New date", "Done", next row …). Do not press Enter.

**H7. Done.** On the CEO-106 row, click **"Done"**.

Expected:
- A message shows: **"CEO-106 finished."**
- Within 3 s, CEO-106 **leaves** "Needs you".
- In Tasks, CEO-106 shows **"Finished"**.
- **TEST Developer gets no notice** about CEO-106 (they made the change).

Record:
- the message text;
- the time until the row left;
- the Notifications page of TEST Developer: any new notice about CEO-106.

### C. The creator is told (account C, TEST Lead)

**C1. Notices.** Open **Notifications**.

Expected: new notices from TEST Developer:

| # | Expected text | Body |
|---|---|---|
| 1 | "TEST Developer moved CEO-106 from 24 Dec to [D−1]" (P1) | RT20 Check sign-in on iPhone |
| 2 | "TEST Developer moved CEO-106 from [D−1] to [D+1]" (H5) | RT20 Check sign-in on iPhone |
| 3 | "TEST Developer moved CEO-106 from [D+1] to [D−1]" (P2) | RT20 Check sign-in on iPhone |
| 4 | "TEST Developer marked CEO-106 as Finished" (H7) | RT20 Check sign-in on iPhone |

- **Exactly one** notice for P1: no notice that names [D−2].
- **No** other new date notice.

Record:
- every new notice, with its full text and time;
- the count of date notices.

Then click notice 2. Expected: the task panel of CEO-106 opens.

**C2. TEST Lead's Home.** Open **Home**. Look at "Needs you".

Expected:
- If D is after 21 Dec, **CEO-101** (TEST Lead's own task, due 21 Dec) shows "Overdue" with **"New date"** and **"Done"**. **Do not click them.**
- **CEO-108** (due 31 Dec) is **not** in "Needs you".
- CEO-106 (now Finished) is **not** in "Needs you".

Record every row and whether it has the choices.

### A. Other rows show no choices (account A, TEST CEO)

**A1.** Open **Home**. Look at "Needs you".

Expected:
- No row shows "New date" or "Done", unless the row is a late task owned by TEST CEO.
- **CEO-103** (blocked, owner TEST Admin) shows "Blocked" with no choices. Report rows show no choices.
- **CEO-101** may show as late (owner TEST Lead): expected **no** choices for TEST CEO, because the late-task choices show only on your own late tasks.

Record every row, its words on the right, and whether it has the choices. Check the Notifications page of TEST CEO too: expected, **no** date notice about CEO-106 (TEST CEO is not its creator).

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 3 lines or fewer:
   - D and its weekday;
   - whether "New date · Done" showed only on your own late tasks;
   - the count of date notices TEST Lead got (expected 3);
   - the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.**
   - For H1, C2 and A1: a table of the "Needs you" rows. Columns: account, task or report, words under the title, words or choices on the right.
   - For H5 and H6: the message text.
   - For C1: every new notice, word for word.
4. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step, in the order done (S0, P1, H1–H5, P2, H6, H7, C1, C2, A1):

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

7. **Task changed.** The final due date and status of CEO-106 (expected: D−1, Finished).

Do not include tokens or passwords.
