# CEODesk: thirty-sixth retest, one Escape closes one layer, and status words line up (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: (1) the retest 35 failure A2: with a menu open, **one Escape** must close **only the menu**, not the panel or window around it. Check this in four places. (2) Retest 35 A4: in the task list, status words with and without an arrow end at the same edge. This is a short retest. **Nothing is saved or created.**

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

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Facts for the expected results (do not change them). The app shows "To do" as **"Pending"** and the "All" filter as **"Everyone"**.

| Task | Title | Status | Owner | TEST Developer may change it |
|---|---|---|---|---|
| CEO-101 | Prepare launch readiness checklist | Pending | TEST Lead | No (plain text) |
| CEO-106 | RT20 Check sign-in on iPhone | Pending | TEST Developer | Yes (menu with arrow) |
| CEO-107 | RT20 Check sign-out on Android | Pending | TEST Developer | Yes (menu with arrow) |
| CEO-108 | RT27 Check the demo script | Pending | TEST Lead | No (plain text) |

The menus you open are **Select** fields: a field that opens a list of choices.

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

**Not approved: always ask** (with the steps above): choosing any value in a menu, saving anything, creating any task or project, writing a comment, sending a question to GodsEye, any delete, deleting a workspace (never do this), any change to settings or roles, signing in to Google Drive.

---

## 2. What changed since retest 35

| Item | Before (retest 35) | Now | Steps |
|---|---|---|---|
| E1 | In the task panel, with the status menu open, one Escape closed the menu **and** the panel. | One Escape closes **only the menu**. The next Escape closes the panel. | E1 |
| E2 | Retest 34: in the **New project** window, Escape on the Team menu closed the **whole window**. | One Escape closes only the menu. The next Escape closes the window. | E4 |
| E3 | The same problem could happen in the **New task** window and the **Owner, team and project** window. | Same fix in both. | E2, E3 |
| L1 | In the task list, a status with an arrow ended about **16 px left** of a plain status. | Plain statuses keep the same space on the right. All status **words** end at the same edge; the arrows sit after them. | L1 |

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use one browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860**. Record the real size.
4. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each step, record `start` (UTC time of the key press or click) and `visible` (UTC time when the result shows), and `seconds` = `visible − start`. Classes: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. Record the date and weekday of the test day (in India time).
8. **Press Escape one time per check, and wait 1 s before you look.** Do not press it twice quickly. Before each Escape, make sure the menu is open (its list of choices shows). Never choose a value: if a value is chosen by mistake, stop and follow section 1.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the thirty-sixth retest in TEST Company: as TEST Developer and as TEST CEO I open menus and windows (the task panel, New task, "Owner, team and project", New project) and close them with Escape, without choosing any value. I do not save, create or change anything, I do not write a comment, I do not delete anything, I do not send a question to GodsEye, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### E. One Escape closes one layer

**E1. Task panel (account B, TEST Developer).** Open **Tasks** and open **CEO-106**. Click the **Status** value. Expected: the list of statuses shows and the arrow points up. Press **Escape** once. Expected: the list closes, the arrow points down, **the panel stays open**, and the status is still **Pending**. Press **Escape** once more. Expected: **the panel closes** and the task list shows.

**E2. New task window (account B).** Open the **New task** window (the **"New task"** button at the top right, or its shortcut). Open one menu in the window, for example **Team** or the owner field. Expected: its list shows. Press **Escape** once. Expected: the list closes and **the New task window stays open**. Record the menu you used. Press **Escape** once more. Expected: the window closes. **No task is created.** If the window asks to keep a draft, record the text and choose the option that does not save.

**E3. "Owner, team and project" window (account B).** Open **CEO-106**. Click **"Assigned to"**. Expected: the window for owner, team and project opens. Open its **Team** menu. Expected: the list shows. Press **Escape** once. Expected: the list closes and **the window stays open**. Press **Escape** once more. Expected: the window closes and **the task panel stays open**. Press **Escape** once more. Expected: the panel closes. **Nothing is saved**: CEO-106 still has owner TEST Developer, team TEST Engineering, project Mobile App Launch.

**E4. New project window (account A, TEST CEO).** In the side menu under **Projects**, click **"New project"**. Open the **Team** menu. Expected: TEST Engineering and TEST Sales show. Press **Escape** once. Expected: the list closes and **the New project window stays open**. Press **Escape** once more. Expected: the window closes. **No project is created**: the side menu Projects list is unchanged.

### L. Status words line up (account B, TEST Developer)

**L1.** Open **Tasks** and choose **"Everyone"**. Compare the status of **CEO-101** and **CEO-108** (plain text, no arrow) with **CEO-106** and **CEO-107** (arrow). Expected: the **last letter of each "Pending"** is at the same horizontal position, within 2 px; on CEO-106 and CEO-107 the arrow is to the right of the word. Record the measured positions or the difference in px. Record any text that is cut off or overlaps.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 3 lines or fewer: the test date and weekday; for E1 to E4, whether the first Escape closed only the menu; the L1 difference in px; and the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.** For E1 to E4: a table with the place, the menu used, what showed after the first Escape, and what showed after the second (and third, for E3). For L1: the positions or the difference in px, and the window size.
4. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to L1:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
