# CEODesk: twenty-sixth retest, Home search speed and "who" searches (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the search box on Home. Only the problems found in retest 25: "who leads engineering", the slow first search, and the team and project in the new task window. All steps give a result in seconds.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company | Has "Ask GodsEye" |
|---|---|---|---|
| A | TEST CEO | Master admin, in TEST Engineering and TEST Sales | Yes |
| C | TEST Lead | **Team lead** of TEST Engineering | Yes |
| D | TEST Developer | Member of TEST Engineering | **No** |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Facts for the expected results (do not change them):

- TEST Engineering: TEST CEO, TEST Lead (**lead**), TEST Developer.
- TEST Sales: TEST CEO, TEST Admin. **No lead.**
- Mobile App Launch (project of TEST Engineering): TEST Lead (**lead**), TEST Developer.
- CEO-105 "Verify password reset email on staging" is **Blocked**, owner TEST Developer.
- Projects: Mobile App Launch, RT23 Pilot demo, RT23 Android beta.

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

**Not approved: always ask** (with the steps above): any change that is not in S0, creating a task, team or project, sending a question to GodsEye, any delete (also chat history), deleting a workspace (never do this), any change to settings or roles, signing in to Google Drive.

---

## 2. What changed since retest 25

| Item | Before (retest 25) | Now | Steps |
|---|---|---|---|
| G1 | "who leads engineering" showed only "Ask GodsEye" (first try), or "Ask GodsEye" for 1 s and then People (second try). | "who leads …", "who runs …", "who is in …", "who works on …" with a team or project name show the **People** list **at once**, and it does not change. | H1 to H4 |
| G2 | The first search after the page loaded took 4.9 s (TEST CEO) and 6.2 s (TEST Developer). | Home prepares the search when it opens. The first search must be about as fast as the later ones. If the AI is slow, Home shows its own answer after at most about 3 s. | F1 to F3 |
| G3 | "add task: update the pilot customer list" opened the task window with project **RT23 Pilot demo** (from the one word "pilot"). | A team or project is set **only when its whole name** is in the words. | H5, H6 |

The rules of the earlier retests stay: Home shows only widgets with fixed names ("Tasks", "Reports", "People", "Projects", "Teams"), controls (such as `Blocked ×`), rows, short empty lines ("No tasks") and buttons. **Any other sentence is a Fail.**

---

## 3. Rules and time

1. Use one browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
2. Use a window that is **1440 × 860**.
3. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
4. For each search step, record `start` (UTC time when you finish typing), `visible` (UTC time when the widgets stop changing) and `seconds` = `visible − start`. Classes: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s.
5. **Watch each search for 3 seconds after it first shows.** If the widgets, controls or rows change in that time, record both states and the time of the change. For the steps marked **(no change)**, any change is a Fail.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. Record the date and weekday of the test day (in India time).
8. To start each search: click the Home search box, select all text (⌘A), type the words given in the step **exactly**. Do not press Enter unless the step says so.
9. For every step, write all text you see under the search box, from top to bottom, word for word.
10. To leave a search, press **Escape** in the box.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the twenty-sixth retest in TEST Company: (1) I reload the app and type searches on Home as TEST CEO, TEST Lead and TEST Developer; (2) I open the "New task" window from Home twice and close it without creating anything. I do not send a question to GodsEye, I do not create, change or delete anything, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### F. The first search after a reload (do these first, one account at a time)

For each of F1 to F3: open the app on Home, reload the tab (⌘⇧R), **wait until Home has fully shown (the greeting and the lists under it), then wait 5 more seconds**. Then type the search. This is the first search of this page load.

**F1. TEST CEO (account A).** Type `who leads engineering`. Expected **(no change)**: "People" with `TEST Engineering ×` and `Leads ×`; one row, **TEST Lead**. **Never** an "Ask GodsEye" button, also not for a moment. Record the seconds.

**F2. TEST Developer (account D).** Type `why is CEO-105 blocked?`. Expected: **no** "Ask GodsEye" button; records instead (in retest 25: "Tasks" with the row CEO-105). Record the seconds. Expected: less than 3 s (in retest 25: 6.2 s).

**F3. TEST Lead (account C).** Type `blokced taks`. Expected: "Tasks", `Blocked ×`, the blocked tasks TEST Lead can see (in retest 25 TEST Lead's Tasks page showed CEO-105 as the only blocked task). Record the seconds. Expected: less than 3 s.

### H. Home search (account A, TEST CEO)

**H1. Who leads, again.** Type `who leads engineering`. Expected **(no change)**: as in F1. Press **Enter**. Expected: the **TEST Engineering** team page opens on its **People** tab. Go back to Home.

**H2. Who is in.** Type `who is in TEST Sales`. Expected **(no change)**: "People" with `TEST Sales ×`; rows TEST CEO and TEST Admin. No `Leads ×` control.

**H3. Who works on.** Type `who works on Mobile App Launch`. Expected **(no change)**: "People" with `Mobile App Launch ×`; rows TEST Lead and TEST Developer.

**H4. Who runs, with a question mark.** Type `who runs engineering?`. Expected **(no change)**: "People" with `TEST Engineering ×` and `Leads ×`; row TEST Lead. No "Ask GodsEye" button.

**H5. No project from one word.** Type `add task: update the pilot customer list`. Expected: one button **"New task"**. Click it. Expected: the window opens as a **task**, title **"Update the pilot customer list"**, **Project: none** (not RT23 Pilot demo). Record the team and the project that the window shows. Close the window **without** creating.

**H6. A project by its whole name.** Type `add task: fix login in Mobile App Launch`. Expected: one button **"New task"**. Click it. Expected: title **"Fix login in Mobile App Launch"**, Project **Mobile App Launch**. Record the team, the project and the title. Close the window **without** creating.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: the test date and weekday, whether any "who" search showed "Ask GodsEye" (G1), the seconds of F1, F2 and F3 (G2), the project in H5 and H6 (G3), and the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.** For every step: all text under the search box, top to bottom, word for word. For H5 and H6: every field of the task window.
4. **Changes after first show.** Each step where the widgets changed in the 3 seconds after they first showed: what showed first, what showed after, and the times.
5. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
6. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
7. **Full step record.** One row for each step of S0 to H6:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
