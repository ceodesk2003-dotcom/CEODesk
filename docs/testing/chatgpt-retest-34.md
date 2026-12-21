# CEODesk: thirty-fourth retest, "you see your work" and who may change a task (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: (1) a plain member sees only the projects they are on; (2) only the owner, the creator, the leads, the CEO and admins can change a task; (3) "Blocked" requires a reason and tells only the leads; (4) a blocked daily report tells only the leads; (5) a new project must have a team.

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

Facts for the expected results (do not change them):

| Team | People |
|---|---|
| TEST Engineering | TEST CEO, TEST Lead (lead), TEST Developer |
| TEST Sales | TEST CEO, TEST Admin |

| Project | Team | Lead | People on it |
|---|---|---|---|
| Mobile App Launch | TEST Engineering | TEST Lead | TEST Lead, TEST Developer |
| RT23 Android beta | TEST Engineering | TEST Lead | TEST Lead |
| RT23 Pilot demo | TEST Sales | TEST CEO | TEST CEO |

| Task | Title | Status | Owner | Creator | Team / project |
|---|---|---|---|---|---|
| CEO-101 | Prepare launch readiness checklist | To do | TEST Lead | TEST CEO | Engineering / Mobile App Launch |
| CEO-102 | Identify two pilot customers … | Done | TEST Admin | TEST CEO | Sales / none |
| CEO-103 | Draft a five-minute mobile demo script … | Blocked | TEST Admin | TEST Admin | Sales / none |
| CEO-104 | Test sign-in with a valid account … | Done | TEST Developer | TEST Lead | Engineering / Mobile App Launch |
| CEO-105 | Verify password reset email on staging | Blocked | TEST Developer | TEST Lead | Engineering / Mobile App Launch |
| CEO-106 | RT20 Check sign-in on iPhone | To do | TEST Developer | TEST Lead | Engineering / Mobile App Launch |
| CEO-107 | RT20 Check sign-out on Android | To do | TEST Developer | TEST Lead | Engineering / Mobile App Launch |
| CEO-108 | RT27 Check the demo script | To do | TEST Lead | TEST CEO | Engineering / Mobile App Launch |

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

**Not approved: always ask** (with the steps above): any change that is not in S0, creating any task, team or project, sending a question to GodsEye, any delete, deleting a workspace (never do this), any other change to settings or roles, signing in to Google Drive.

---

## 2. What changed since retest 33

| Item | Before | Now | Steps |
|---|---|---|---|
| M1 | Being **in** a team showed you all of the team's projects. TEST Developer saw **Mobile App Launch and RT23 Android beta**. | A member sees only the projects they are **on** or **lead**. TEST Developer sees **only Mobile App Launch**. A team lead still sees all projects of the team they lead. | M1 to M4 |
| M2 | A team page's **Tasks** tab opened on "All" for everyone. | It opens on **"Mine"** for members, and on "All" for the team's lead, the CEO and admins. | M3, L1 |
| T1 | Anyone who could see a task could change it. | Only its **owner**, its **creator**, the **lead of its team**, the **lead of its project**, the **CEO and admins** can change it. Others see plain text and can only comment. | T1 to T3 |
| B1 | "What's blocking it?" could be left empty. The task list told nobody about Blocked or Finished; the task panel told the owner and creator. | The reason is **required**. The list and the panel do the same: they tell the owner, the creator, the team's leads and the project's lead (never the person who made the change). The notice includes the reason. | B1 to B4 |
| R1 | A blocked or at-risk daily report also told the CEO and all admins. | It tells **only** the person's team leads and the lead of each ticked project. The CEO and admins still see it on Home. | R1 to R3 |
| P1 | The CEO and admins could create a project with **"No team"**. | **"No team"** is gone. With no team: **"Choose a team."** and nothing is created. | P1 |

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use one browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860**.
4. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each step, record `start` (UTC time of the click or reload) and `visible` (UTC time when the result shows), and `seconds` = `visible − start`. Classes: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. Record the date and weekday of the test day (in India time).
8. Quote screen text exactly as written. For a notification, write its title and its body.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the thirty-fourth retest in TEST Company: (1) as TEST Developer I set CEO-106 to Blocked with the reason "RT34 waiting for the staging inbox", then back to To do; (2) as TEST Lead I set CEO-107 to Blocked with the reason "RT34 waiting for the test phone", then back to To do; (3) as TEST Developer I send (or update) today's daily report as Blocked, ticking Mobile App Launch; (4) as TEST CEO I open the New project window and try to create a project with no team (it must be refused; if it is created, I stop and tell you). I do not change anything else, I do not delete anything, I do not send a question to GodsEye, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### M. What a member sees (account B, TEST Developer)

**M1. Side menu.** Read the **Projects** list in the side menu. Expected: **Mobile App Launch** only. **Not** RT23 Android beta, **not** RT23 Pilot demo.

**M2. Search.** Press **⌘K**, type **"Android beta"**. Expected: **no** project named RT23 Android beta. Type **"Pilot demo"**. Expected: no project. Press Escape.

**M3. Team page.** Open **Teams → TEST Engineering**. Record the header from left to right. Expected projects part: **"Project Mobile App Launch"** only (retest 33 showed "Projects Mobile App Launch, RT23 Android beta" for team members). Open the **Tasks** tab. Expected: it opens on **"Mine"** and lists CEO-104 to CEO-107 (open ones grouped first, done ones as the page shows them). Switch to **"All"**. Expected: CEO-101 and CEO-104 to CEO-108. **No** CEO-102 or CEO-103.

**M4. Task list.** Open **Tasks** (the main task list) and choose **"All"**. Expected: the same tasks as M3 "All". Record the list.

### T. Who may change a task (account B, TEST Developer)

**T1. Not yours.** Open **CEO-101** (owner TEST Lead, creator TEST CEO). Expected: **Status, Assigned to, Team, Project, Due and Description show as plain text**: no menu, no field to type in. The comment box **is** there. Do not write a comment. Close the panel.

**T2. Not yours, in the list.** In the task list, look at the status of **CEO-108** (owner TEST Lead). Expected: plain text, not a menu.

**T3. Yours.** Open **CEO-106**. Expected: Status is a **menu**, and Assigned to, Team, Project and Due can be changed. Do not change anything here. Close the panel.

### B. Blocked: reason and who is told

**B1. The reason is required (account B, approved in S0).** In the task list, open the status menu of **CEO-106** and choose **Blocked**. Expected: a window **"What's blocking it?"** with the line "Your team lead is told. Everyone on the task sees it, and it goes into your daily report." Leave the field empty and click **"Mark blocked"**. Expected: the window stays open, the field gets a red line, and the text **"Write what's blocking it."** shows; the status does not change. Type **"RT34 waiting for the staging inbox"** and click **"Mark blocked"**. Expected: CEO-106 shows **Blocked**. Open CEO-106. Expected: a comment **"Blocked: RT34 waiting for the staging inbox"** by TEST Developer.

**B2. Who is told (accounts C, A, D).** In TEST Lead's window, open **Notifications**. Expected: **one** new notification: title **"TEST Developer marked CEO-106 as Blocked"**, body **"RT20 Check sign-in on iPhone: RT34 waiting for the staging inbox"**. TEST Lead is the creator, the team lead and the project lead, so only **one** notification, not three. In TEST CEO's and TEST Admin's windows, open **Notifications**. Expected: **no** notification about CEO-106.

**B3. The task panel does the same (account C, approved in S0).** In TEST Lead's window, open **CEO-107** (owner TEST Developer; TEST Lead may change it as the team lead). Expected: Status is a menu. Choose **Blocked**, type **"RT34 waiting for the test phone"**, click **"Mark blocked"**. Expected: CEO-107 shows **Blocked** and has the comment **"Blocked: RT34 waiting for the test phone"**. In TEST Developer's window, open **Notifications**. Expected: **"TEST Lead marked CEO-107 as Blocked"**, body **"RT20 Check sign-out on Android: RT34 waiting for the test phone"**. TEST Lead gets **no** notification about it (he made the change). TEST CEO and TEST Admin: **no** notification.

**B4. Put back (approved in S0).** As TEST Developer, set **CEO-106** to **To do**. As TEST Lead, set **CEO-107** to **To do**. Expected: no window asks for a reason, and **no** new notification is sent for "To do". Record the final status of CEO-106 and CEO-107. The two "Blocked: …" comments stay; that is expected.

### R. A blocked daily report tells only the leads

**R1. Send (account B, approved in S0).** As TEST Developer, open the daily report page and today's report form. If a report for today exists, the form edits it; record that. Fill: what you did **"RT34 checked the member view"**, next **"RT34 continue the test"**, blocker **"RT34 waiting for the staging inbox"**, mood **Blocked**, tick **Mobile App Launch**. Send it. Record the screen text after sending.

**R2. Who is told (accounts C, A, D).** TEST Lead, **Notifications**. Expected: a notification that starts **"TEST Developer is blocked on Mobile App Launch"**, body "RT34 waiting for the staging inbox". TEST CEO and TEST Admin, **Notifications**. Expected: **no** notification about this report (before this change, they got one).

**R3. Still visible on Home (account A).** TEST CEO, open **Home**. Expected: **"Needs you"** shows TEST Developer as blocked, with the words "RT34 waiting for the staging inbox" (as its own row or under a blocked task of TEST Developer). Record the row text.

### L. A team lead still sees the team (account C, TEST Lead)

**L1.** Open **Teams → TEST Engineering**. Expected header projects part: **"Projects Mobile App Launch, RT23 Android beta"**. Open the **Tasks** tab. Expected: it opens on **"All"**. Read the side menu **Projects** list. Expected: Mobile App Launch and RT23 Android beta.

### P. A new project needs a team (account A, TEST CEO, approved in S0)

**P1.** In the side menu, under **Projects**, click **"New project"**. Open the **Team** menu. Expected: TEST Engineering and TEST Sales; **no "No team"** choice. Close the menu without choosing. Type the name **"RT34 no team test"**. Click **"Create project"**. Expected: the window stays open, the Team field gets a red line, and **"Choose a team."** shows. No project is created. Click **"Cancel"**. Read the side menu Projects list. Expected: **no** "RT34 no team test". If the project was created, stop and follow section 1.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: the test date and weekday; TEST Developer's projects (M1) and team header (M3); whether TEST Developer could change CEO-101 (T1); who got each Blocked notification (B2, B3) and each report alert (R2); whether "RT34 no team test" was refused (P1); and the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.** For M1 to M4 and L1: the side menu Projects lists, the team headers and the task lists. For T1 to T3: which fields were plain text and which were menus or fields. For B1 to B4 and R1 to R3: every window text, comment and notification (title and body), and for each account whether a notification came.
4. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to P1:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
