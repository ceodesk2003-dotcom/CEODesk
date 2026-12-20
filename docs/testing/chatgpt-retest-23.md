# CEODesk: twenty-third retest, one Teams list and new projects (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the new side menu (one "Teams" list, built like "Projects", with "+ New team" and "+ New project" rows), and who is in a new project. If the test day is 20 December or later, also the checks that need a new day. All steps give a result in seconds or minutes.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company | Can create |
|---|---|---|---|
| A | TEST CEO | Master admin | Teams and projects |
| B | TEST Admin | Admin, member of TEST Sales | Teams and projects |
| C | TEST Lead | **Team lead** of TEST Engineering | Projects in TEST Engineering only |
| D | TEST Developer | Member of TEST Engineering | Neither |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Facts for the expected results (do not change them):

| Person | Teams they are in | Projects they are on (before this test) |
|---|---|---|
| TEST CEO | TEST Engineering, TEST Sales | none |
| TEST Admin | TEST Sales | none |
| TEST Lead | TEST Engineering (lead) | Mobile App Launch |
| TEST Developer | TEST Engineering | Mobile App Launch |

TEST Engineering’s lead is TEST Lead. TEST Sales has **no** lead.

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, a sign-in, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user’s answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4). Do not do the steps before the answer.

**Not approved: always ask** (with the steps above): any change that is not in S0, any delete (also chat history), deleting a workspace (never do this), any change to settings or roles, **creating a team**, signing in to Google Drive.

---

## 2. What changed

| Item | Before | Now | Steps |
|---|---|---|---|
| T1 | The side menu had **"Teams"** (a page) and a separate group **"Your teams"**. | One **"Teams"** list, built like "Projects": the heading opens and closes the list of **the teams you are in**. No "Your teams" heading. No "All teams" row. | A1, B1, C1, D1 |
| T2 | Lists started closed. | **Teams and Projects start open.** If you close one, the app remembers it on this browser (also after a reload). | A2 |
| T3 | "New project" and "New team" showed in the side menu only before the first one existed. | **"+ New team"** is always the last row of Teams for admins and up. **"+ New project"** is always the last row of Projects for people who can create projects. Others do not see them. The rows open the window on the page you are on. | A3, B1, C1, D1 |
| T4 | The creator of a project was not on it unless they were the lead. | In "New project", **you start in People as "You"**. You can take yourself off before you create it. **The lead has no ×**: the lead is always on the project, so the name shows "lead" and cannot be removed. | P1 to P4 |
| T5 | — | The Teams page (every team) has no side-menu link now. It opens with **⌘G** or from Search. Its title is "Teams". | A4 |

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use one browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860**, except in A5 (phone width).
4. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each step, record `start` (UTC time of your action), `visible` (UTC time when the expected result is complete) and `seconds` = `visible − start`. Classes: Fast less than 2 s, Acceptable 2 to 5 s, Slow 5 to 15 s, Too slow more than 15 s.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. Record the date and weekday of the test day (in India time).
8. Write every name you type with the prefix **RT23**, as given in the steps.
9. Quote screen text exactly as written. For the side menu, write the rows from top to bottom.
10. If your tools cannot see the first 2 seconds after a reload, write "Unverified: first 2 s not seen" for that part. That is not a Fail.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the twenty-third retest in TEST Company: (1) as TEST CEO I create two projects, "RT23 Pilot demo" in TEST Sales and "RT23 Android beta" in TEST Engineering (with TEST Lead as lead, and I take myself off it); (2) as TEST Lead I open the "New project" window and close it without creating; (3) I open and close the side-menu lists, and I open the "New team" window and close it without creating a team. I do not delete anything and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### A. Side menu (account A, TEST CEO)

**A1. One Teams list.** Open Home. Write the side menu rows from top to bottom. Expected:
- **No** heading "Your teams" anywhere.
- One **"Teams"** heading, open, with **TEST Engineering** and **TEST Sales** under it, then **"+ New team"**.
- **"Projects"**, open. No project under it (TEST CEO is on none), then **"+ New project"**.
- No row "All teams".
- The "+" rows look like actions (a "+" in front and a small gap above), not like a team or a project called "New team".

**A2. Open, close, remember.** Click the **Teams** heading. Expected: the list closes; if a team has new messages, the heading shows the total. Reload (⌘⇧R). Expected: Teams is **still closed**, and Projects is still open. Click Teams again: it opens. Reload: it stays open.

**A3. New team from the side menu.** Click **"+ New team"**. Expected: the "New team" window opens on the page you are on, with the button "Create team". Close it (Cancel or Escape). Expected: no new team.

**A4. The Teams page.** Press **⌘G**. Expected: the page with every team opens; its title is **"Teams"**; the top right has "New team". Also open Search, type `Teams`, and open the result. Expected: the same page. Record both.

**A5. Phone width.** Make the window **390 wide** (or use the browser’s phone view). Open the menu. Expected: a small "Teams" heading, then TEST Engineering, TEST Sales, then "+ New team"; the same for Projects with "+ New project". Close the menu. Set the window back to 1440 × 860.

### P. A new project (account A, TEST CEO)

**P1. You start in People.** Click **"+ New project"** in the side menu. Expected: the "New project" window opens on the page you are on. Under People: **"You"**. Select team **TEST Sales**. Expected: Lead stays **"You"** (TEST Sales has no lead), and People shows **"You lead"**, with **no ×** after it.

**P2. Create with you as lead.** Type the name `RT23 Pilot demo`. Click **"Create project"**. Expected: the project page of RT23 Pilot demo opens. In the side menu, under Projects: **RT23 Pilot demo**. On the project’s People: TEST CEO, as lead.

**P3. Someone else leads; take yourself off.** Click **"+ New project"** again. Select team **TEST Engineering**. Expected: Lead changes to **TEST Lead** by itself. People shows **"You ×"** and **"TEST Lead lead"** (TEST Lead has no ×). Click the **×** after "You". Expected: "You" goes away. Type the name `RT23 Android beta`. Click "Create project". Expected:
- The project page of RT23 Android beta opens. Its People: **TEST Lead only** (not TEST CEO).
- In TEST CEO’s side menu, under Projects: **only RT23 Pilot demo** (not RT23 Android beta).

**P4. Put yourself back (no save).** Click "+ New project". Select TEST Engineering, click × after "You", then open "Add a person". Expected: **TEST CEO** is in the list (you can add yourself back), although the list shows only TEST Engineering’s people. Then change Lead to **"You"**. Expected: People shows "You lead" again. Close the window **without** creating.

### C. Team lead (account C, TEST Lead)

**C1. Lead’s side menu, and a live update.** Look at the side menu (do not reload). Expected:
- Teams: **TEST Engineering** only. **No "+ New team".**
- Projects: **Mobile App Launch** and **RT23 Android beta** (from P3, shown without a reload), then **"+ New project"**.

Record whether RT23 Android beta showed without a reload, and after how long.

**C2. Lead’s new project window.** Click "+ New project". Expected: Team is **TEST Engineering** (the only team TEST Lead may create projects in), Lead is **"You"**, People shows **"You lead"** with no ×. Close the window **without** creating.

### B. Admin (account B, TEST Admin)

**B1.** Look at the side menu. Expected:
- Teams: **TEST Sales**, then **"+ New team"**.
- Projects: no project (TEST Admin is on none; RT23 Pilot demo has only TEST CEO), then **"+ New project"**.
- No "Your teams" heading.

### D. Member (account D, TEST Developer)

**D1.** Look at the side menu. Expected:
- Teams: **TEST Engineering**. **No "+ New team".**
- Projects: **Mobile App Launch** only (TEST Developer is not on the RT23 projects). **No "+ New project".**
- No "Your teams" heading.

Press **⌘G**. Expected: the TEST Engineering team page opens (a member has no page with every team).

### N. New-day checks (account A, TEST CEO). Only on 20 December or later.

On 19 December, write "Unverified: needs 20 December" for N1 and N2.

**N1. Briefing.** On Home, read the text under "Hi …,". Expected: it is about 19 December; it names the TEST Developer blocker (CEO-105) **once** and the TEST Admin blocker (CEO-103) **once**; it says nothing that is not in the app. Record the full text.

**N2. Today.** Expected on 20 December: three plans from the 19 December updates: TEST Lead "Review Android results and finish the readiness checklist.", TEST Developer "Verify the reset email.", TEST Admin "RT20 Send the demo script draft". On a later day, record what shows and the day it says.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: the test date and weekday, whether there is one Teams list (T1), whether the "+" rows show for the right people (T3), whether the creator starts in People and can take themself off (T4), and the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Side menus.** For A1, A5, C1, B1 and D1: the rows from top to bottom.
4. **Screen text.** For P1, P3, C2, N1 and N2: the exact text you saw.
5. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
6. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
7. **Full step record.** One row for each step of S0 to N2:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
