# CEODesk: fifth retest, setup locks (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the fixes made after the report `CEODesk-Fourth-Retest.md`. All steps give a result in seconds or minutes.

---

## 0. Your task

1. Finish the clean-up of the last test (X0).
2. Make a new workspace with account A. Do the steps in section 4 in the given order.
3. For each step, compare the screen with the expected result. Where a query is given, compare the database too. Use only `select` queries.
4. Record the time of each step (section 3).
5. At the end, write one report in the format of section 6.

| Account | Name in the app | Used for |
|---|---|---|
| A | TEST CEO | Makes and sets up the new workspace |
| B | TEST Admin | Regression check in TEST Company |
| C | TEST Lead | Regression check in TEST Company |
| D | TEST Developer | Gets an invite (D does not need to accept it) |

Existing workspace: **TEST Company**, `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc`.
Workspace of the last test: **TEST Setup Company**, `[OLD]` = `b7d1c51a-f940-4ef4-877d-a02e878d215d`.
New workspace (you make it in X1): **TEST Lock Company**, `[WS3]` = its id (you get it in X1.4).

---

## 1. What changed since the last test

| Fix | Problem in the last test | Step IDs in the last test | Change |
|---|---|---|---|
| L1 | ⌘G opened the locked team screen. After that, ⌘J and ⌘E also opened Reports and GodsEye. | V2.2 | The lock now works at the moment the screen is drawn. A locked place is never drawn. Home is drawn instead. |
| L2 | `?view=teams`, `?view=eod` and `?view=godseye` showed the locked page for 1 to 2 seconds before Home. | V2.3 | Same as L1. A new owner sees Home from the first frame. |
| L3 | After the owner deleted the last task, Home showed "Step 3 of 3" again, and Ask GodsEye left the nav, until a reload. | V7.2 | The open page now remembers "setup done" immediately. |
| L4 | During loading, the page text briefly said "You’re set" before the welcome message. | V1.1, V1.5 | While the steps are not known, Home shows only "Hi {name}," and nothing below it. |
| L5 | Search listed locked places (a note, not a failure). | V2.1 | Locked places are not in Search. Their keyboard shortcuts do nothing, and the browser does not act on them either (for example, ⌘P does not open the Print window). "New task" and "Report an error" are not in Search before Tasks opens. The "Keyboard shortcuts" window does not list them. |

Not changed: Projects is a list in the nav, not a page (V5.4 in the last test). This is the intended design. Do not record it as a failure.

**The setup steps (same as the last test):**

| Step | Button on Home | Places in the nav |
|---|---|---|
| 1 of 3 | Invite your team | Search, Home, Docs |
| 2 of 3 | Create a team | + Teams |
| 3 of 3 | Add a task | + Tasks, Projects, Channels, Reports, Notifications |
| Done | (normal Home) | + Ask GodsEye |

---

## 2. Rules

1. Before the first step, reload every open browser tab of the app once. This loads the new version.
2. Use **one browser profile for account A** for the whole test.
3. Do not type into the database. Use only `select` queries. Do not read the table `google_drive_connections`. Do not copy invitation tokens.
4. Do not delete a workspace yourself. In X0 and X8, the user deletes the workspace. You only check the result.
5. For "never drawn" checks, take accessibility snapshots as fast as you can (at least every 200 ms) for 3 seconds after the action. Record every heading and main text that you see. If a locked page shows in any snapshot, the step fails.
6. On Windows and Linux, use Ctrl instead of ⌘.

---

## 3. How to record time

For each step, record:

| Field | How to get it |
|---|---|
| `start` | The UTC time of your action (key press, click, reload). |
| `visible` | The UTC time when the expected result is complete on the screen. |
| `seconds` | `visible − start`. |

Classes: Fast less than 2 s, Acceptable 2 to 5 s, Slow 5 to 15 s, Too slow more than 15 s.

---

## 4. Steps

### X0. Clean up the last test

| ID | Account | Action | Expected result |
|---|---|---|---|
| X0.1 | — | Run the query below. | If `workspaces` = 0, the user already deleted TEST Setup Company. Go to X0.3. If it is 1, do X0.2. |
| X0.2 | User | **Stop. Ask the user to do this step.** The user signs in as A, opens TEST Setup Company → People → "Delete workspace", and confirms. Wait until the user says that it is done. | The workspace is deleted. |
| X0.3 | — | Run the query below again. | All counts are 0. (This closes V10 of the last test.) |

```sql
select
  (select count(*) from workspaces where id = '[OLD]') as workspaces,
  (select count(*) from workspace_members where workspace_id = '[OLD]') as members,
  (select count(*) from departments where workspace_id = '[OLD]') as teams,
  (select count(*) from issues where workspace_id = '[OLD]') as tasks,
  (select count(*) from eod_reports where workspace_id = '[OLD]') as reports,
  (select count(*) from workspace_invitations where workspace_id = '[OLD]') as invitations;
```

### X1. New workspace, loading state (L4)

| ID | Account | Action | Expected result |
|---|---|---|---|
| X1.1 | A | Open "Switch workspace" → "Create another workspace". Make **TEST Lock Company**. Start the fast snapshots (rule 5) at the last click. | Home opens. In **no** snapshot does the text "You’re set" show. The first message is "Welcome to TEST Lock Company. …". "Invite your team" and "Step 1 of 3" appear after the message. |
| X1.2 | A | Reload the page. Take fast snapshots for 3 s. | In no snapshot does "You’re set" or "Before you finish today" show. Before the welcome message, only "Hi TEST," (and the nav) shows. The welcome message and the button show at once (no typing). |
| X1.3 | A | Reload 2 more times, with the same snapshots. | Same as X1.2 each time. |
| X1.4 | — | Run the query below. Record the `id` as `[WS3]`. | 1 row. 1 member, 0 teams, 0 tasks, 0 invitations. |

```sql
select w.id,
  (select count(*) from workspace_members m where m.workspace_id = w.id) as members,
  (select count(*) from departments d where d.workspace_id = w.id) as teams,
  (select count(*) from issues i where i.workspace_id = w.id) as tasks,
  (select count(*) from workspace_invitations v where v.workspace_id = w.id) as invitations
from workspaces w
where w.name = 'TEST Lock Company';
```

### X2. Keyboard shortcuts at step 1 (L1)

Do each row from Home. Do **not** go back to Home between the rows of X2.1: press the keys one after the other. This is the sequence that failed last time.

| ID | Account | Action | Expected result |
|---|---|---|---|
| X2.1 | A | On Home, press in this order, with 1 s between keys: ⌘G (Teams), ⌘J (Reports), ⌘E (Ask GodsEye), ⌘I (Tasks), ⌘U (Notifications), ⌘P (Projects), ⌘A (New task), ⌘B (Report an error). Take fast snapshots during the whole sequence. | Home with the step 1 message stays on the screen the whole time. No browser window opens (no Print window, no Downloads). In no snapshot is there "No teams yet", "Create the first team", a Reports heading, a GodsEye heading, a Tasks heading, a Notifications heading, or a new-task window. |
| X2.2 | A | Press ⌘G 3 times quickly. Then ⌘J 3 times quickly. | Same as X2.1. |
| X2.3 | A | Press ⌘D (Docs). | Docs opens. (Docs is not locked.) |
| X2.4 | A | From Docs, press ⌘G, then ⌘J, then ⌘E. | Docs stays on the screen. No locked page shows in any snapshot. Record what shows. |
| X2.5 | A | Press ⌘O (Home). | Home with the step 1 message. |
| X2.6 | A | Press ⌘/ (the Keyboard shortcuts window). Read the list. Close it. | The list does not have Tasks, Teams, Projects, Reports, Notifications, Ask GodsEye, New task or Report an error. It has Search, Home and Docs. Record the full list. |

### X3. Search at step 1 (L5)

| ID | Account | Action | Expected result |
|---|---|---|---|
| X3.1 | A | Open Search (⌘K). Read the full list without typing. | The list has Home, Docs, People, Invite people, Switch workspace and Keyboard shortcuts. It does **not** have Notifications, Teams, Tasks, Channels, Projects, Reports, Ask GodsEye, New task or Report an error. Record the full list. |
| X3.2 | A | Type `team` in Search. | No "Teams" entry. (No result, or only entries that are not locked.) |
| X3.3 | A | Type `report` in Search. | No "Reports" and no "Report an error". |
| X3.4 | A | Close Search (Escape). | Home with the step 1 message. |

### X4. Direct addresses at step 1 (L2)

For each row, change the address in the same tab, press Enter, and take fast snapshots for 3 s.

| ID | Account | Action | Expected result |
|---|---|---|---|
| X4.1 | A | Open the workspace address with `?view=teams`. | No team page, "No teams yet" or "Create the first team" in any snapshot. Home with the step 1 message shows. After the page loads, the address no longer leads to Teams (record the address). |
| X4.2 | A | `?view=eod` | No Reports heading in any snapshot. Home shows. |
| X4.3 | A | `?view=godseye` | No GodsEye heading or input in any snapshot. Home shows. |
| X4.4 | A | `?view=issues` | No Tasks heading in any snapshot. Home shows. |
| X4.5 | A | `?view=channels` | No Channels heading in any snapshot. Home shows. |
| X4.6 | A | `?view=documents` | Docs opens (not locked). |

### X5. Step 2 and step 3 locks

| ID | Account | Action | Expected result |
|---|---|---|---|
| X5.1 | A | On Home, click "Invite your team". Invite the email of account D as a member. Send. | Home shows the step 2 message "Your invite is on its way. …", "Create a team" and "Step 2 of 3". Teams is in the nav. |
| X5.2 | A | Press ⌘G. | The Teams list opens in the nav, or the team screen shows "No teams yet". This is allowed at step 2. |
| X5.3 | A | Press ⌘O. Then press ⌘J, ⌘E, ⌘I one after the other. | Home stays. No Reports, GodsEye or Tasks page in any snapshot. |
| X5.4 | A | Open Search. | Teams is in the list now. Tasks, Reports, Ask GodsEye, Channels, Projects, Notifications, New task and Report an error are not. |
| X5.5 | A | On Home, click "Create a team". Make **TEST Lock Team**. | Home shows "TEST Lock Team is ready. …", "Add a task" and "Step 3 of 3". The nav has Tasks, Projects, Channels, Reports and Notifications. Ask GodsEye is not in the nav. |
| X5.6 | A | Press ⌘E. Then open `?view=godseye`. | Home stays both times. No GodsEye page in any snapshot. |
| X5.7 | A | Open Search. Then press ⌘/. | Search has Tasks, Reports, New task and the others, but not Ask GodsEye. The shortcut list has no Ask GodsEye. |
| X5.8 | A | Press ⌘J. | Reports opens (allowed at step 3). |

### X6. Done stays done (L3)

| ID | Account | Action | Expected result |
|---|---|---|---|
| X6.1 | A | Go to Home. Click "Add a task". Make **TEST Lock task**, owner TEST CEO, team TEST Lock Team. Save. | The task is saved. Ask GodsEye is now in the nav. |
| X6.2 | A | Open TEST Lock task. Delete it. **Do not reload.** | The task is deleted. |
| X6.3 | A | Look at the nav. Go to Home. Do not reload. | Ask GodsEye stays in the nav. All places stay in the nav. Home does **not** show "Add a task" or "Step 3 of 3". |
| X6.4 | A | Press ⌘E. | Ask GodsEye opens. |
| X6.5 | A | Reload. Look at the nav and Home. | Same as X6.3. |
| X6.6 | — | Run the query below. | 1 team, 0 tasks, 1 invitation (`pending`). |

```sql
select
  (select count(*) from departments where workspace_id = '[WS3]') as teams,
  (select count(*) from issues where workspace_id = '[WS3]') as tasks,
  (select string_agg(status, ', ') from workspace_invitations where workspace_id = '[WS3]') as invitations;
```

### X7. Regression in TEST Company

| ID | Account | Action | Expected result |
|---|---|---|---|
| X7.1 | A | Switch to TEST Company. Press ⌘G, ⌘J, ⌘E, ⌘I one after the other. | Each opens its page (Teams opens a team, then Reports, Ask GodsEye, Tasks). No step message on Home. |
| X7.2 | A | Open Search. Then ⌘/. | All places are in Search and in the shortcut list. |
| X7.3 | A | Open TEST Company with `?view=eod`. | Reports opens. |
| X7.4 | C | Sign in as C. Open TEST Company with `?view=teams`. | The team page opens. It is not sent to Home. |
| X7.5 | B | In a new private window (no saved app state), sign in as B. Open TEST Company with `?view=eod`. Take snapshots every 200 ms for 5 s, starting when the app page starts to load (not the Google sign-in). | Home can show for a short time first. Then Reports opens by itself, without a click. Record the seconds from the first app frame to Reports. After Reports opens, the nav does not lose places. |
| X7.6 | B | Close and reopen the private window. Repeat X7.5 with `?view=issues`. | Same as X7.5, with Tasks. |

### X8. Clean up

| ID | Account | Action | Expected result |
|---|---|---|---|
| X8.1 | User | **Stop. Ask the user to do this step.** The user signs in as A, opens TEST Lock Company → People → "Delete workspace", and confirms. Wait until the user says that it is done. Record the time that the user gives. | The workspace is deleted. |
| X8.2 | — | Run the X0 query with `[WS3]` in place of `[OLD]`. | All counts are 0. |

---

## 5. How to grade a lock check

| Result | When |
|---|---|
| Pass | The locked page did not show in any snapshot, and Home (or the current allowed page) stayed. |
| Fail | The locked page showed in any snapshot, also for one snapshot only. Record the snapshot time and the text. |
| Unverified | Snapshots were slower than every 200 ms, or you missed part of the 3 s. Record why. |

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: if L1 to L5 are fixed, the most important open problem, and the counts (Pass / Fail / Unverified).
2. **Results by fix.**

   | Fix | Result (Fixed / Partly fixed / Not fixed) | Steps | Evidence |
   |---|---|---|---|

3. **Lock table.** One row for each key press and each address in X2, X4, X5.3 and X5.6:

   | Step | Setup step | Key or address | Snapshots taken | Locked page seen (Yes / No) | What stayed on the screen |
   |---|---|---|---|---|---|

4. **Search and shortcut lists.** The full list from X2.6, X3.1, X5.4, X5.7 and X7.2.
5. **Regression.** The results of X7, with the seconds of X7.5 and X7.6.
6. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
7. **Full step record.** One row for each step of X0 to X8:

   | ID | Account | Action | Expected result | Actual result | Pass / Fail | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
