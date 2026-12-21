# CEODesk: thirty-fifth retest, a lead blocks a teammate's task, and the status arrow (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: (1) the retest 34 failure B3: a team lead sets a teammate's task to **Blocked** from the task panel; (2) setting it back (retest 34 B4); (3) the new **arrow** on the status menu, shown only to people who may change the task. This is a short retest.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company |
|---|---|---|
| A | TEST CEO | Master admin (role admin), in TEST Engineering and TEST Sales, not a team lead |
| B | TEST Developer | Member of TEST Engineering |
| C | TEST Lead | Member role, **team lead of TEST Engineering** |
| D | TEST Admin | Admin, in TEST Sales |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Facts for the expected results (do not change them). The app shows "To do" as **"Pending"** and "Done" as **"Finished"**, and the "All" filter as **"Everyone"**.

| Task | Title | Status | Owner | Creator | Team / project |
|---|---|---|---|---|---|
| CEO-101 | Prepare launch readiness checklist | Pending | TEST Lead | TEST CEO | Engineering / Mobile App Launch |
| CEO-104 | Test sign-in with a valid account on Android | Finished | TEST Developer | TEST Lead | Engineering / Mobile App Launch |
| CEO-105 | Verify password reset email on staging | Blocked | TEST Developer | TEST Lead | Engineering / Mobile App Launch |
| CEO-106 | RT20 Check sign-in on iPhone | Pending | TEST Developer | TEST Lead | Engineering / Mobile App Launch |
| CEO-107 | RT20 Check sign-out on Android | Pending | TEST Developer | TEST Lead | Engineering / Mobile App Launch |
| CEO-108 | RT27 Check the demo script | Pending | TEST Lead | TEST CEO | Engineering / Mobile App Launch |

Who may change a task: its owner, its creator, the lead of its team, the lead of its project, the CEO and admins. Everyone else sees the status as plain text.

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

**Not approved: always ask** (with the steps above): any change that is not in S0, creating any task, team or project, writing a comment, sending a question to GodsEye, any delete, deleting a workspace (never do this), any other change to settings or roles, signing in to Google Drive.

---

## 2. What changed since retest 34

| Item | Before (retest 34) | Now | Steps |
|---|---|---|---|
| B3 | TEST Lead chose **Blocked** on CEO-107 in the task panel and typed a reason. The task stayed **"Pending"**, with no comment and no notification. An old database rule let only the task's owner change its status. | That old rule is removed. The team lead can set the status. Expected: **Blocked**, the comment "Blocked: …", and one notification to TEST Developer. | B1, B2 |
| B4 | Not checked, because CEO-107 never became Blocked. | Setting it back to Pending works, with no reason window and no notification. | B3 |
| A1 | The task list status menu had **no arrow**. The task panel showed the arrow only under the mouse pointer. | Both show a small **down arrow** beside the status, all the time. It turns over while the menu is open. It shows **only** where you may change the task. Plain-text statuses have no arrow. | A1 to A4 |

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use one browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860**.
4. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each step, record `start` (UTC time of the click or reload) and `visible` (UTC time when the result shows), and `seconds` = `visible − start`. Classes: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. Record the date and weekday of the test day (in India time).
8. Quote screen text exactly as written. For a notification, write its title and its body. If an error message shows (a toast at the edge of the screen), quote it exactly.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the thirty-fifth retest in TEST Company: as TEST Lead I set CEO-107 to Blocked from the task panel with the reason "RT35 waiting for the test phone", then set it back to Pending. I also open status menus to look at them and close them without choosing. I do not change anything else, I do not write a comment, I do not delete anything, I do not send a question to GodsEye, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### A. The status arrow

**A1. Member, task list (account B, TEST Developer).** Open **Tasks**, choose **"Everyone"**, and open the folded finished row. For each row, record whether the status has a **down arrow** beside it. Expected: **arrow** on CEO-104, CEO-105, CEO-106 and CEO-107 (his own tasks); **no arrow, plain text** on CEO-101 and CEO-108 (TEST Lead's tasks).

**A2. Member, task panel (account B).** Open **CEO-106**. Expected: the Status value has a **down arrow**. Click the status. Expected: the menu opens and the arrow **turns over** (points up). Press **Escape**. Expected: the menu closes and the status is still **Pending**. Close the panel. Open **CEO-101**. Expected: Status is plain text, **no arrow**. Close the panel.

**A3. Team lead (account C, TEST Lead).** Open **Teams → TEST Engineering → Tasks** (it opens on "Everyone"). Expected: **every** row has a status arrow, because TEST Lead leads the team (CEO-101 and CEO-104 to CEO-108). Record any row without an arrow.

**A4. Look and line-up (accounts B and C).** In TEST Developer's task list, compare a row with an arrow and a row without one. Record whether the status words line up at the right edge or are shifted, and whether any text is cut off or overlaps. Record the window width.

### B. A lead blocks a teammate's task (approved in S0)

**B1. Block from the panel (account C, TEST Lead).** Open **CEO-107**. Click the status and choose **Blocked**. Expected: the window **"What's blocking it?"**. Type **"RT35 waiting for the test phone"** and click **"Mark blocked"**. Expected: the status shows **Blocked** and stays Blocked; the Discussion shows **"Blocked: RT35 waiting for the test phone"** by TEST Lead; **no** error message. Reload the page (⌘⇧R) and open CEO-107 again. Expected: still **Blocked**.

**B2. Who is told (accounts B, C, A, D).** TEST Developer, **Notifications**. Expected: **one** new notification: title **"TEST Lead marked CEO-107 as Blocked"**, body **"RT20 Check sign-out on Android: RT35 waiting for the test phone"**. TEST Lead, **Notifications**. Expected: **no** notification about CEO-107 (he made the change). TEST CEO and TEST Admin, **Notifications**. Expected: **no** notification about CEO-107.

**B3. Put back (account C).** In the same panel, set CEO-107 to **Pending**. Expected: **no** reason window, the status shows **Pending**, and **no** new notification for TEST Developer, TEST CEO or TEST Admin. The "Blocked: RT35 …" comment stays; that is expected. Record the final status of CEO-107 in TEST Lead's task list.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 4 lines or fewer: the test date and weekday; which rows had an arrow for TEST Developer (A1) and for TEST Lead (A3); whether CEO-107 became Blocked from the panel (B1); who got a notification (B2); and the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.** For A1 and A3: a table with task, status, arrow (yes / no). For A2 and A4: what you saw. For B1 to B3: the window text, the comment, every notification (title and body), any error message, and for each account whether a notification came.
4. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to B3:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
