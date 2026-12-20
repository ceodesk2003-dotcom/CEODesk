# CEODesk: thirtieth retest, to-dos on Home, a required to-do date, and finished to-dos (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: (1) Home "Today" now starts with your own to-dos that are due today or late; (2) every to-do needs a date; (3) the To-do page shows the 3 newest finished to-dos, and keeps older ones behind a button. All steps give a result in seconds. This is a short retest.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company |
|---|---|---|
| A | TEST CEO | Master admin |
| D | TEST Developer | Member of TEST Engineering |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Facts for the expected results (do not change them):

- TEST Developer's open tasks: CEO-105 "Verify password reset email on staging", CEO-106 "RT20 Check sign-in on iPhone", CEO-107 "RT20 Check sign-out on Android".
- "Today", "yesterday" and "tomorrow" mean the date **in India time** on the test day.
- Home has three lists: the last working day (for example "Yesterday"), "Needs you" and "Today". "Today" can also show plans from earlier daily reports, with a person's name. Those rows are not part of this test; record them as you see them.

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

**Not approved: always ask** (with the steps above): any change that is not in S0, creating any task, team or project, sending a question to GodsEye, any delete that is not in S0, deleting a workspace (never do this), any change to settings or roles, signing in to Google Drive.

---

## 2. What changed since retest 29

| Item | Before | Now | Steps |
|---|---|---|---|
| M1 | To-dos showed only on the To-do page and inside tasks. | Home **"Today"** starts with **your own** to-dos due **today or late**, oldest date first. Each row: a round mark to tick it done on Home, the title (click: opens the To-do page), a date line (**"Today"**, or **"Due 19 Dec"** in **red** when late), and its task if it has one (click: opens the task). To-dos due **later** and finished ones do **not** show on Home. Only the owner sees them. | H1 to H3, P1 |
| M2 | When "Today" had nothing, it said "No plans for today. Plans come from the “Next” line …". | It says **"Nothing planned for today."** with a button **"Add a to-do"**. | Z2 |
| M3 | The date of a new to-do was optional. | **The date is required.** "Add" with no date adds nothing; the date field turns red and the line **"Choose a date."** shows under the add form. A set date can be moved, not removed. | O1, O2, O5 |
| M4 | Finished to-dos were hidden behind "Show N done". | The **3 newest** finished to-dos always show under the open ones, newest first. If there are more, a button **"Show N more done"** shows the rest; then it says **"Hide older done"**. | O6 |

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use one browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860**.
4. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each step, record `start` (UTC time of the last key press or click) and `visible` (UTC time when the result shows), and `seconds` = `visible − start`. Classes: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s. Your screen reading adds delay; record what you measure.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. Record the date and weekday of the test day (in India time).
8. Write every to-do title with the prefix **RT30**, exactly as given.
9. Quote screen text exactly as written. For lists, write every row from top to bottom.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the thirtieth retest in TEST Company, as TEST Developer: I add four to-dos that start with "RT30" (one linked to CEO-106), tick them done on Home and on the To-do page, change one date, and at the end I delete these four to-dos. As TEST CEO I only look at Home and the To-do page. I do not create or change any task, I do not delete anything else, I do not send a question to GodsEye, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### O. The date is required (account D, TEST Developer)

**O1. No date.** Open **To-do** in the side menu. Expected: the add form has the add box "Add a to-do", a date field, a task field "No task", and **"Add"**. Type `RT30 Call the bank` and **do not** choose a date. Click **Add** (or press Enter). Expected: **nothing is added**; the date field turns **red**; the line **"Choose a date."** shows under the form; your text stays in the add box. Choose **today** in the date field. Expected: "Choose a date." goes away at once.

**O2. Add four to-dos.** Add these, one at a time (title, date, task, then Enter). After each, the add box, date and task field must be empty again.

| # | Title | Date | Task |
|---|---|---|---|
| 1 | `RT30 Call the bank` | today | No task |
| 2 | `RT30 Send the travel bill` | **yesterday** | **CEO-106** |
| 3 | `RT30 Book the review room` | **tomorrow** | No task |
| 4 | `RT30 Water the plants` | today | No task |

Expected on the To-do page, top to bottom: "RT30 Send the travel bill" (date in **red**, "CEO-106 RT20 Check sign-in on iPhone" under it), "RT30 Call the bank", "RT30 Water the plants", "RT30 Book the review room". Record the list.

**O3. Inside a task.** Click **"CEO-106 RT20 Check sign-in on iPhone"** under "RT30 Send the travel bill". Expected: the task opens with **"Your to-dos"** and the row "RT30 Send the travel bill". In that section, type `RT30 Test only` with **no date** and press Enter. Expected: **nothing is added**; **"Choose a date."** shows. Clear the text. **Do not add it.** Close the task.

### H. To-dos on Home (account D)

**H1. Home "Today".** Click **Home**. Wait until the lists show. Expected in **"Today"**, at the top, in this order:
1. **"RT30 Send the travel bill"**, a round mark before it, the line **"Due"** with **yesterday's** date (for example "Due 19 Dec") in **red**, and **"CEO-106 RT20 Check sign-in on iPhone"**.
2. **"RT30 Call the bank"**, round mark, **"Today"**.
3. **"RT30 Water the plants"**, round mark, **"Today"**.

**"RT30 Book the review room" (tomorrow) must not show on Home.** Then record any plan rows from daily reports that follow. Record the whole "Today" list, top to bottom. Also check that the three to-dos do **not** appear in "Needs you" or in the last-working-day list.

**H2. Tick on Home.** Click the round mark before **"RT30 Call the bank"**. Expected: the row leaves "Today" at once (less than 1 s). Reload Home (⌘⇧R). Expected: it is still gone; the other two to-dos stay.

**H3. The links.** Click the title **"RT30 Water the plants"**. Expected: the **To-do** page opens. Go back to Home. Click **"CEO-106 RT20 Check sign-in on iPhone"** under "RT30 Send the travel bill". Expected: the task CEO-106 opens. Close it.

### O. The To-do page (account D)

**O4. Finished list.** Open **To-do**. Expected: under the open to-dos, **"RT30 Call the bank"** shows ticked and struck through, with **no** "Show … done" button (only 1 finished).

**O5. A date can be moved, not removed.** On the row **"RT30 Book the review room"**, clear the date (select it and press Delete or Backspace until it is empty), then click outside. Expected: the date goes back to **tomorrow**. Reload. Expected: still tomorrow.

**O6. Three shown, more behind a button.** Tick these, in this order, waiting 2 seconds between ticks: **"RT30 Book the review room"**, **"RT30 Water the plants"**, **"RT30 Send the travel bill"**. Expected after the last tick: no open to-dos; the finished list shows **3** rows, newest first: "RT30 Send the travel bill", "RT30 Water the plants", "RT30 Book the review room"; under them a button **"Show 1 more done"**. Click it. Expected: a 4th row, **"RT30 Call the bank"**, and the button now says **"Hide older done"**. Click it. Expected: back to 3 rows and "Show 1 more done".

**O7. Home after all are done.** Click **Home**. Expected: **no** RT30 to-do in "Today".

### P. Privacy (account A, TEST CEO)

**P1.** Before the clean-up, sign in as **TEST CEO** (other browser profile) and open **Home**. Expected: **no** RT30 to-do anywhere on Home. Open **To-do**. Expected: none of TEST Developer's RT30 to-dos. Record what "Today" shows.

### Z. Clean up (account D, approved in S0)

**Z1.** On TEST Developer's To-do page, click **"Show 1 more done"**, then click **Delete** on each of the four RT30 to-dos. Expected: each row goes away at once and stays away after a reload.

**Z2.** Click **Home**. If "Today" shows **no rows at all**, expected: **"Nothing planned for today."** and a button **"Add a to-do"**. Click the button. Expected: the To-do page opens. If "Today" still shows plan rows from daily reports, write "Not applicable" and record the rows.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: the test date and weekday; whether to-dos showed on Home in the right order with the right dates (M1); whether the date was required (M3); whether the finished list showed 3 and hid the rest (M4); whether TEST CEO saw any of TEST Developer's to-dos (P1); and the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.** For O1 and O3: the add form and every line under it. For O2, O4 and O6: the To-do page, top to bottom. For H1, H2, O7, P1 and Z2: the whole "Today" list, top to bottom.
4. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to Z2:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
