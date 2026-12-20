# CEODesk: thirty-first retest, the to-do date message (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: one fix from retest 30. When you add a to-do with no date, the app (not the browser) shows a red date field and the line "Choose a date." This is a very short retest.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company |
|---|---|---|
| D | TEST Developer | Member of TEST Engineering |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Facts for the expected results (do not change them):

- TEST Developer's To-do page is empty ("Nothing to do yet.").
- TEST Developer's open tasks include CEO-106 "RT20 Check sign-in on iPhone".
- "Today" means the date **in India time** on the test day.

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

**Not approved: always ask** (with the steps above): any change that is not in S0, creating or changing any task, team or project, sending a question to GodsEye, any delete that is not in S0, deleting a workspace (never do this), any change to settings or roles, signing in to Google Drive.

---

## 2. What changed since retest 30

| Item | Before (retest 30) | Now | Steps |
|---|---|---|---|
| M3 | "Add" with no date showed the **browser's** pop-up "Please fill in this field." The app's red date field and "Choose a date." did not show. | **No browser pop-up.** The date field turns **red** and the line **"Choose a date."** shows under the add form. Nothing is added. Your text stays. | O1, O2 |

About O2: a to-do inside a task is **your private note**. Typing in "Your to-dos" **does not change the task**: the task's owner, status, fields and comments stay the same, and no one else sees it. In retest 30 your approval review stopped this step. The user approves it in S0.

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use a window that is **1440 × 860**.
3. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
4. For each step, record `start` (UTC time of the last key press or click), `visible` (UTC time when the result shows) and `seconds` = `visible − start`. Classes: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s.
5. On Windows and Linux, use Ctrl instead of ⌘.
6. Record the date and weekday of the test day (in India time).
7. Quote screen text exactly as written. Say if any **browser** pop-up shows (a small bubble with a warning icon, outside the app's own text).

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the thirty-first retest in TEST Company, as TEST Developer: (1) on the To-do page I try to add "RT31 Call the bank" with no date, then add it with today's date; (2) inside task CEO-106, in my private "Your to-dos" section, I try to add "RT31 Check the spam folder" with no date, then add it with today's date. This is my private list: it does not change task CEO-106 and no one else sees it. At the end I delete these two to-dos. I do not create or change any task, I do not delete anything else, I do not send a question to GodsEye, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### O. The date message (account D, TEST Developer)

**O1. On the To-do page.** Open **To-do**. Type `RT31 Call the bank`. Leave the date empty. Press **Enter**. Expected: **no browser pop-up**; nothing is added; the date field turns **red** (its text and the line under it); the line **"Choose a date."** shows under the add form; `RT31 Call the bank` stays in the add box. Click **Add**. Expected: the same. Now choose **today** in the date field. Expected: "Choose a date." goes away **at once** and the field is no longer red. Press **Enter**. Expected: the to-do is added with today's date; the add box, date and task field are empty again; no red and no "Choose a date.".

**O2. Inside a task (approved in S0).** Open task **CEO-106** from the Tasks page. Find **"Your to-dos"** ("Only you can see these."). In the box "Add a step for this task", type `RT31 Check the spam folder`. Leave the date empty. Press **Enter**. Expected: **no browser pop-up**; nothing is added; the date field turns red; **"Choose a date."** shows; the text stays. Choose **today**. Expected: the message goes away. Press **Enter**. Expected: the row shows under "Your to-dos". Check that nothing else on CEO-106 changed (owner, status, team, project, due, comments). Close the task.

**O3. Both on the To-do page.** Open **To-do**. Expected: "RT31 Call the bank" and "RT31 Check the spam folder" (with "CEO-106 RT20 Check sign-in on iPhone" under it), both dated today.

### Z. Clean up (account D, approved in S0)

**Z1.** On the To-do page, click **Delete** on both RT31 to-dos. Expected: each row goes away at once and stays away after a reload. The page shows "Nothing to do yet."

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 4 lines or fewer: the test date and weekday; whether the app's "Choose a date." and red field showed with no browser pop-up on the To-do page (O1) and inside the task (O2); whether CEO-106 stayed unchanged; and the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.** For O1 and O2: the add form and every line under it, before and after you choose the date. For O3: the To-do page, top to bottom.
4. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to Z1:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
