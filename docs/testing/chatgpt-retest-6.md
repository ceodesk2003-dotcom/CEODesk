# CEODesk: sixth retest, setup locks after a reload (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the fixes made after the report `CEODesk-Fifth-Retest.md`, and the steps of that test that were not done. All steps give a result in seconds or minutes.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result. Where a query is given, compare the database too. Use only `select` queries.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Used for |
|---|---|---|
| A | TEST CEO | Owner of the test workspaces |
| B | TEST Admin | Regression check in TEST Company |
| C | TEST Lead | Regression check in TEST Company |

| Workspace | Id | State at the start |
|---|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` | Existing workspace. Do not change it. |
| TEST Lock Company | `[WS3]` = `3addac7e-0a99-45ba-9845-c279fef22f52` | From the last test. Setup done: 1 team, 1 task (TEST Lock task), 1 pending invite. |
| TEST Gate Company | `[WS4]` = its id (you get it in Y2.2) | You make it in Y2. |

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, a sign-in, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user’s answer. Do not continue that step before the answer.

**Already approved by the user** (do these without asking):

- Delete the task **TEST Lock task** in TEST Lock Company (Y1.1).
- Make the new workspace **TEST Gate Company** (Y2.1).
- Send one member invite from TEST Gate Company to the email of account D (Y4.1). D does not need to accept it.
- Make the team **TEST Gate Team** and the task **TEST Gate task** in TEST Gate Company (Y4.2, Y4.4).

**Not approved: always ask** (with the steps above): delete a workspace, delete or change anything in TEST Company, any other delete.

---

## 2. What changed since the last test

| Fix | Problem in the last test | Step IDs in the last test | Change |
|---|---|---|---|
| M1 | After a full page load with `?view=teams`, `?view=eod`, `?view=godseye` or `?view=channels`, the locked page showed for about 0.3 s before Home. At step 3, `?view=godseye` did the same. | X4.1, X4.2, X4.3, X4.5, X5.6 | **Cause:** after a reload, the app knew the workspace a moment before it knew the person’s role. During that moment it treated the owner as a member, and members have nothing locked. **Change:** the app now waits until the role is known. During the wait, Home shows only "Hi {name}," and a small nav. If the role never arrives, the wait stops after 5 seconds. |
| M2 | The "Keyboard shortcuts" window listed Notifications, Tasks, Teams and Reports at step 1. | X2.6 | The window now lists only places that are open. |

Not done in the last test: X6 (done stays done after the last task is deleted) and X7 (regression). They are Y1 and Y5 here.

**The setup steps (same as before):**

| Step | Button on Home | Places in the nav | Shortcuts window "Go to" list |
|---|---|---|---|
| 1 of 3 | Invite your team | Search, Home, Docs | Home, Docs |
| 2 of 3 | Create a team | + Teams | Home, Teams, Docs |
| 3 of 3 | Add a task | + Tasks, Projects, Channels, Reports, Notifications | All except Ask GodsEye |
| Done | (normal Home) | + Ask GodsEye | All |

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once. This loads the new version.
2. Use **one browser profile for account A** for the whole test.
3. Do not type into the database. Use only `select` queries. Do not read the table `google_drive_connections`. Do not copy invitation tokens.
4. **Snapshots.** For "never shown" checks, take accessibility snapshots as fast as your tools allow, for 4 seconds after the action. Record the number of snapshots and the largest gap between two snapshots, in ms.
5. **Grading of a "never shown" check:**

   | Result | When |
   |---|---|
   | Fail | A locked page shows in any snapshot (its heading, its empty-state text, or its input). Record the time and the text. |
   | Pass | No locked page in any snapshot, and the largest gap is 500 ms or less. |
   | Unverified | No locked page seen, but the largest gap is more than 500 ms. |

6. For each step, record `start` (UTC time of your action), `visible` (UTC time when the expected result is complete) and `seconds` = `visible − start`. Classes: Fast less than 2 s, Acceptable 2 to 5 s, Slow 5 to 15 s, Too slow more than 15 s.
7. On Windows and Linux, use Ctrl instead of ⌘.

Locked-page texts to look for (any of these in a snapshot at a locked step is a Fail):

| Place | Texts |
|---|---|
| Teams | "You’re not in a team yet", "No teams yet", "Create the first team" |
| Reports | "Reports", "This week" (as a page heading) |
| GodsEye | "GodsEye is available to the master admin", the GodsEye question box |
| Channels | "Channels appear here once you’re in a team", a channel heading |
| Tasks | "Tasks" (as a page heading), the task list |
| Notifications | "Notifications" (as a page heading) |

---

## 4. Steps

### Y0. Start

| ID | Account | Action | Expected result |
|---|---|---|---|
| Y0.1 | — | Run the query below. | `[WS3]`: 1 team, 1 task, 1 pending invite. |

```sql
select
  (select count(*) from departments where workspace_id = '[WS3]') as teams,
  (select count(*) from issues where workspace_id = '[WS3]') as tasks,
  (select string_agg(status, ', ') from workspace_invitations where workspace_id = '[WS3]') as invitations;
```

### Y1. Done stays done (finishes X6 of the last test)

| ID | Account | Action | Expected result |
|---|---|---|---|
| Y1.1 | A | Open TEST Lock Company. Open Tasks. Open TEST Lock task. Delete it (approved). **Do not reload.** | The task is deleted. |
| Y1.2 | A | Look at the nav. Go to Home. Do not reload. | Ask GodsEye stays in the nav. All places stay in the nav. Home does **not** show "Add a task" or "Step 3 of 3". |
| Y1.3 | A | Press ⌘E. | Ask GodsEye opens. |
| Y1.4 | A | Press ⌘/. Read the list. Close it. | The list has all places, including Ask GodsEye, New task and Report an error. |
| Y1.5 | A | Reload. Look at the nav and Home. | Same as Y1.2. |
| Y1.6 | — | Run the Y0 query again. | 1 team, 0 tasks, 1 pending invite. |

### Y2. New workspace, step 1

| ID | Account | Action | Expected result |
|---|---|---|---|
| Y2.1 | A | Open "Switch workspace" → "Create another workspace". Make **TEST Gate Company** (approved). | Home opens with "Welcome to TEST Gate Company. …", then "Invite your team" and "Step 1 of 3". The nav has only Search, Home and Docs. |
| Y2.2 | — | Run the query below. Record the `id` as `[WS4]`. | 1 row. 1 member, 0 teams, 0 tasks, 0 invitations. |
| Y2.3 | A | Press ⌘/. Read the list. Close it. (M2) | "Go to" has only Home and Docs. There is no "Create" group (no New task, no Report an error). The "Anywhere" group has Search and Show these shortcuts. Record the full list. |

```sql
select w.id,
  (select count(*) from workspace_members m where m.workspace_id = w.id) as members,
  (select count(*) from departments d where d.workspace_id = w.id) as teams,
  (select count(*) from issues i where i.workspace_id = w.id) as tasks,
  (select count(*) from workspace_invitations v where v.workspace_id = w.id) as invitations
from workspaces w
where w.name = 'TEST Gate Company';
```

### Y3. Direct addresses after a full load, step 1 (M1)

For each row: type the full address in the address bar of the **same tab** and press Enter. This is a full page load. Start the snapshots when you press Enter. Use the locked-page texts in section 3.

| ID | Account | Action | Expected result |
|---|---|---|---|
| Y3.1 | A | `http://localhost:3000/workspace/[WS4]?view=teams` | No Teams text in any snapshot. First only "Hi TEST," (and a small nav), then the step 1 message. At the end, the address has `?view=home` (or no `view`). |
| Y3.2 | A | `…?view=eod` | No Reports page in any snapshot. Same as Y3.1. |
| Y3.3 | A | `…?view=godseye` | No GodsEye text in any snapshot, and **not** the notice "GodsEye is available to the master admin…". Same as Y3.1. |
| Y3.4 | A | `…?view=channels` | No Channels text in any snapshot. Same as Y3.1. |
| Y3.5 | A | `…?view=issues` | No Tasks page in any snapshot. Same as Y3.1. |
| Y3.6 | A | `…?view=notifications` | No Notifications page in any snapshot. Same as Y3.1. |
| Y3.7 | A | Repeat Y3.1 to Y3.4 once more. | Same results. |
| Y3.8 | A | `…?view=documents` | Docs opens. It is not sent to Home. (A short "Hi TEST," first is allowed.) |
| Y3.9 | A | `…?view=home`. Take snapshots for 4 s. | Before the step 1 message, no other message shows. In no snapshot is "You’re set" or "Before you finish today". |

### Y4. Step 2 and step 3

| ID | Account | Action | Expected result |
|---|---|---|---|
| Y4.1 | A | On Home, click "Invite your team". Invite the email of account D as a member (approved). Send. | Step 2 message, "Create a team", "Step 2 of 3". Teams is in the nav. |
| Y4.2 | A | Press ⌘/. Read the list. Close it. Then click "Create a team" on Home. Make **TEST Gate Team** (approved). | The ⌘/ list at step 2: "Go to" has Home, Teams and Docs only; no "Create" group. After the team: Home shows "TEST Gate Team is ready. …", "Add a task", "Step 3 of 3". |
| Y4.3 | A | Load `…?view=godseye` in the address bar (full load). Snapshots for 4 s. Then press ⌘/ and read the list. | No GodsEye text in any snapshot, and not the "available to the master admin" notice. Home shows step 3. The ⌘/ list has Notifications, Tasks, Teams, Projects, Reports, Docs, New task and Report an error, but **not** Ask GodsEye. |
| Y4.4 | A | Load `…?view=eod` (full load). | Reports opens (it is open at step 3). A short "Hi TEST," first is allowed. Record the seconds to Reports. |
| Y4.5 | A | Go to Home. Click "Add a task". Make **TEST Gate task**, owner TEST CEO, team TEST Gate Team (approved). Save. | The task is saved. Ask GodsEye is now in the nav. |
| Y4.6 | A | Load `…?view=godseye` (full load). | Ask GodsEye opens. Record the seconds. |

### Y5. Regression in TEST Company (finishes X7 of the last test)

| ID | Account | Action | Expected result |
|---|---|---|---|
| Y5.1 | A | Switch to TEST Company. Press ⌘G, ⌘J, ⌘E, ⌘I one after the other. | Each opens its page (a team, Reports, Ask GodsEye, Tasks). No step message on Home. |
| Y5.2 | A | Open Search. Then ⌘/. | All places are in Search and in the shortcut list. |
| Y5.3 | A | Load `http://localhost:3000/workspace/[WS]?view=eod` (full load). | Reports opens by itself. A short "Hi TEST," first is allowed. Record the seconds to Reports. It must be less than 6 s. |
| Y5.4 | C | Sign in as C. If you need the user for the sign-in, follow section 1. Load `…/workspace/[WS]?view=teams`. | The team page opens. It is not sent to Home. Record the seconds. |
| Y5.5 | C | Load `…/workspace/[WS]?view=godseye`. | Ask GodsEye opens for the lead. Record the seconds. |
| Y5.6 | B | In a new private window (no saved app state), sign in as B (follow section 1 if you need the user). Load `…/workspace/[WS]?view=eod`. Take snapshots for 6 s from the first app frame (not the Google sign-in). | A short "Hi TEST," and a small nav are allowed first. Then Reports opens by itself, without a click, and the nav shows all places. Record the seconds from the first app frame to Reports. After Reports opens, the nav does not lose places. |
| Y5.7 | B | In the same private window, load `…/workspace/[WS]?view=issues`. | Same as Y5.6, with Tasks. |

### Y6. Clean up

| ID | Account | Action | Expected result |
|---|---|---|---|
| Y6.1 | User | **Follow section 1.** Bring the ChatGPT window to the front and write: "Action needed: Y6.1. Please sign in as TEST CEO and delete two workspaces: TEST Lock Company and TEST Gate Company (People → Delete workspace). Tell me when it is done." Wait for the answer. Record the time that the user gives. | Both workspaces are deleted. |
| Y6.2 | — | Run the query below with `[WS3]`, then with `[WS4]`. | All counts are 0 for both. |

```sql
select
  (select count(*) from workspaces where id = '[ID]') as workspaces,
  (select count(*) from workspace_members where workspace_id = '[ID]') as members,
  (select count(*) from departments where workspace_id = '[ID]') as teams,
  (select count(*) from issues where workspace_id = '[ID]') as tasks,
  (select count(*) from eod_reports where workspace_id = '[ID]') as reports,
  (select count(*) from workspace_invitations where workspace_id = '[ID]') as invitations;
```

---

## 5. Notes for the test

- A short "Hi TEST," with a small nav, before the real page, is the intended loading state. It is not a failure.
- If the app shows only "Hi TEST," for more than 6 seconds, record it as a new problem, with the seconds.
- Projects is a list in the nav, not a page. This is intended.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: if M1, M2 and "done stays done" work, the most important open problem, and the counts (Pass / Fail / Unverified / Pending).
2. **Results by fix.**

   | Fix | Result (Fixed / Partly fixed / Not fixed / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Lock table.** One row for each address in Y3 and Y4.3:

   | Step | Setup step | Address | Snapshots | Largest gap ms | Locked page seen (Yes / No) | Seconds of "Hi TEST," only | Final screen and address |
   |---|---|---|---|---|---|---|---|

4. **Shortcut lists.** The full ⌘/ lists from Y1.4, Y2.3, Y4.2, Y4.3 and Y5.2.
5. **Regression.** The results of Y5, with the seconds of Y5.3 to Y5.7.
6. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
7. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
8. **Full step record.** One row for each step of Y0 to Y6:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
