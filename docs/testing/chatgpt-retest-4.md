# CEODesk: fourth retest, first steps of a new workspace (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the new first-steps guide on Home and the nav locks for a new workspace. All steps give a result in seconds or minutes.

---

## 0. Your task

1. Make a new workspace with account A. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result. Where a query is given, compare the database too. Use only `select` queries.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Role in TEST Company | Used for |
|---|---|---|---|
| A | TEST CEO | Master admin, title CEO | Makes and sets up the new workspace |
| B | TEST Admin | Admin | Regression check in TEST Company |
| C | TEST Lead | Lead of TEST Engineering | Regression check in TEST Company |
| D | TEST Developer | Member of TEST Engineering | Joins the new workspace |

Existing workspace: **TEST Company**, `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc`.
New workspace (you make it in V1): **TEST Setup Company**, `[WS2]` = its id (you get it in V1.6).

---

## 1. What changed since the last test

A new owner saw the full app on the first day: Teams, Projects, Channels, Reports and GodsEye, all empty. Most of these cannot be used before other people join. Now the app shows one step at a time.

**For the people who run the workspace (master admin, CEO, admins):**

| Step | When it shows | Message on Home (typed out, then shown) | Button under the message | Places in the nav |
|---|---|---|---|---|
| 1 of 3 | Nobody else is in the workspace, and no invite is pending | "Welcome to TEST Setup Company. It’s only you here for now, so I’ve kept things simple. Invite the first person, and I’ll open the rest as your team arrives." | Invite your team | Search, Home, Docs |
| 2 of 3 (waiting) | An invite is pending, and nobody has joined | "Your invite is on its way. While you wait, create your first team, so people and their work have a home when they arrive." | Create a team | + Teams |
| 2 of 3 (joined) | Somebody has joined, and there is no team | "TEST has joined. Next, create a team, so people and their work have a home." (the first name of the person who joined) | Create a team | + Teams |
| 3 of 3 | There is a team, and there is no task | "TEST Setup Team is ready. Now add the first task and give it an owner. Everyone will see what’s theirs, right here." | Add a task | + Tasks, Projects, Channels, Reports, Notifications |
| Done | There is a task | The normal Home. If there is no briefing and no daily report in the last 7 days: "You’re set. Each evening, people send a two-minute report. The next morning, I’ll turn those reports into your briefing, right here." | Write today’s report (no step number) | + Ask GodsEye |

**For team leads and members:** nothing is locked. On a day with no briefing, if the person has not sent a daily report in the last 7 days, Home says: "Before you finish today, send a two-minute report. It’s how your team knows where things stand, and how I write tomorrow’s briefing." The button is "Write today’s report".

**Other rules:**

- Each message types itself out once. When you see the same message again, it shows at once. A click or a key press during the typing shows the full message at once.
- The button appears only after the message is complete.
- During steps 1 to 3, Home does not show the Yesterday, Needs you and Today lists, or the Ask GodsEye box.
- A locked place cannot be opened another way. Search, a keyboard shortcut or an address with `?view=` opens Home instead.
- When the setup is done, it stays done in that browser. If you delete the last task later, the nav does not lock again.
- The account menu (your name at the bottom of the nav) always has "Invite people" and "People".

---

## 2. Rules

1. Before the first step, reload every open browser tab of the app once. This loads the new version.
2. Use **one browser profile for account A** for the whole test. The app keeps some setup state in this browser. Use a different browser profile for account D.
3. Do not type into the database. Use only `select` queries. Do not read the table `google_drive_connections`. Do not copy invitation tokens from the database. Open invite links only from the email inbox of the invited account.
4. Do not delete a workspace yourself. In V10, the user deletes TEST Setup Company. You only check the result.
5. If a message is still typing, wait for it, unless the step tells you to click.

---

## 3. How to record time

For each step, record:

| Field | How to get it |
|---|---|
| `start` | The UTC time of your action (click, send, reload). |
| `visible` | The UTC time when the expected result is complete on the screen. For a message, this is when the button appears. |
| `seconds` | `visible − start`. |

Classes for a step change (for example, invite sent → step 2 message starts): Fast less than 2 s, Acceptable 2 to 5 s, Slow 5 to 15 s, Too slow more than 15 s. If the step does not change after 30 s without a reload, record Fail.

The typing of a message takes some seconds. This is intended. Record the typing time separately (`message start` → `button visible`) in the Inference column.

---

## 4. Steps

### V0. Start

| ID | Account | Action | Expected result |
|---|---|---|---|
| V0.1 | — | Run the query below. Record the result. | The time of the database. |

```sql
select now();
```

### V1. A new workspace: step 1 of 3

| ID | Account | Action | Expected result |
|---|---|---|---|
| V1.1 | A | Open the workspace list ("Switch workspace" in the account menu). Choose "Create another workspace". Make the workspace **TEST Setup Company**. | The app opens the new workspace on Home. |
| V1.2 | A | Look at Home. Do not click. | "Hi TEST," at the top. The step 1 message types itself out. After it is complete, the button "Invite your team" and the text "Step 1 of 3" appear. There are no lists (Yesterday, Needs you, Today) and no Ask GodsEye box. |
| V1.3 | A | Look at the nav. | Only Search, Home and Docs, and the account name at the bottom. There is no Notifications, Tasks, Teams, Projects, Channels, Reports or Ask GodsEye. |
| V1.4 | A | Open the account menu. | It has "Invite people" and "People". |
| V1.5 | A | Reload the page. | The step 1 message shows at once, with no typing. The button is there at once. |
| V1.6 | — | Run the query below. Record the `id` as `[WS2]`. | 1 row. A is the only member. 0 teams, 0 tasks, 0 invitations. |

```sql
select w.id, w.name,
  (select count(*) from workspace_members m where m.workspace_id = w.id) as members,
  (select count(*) from departments d where d.workspace_id = w.id) as teams,
  (select count(*) from issues i where i.workspace_id = w.id) as tasks,
  (select count(*) from workspace_invitations v where v.workspace_id = w.id) as invitations
from workspaces w
where w.name = 'TEST Setup Company';
```

### V2. Locked places cannot be opened another way

| ID | Account | Action | Expected result |
|---|---|---|---|
| V2.1 | A | Open Search (Ctrl K or ⌘ K). Choose a place that is locked, for example Tasks or Teams, if Search shows it. | The app shows Home. It does not show the locked page, also not for a short moment. Record if Search lists locked places (this is not a failure; record it as a note). |
| V2.2 | A | Press the shortcut for Tasks (Ctrl I or ⌘ I). Then the shortcut for Teams (Ctrl G or ⌘ G). Then Reports (Ctrl J or ⌘ J). Then Ask GodsEye (Ctrl E or ⌘ E). | Each time, Home stays on the screen. |
| V2.3 | A | In the address bar, add `?view=teams` to the address of the workspace and open it. Then try `?view=eod` and `?view=godseye`. | Each time, the app shows Home with the step 1 message. |
| V2.4 | A | Open Docs from the nav. Then open People from the account menu. | Both pages open. They are not locked. |

### V3. Step 1 → step 2 (an invite is pending)

| ID | Account | Action | Expected result |
|---|---|---|---|
| V3.1 | A | Go to Home. Click "Invite your team". Invite the email of account D as a member. Do not choose a team (for an owner, the team is optional). Send. Record `start` at the click on Send. | The invite window closes. Without a reload, Home types the step 2 message "Your invite is on its way. …". Then "Create a team" and "Step 2 of 3" appear. Record `seconds` from Send to the start of the new message. |
| V3.2 | A | Look at the nav. | Teams is now in the nav. Tasks, Projects, Channels, Reports, Notifications and Ask GodsEye are still not there. |
| V3.3 | A | Click Teams in the nav. | The list opens under Teams. It says "No teams yet." and has "New team". |
| V3.4 | — | Run the query below. | 1 row, `status` = `pending`, `expires_at` in the future. |

```sql
select email, status, role, expires_at, created_at
from workspace_invitations
where workspace_id = '[WS2]'
order by created_at;
```

### V4. Step 2: somebody joins

| ID | Account | Action | Expected result |
|---|---|---|---|
| V4.1 | D | In the browser profile of D, open the invite link from the email inbox of D. Accept. Finish the steps that the app shows. Record `start` at the last click. | D is in TEST Setup Company, on Home. |
| V4.2 | A | Look at Home of A. Do not reload. | Without a reload, Home types a new step 2 message: "TEST has joined. Next, create a team, so people and their work have a home." Then "Create a team" and "Step 2 of 3". Record `seconds` from V4.1 `start` to the start of the new message. |
| V4.3 | D | Look at the nav and Home of D. | Nothing is locked for D: D has Home, Notifications, Tasks, Teams, Channels, Reports and Docs (D is a member, so no Projects and no Ask GodsEye, as before). D has no step 1 to 3 message and no "Step x of 3". If D has no daily report in the last 7 days in this workspace and there is no briefing, Home shows the message "Before you finish today, send a two-minute report. …" with "Write today’s report". |
| V4.4 | — | Run the queries below. | D is a member of `[WS2]` with role `member`. The invitation has `status` = `accepted`. |

```sql
select p.first_name, p.last_name, m.role
from workspace_members m join profiles p on p.id = m.user_id
where m.workspace_id = '[WS2]';

select email, status, responded_at
from workspace_invitations
where workspace_id = '[WS2]';
```

### V5. Step 2 → step 3 (a team)

| ID | Account | Action | Expected result |
|---|---|---|---|
| V5.1 | A | On Home, click "Create a team". Name it **TEST Setup Team**. Create. Record `start` at the click. | The window closes. Home types "TEST Setup Team is ready. Now add the first task and give it an owner. …". Then "Add a task" and "Step 3 of 3". |
| V5.2 | A | Look at the nav. | Notifications, Tasks, Teams, Projects, Channels, Reports and Docs are there. Ask GodsEye is still not there. TEST Setup Team is in the Teams list. |
| V5.3 | A | Press the shortcut for Ask GodsEye (Ctrl E or ⌘ E). | Home stays on the screen. |
| V5.4 | A | Open Reports, then Channels, then Projects from the nav. | Each page opens. |

### V6. Step 3 → done (a task)

| ID | Account | Action | Expected result |
|---|---|---|---|
| V6.1 | A | Go to Home. Click "Add a task". | The Tasks page opens, and the new-task form is open. |
| V6.2 | A | Make the task **TEST Setup task**, owner TEST CEO, team TEST Setup Team. Save. Record `start` at the click on Save. | The task is saved and shows in Tasks. |
| V6.3 | A | Look at the nav. | Ask GodsEye is now in the nav. All places are there. |
| V6.4 | A | Go to Home. | There is no "Step x of 3". If there is no briefing and no daily report in the last 7 days: the message "You’re set. Each evening, people send a two-minute report. …" types out, and then "Write today’s report" appears (no step number). The Ask GodsEye box appears after the message. Lists that are all empty are not shown. |
| V6.5 | A | Click "Write today’s report". | The Reports page opens with the report form for today. |
| V6.6 | A | Send a short daily report (Done: "TEST setup check", status On track). Go to Home. | The "You’re set" message is gone. Home shows the normal page with the lists. |
| V6.7 | — | Run the query below. | 1 team, 1 task, 1 report in `[WS2]`. |

```sql
select
  (select count(*) from departments where workspace_id = '[WS2]') as teams,
  (select count(*) from issues where workspace_id = '[WS2]') as tasks,
  (select count(*) from eod_reports where workspace_id = '[WS2]') as reports;
```

### V7. Done stays done

| ID | Account | Action | Expected result |
|---|---|---|---|
| V7.1 | A | Open TEST Setup task. Delete it. | The task is deleted. |
| V7.2 | A | Look at the nav and Home. Then reload. | All places stay in the nav, also after the reload. Home does not show "Add a task" or "Step 3 of 3". |

### V8. The member's daily-report message

| ID | Account | Action | Expected result |
|---|---|---|---|
| V8.1 | D | On Home of D in TEST Setup Company: if the message "Before you finish today, send a two-minute report. …" shows, click "Write today’s report". If it does not show, record why (a briefing is shown, or D already has a report). | The Reports page opens with the report form. |
| V8.2 | D | Send a short daily report. Go to Home. | The message is gone. |

### V9. Regression in TEST Company (an existing workspace)

| ID | Account | Action | Expected result |
|---|---|---|---|
| V9.1 | A | Switch to TEST Company. Look at the nav and Home. | All places are in the nav, including Ask GodsEye. No "Step x of 3" message. The briefing (if there is one) and the lists show as before. |
| V9.2 | B | Sign in as B. Open TEST Company. | All places are in the nav for an admin. No step message. |
| V9.3 | C | Sign in as C. Open TEST Company. | The nav of a lead is as before (Projects and Ask GodsEye are there). No step message. |
| V9.4 | B | In a new private window (no saved app state), sign in as B and open TEST Company. Watch the nav for the first 5 seconds. | The nav can start small and then show all places within a few seconds. Record how many seconds. After that, no place disappears. B is never sent to Home by force. |
| V9.5 | C | Open TEST Company with `?view=teams` in the address. | The Teams page opens. It is not redirected to Home. |

### V10. Clean up

| ID | Account | Action | Expected result |
|---|---|---|---|
| V10.1 | User | **Stop. Ask the user to do this step.** The user signs in as A, opens TEST Setup Company → People → "Delete workspace", and confirms. Wait until the user says that it is done. Record the time that the user gives. | The workspace is deleted. |
| V10.2 | — | Run the query below. | All counts are 0. |

```sql
select
  (select count(*) from workspaces where id = '[WS2]') as workspaces,
  (select count(*) from workspace_members where workspace_id = '[WS2]') as members,
  (select count(*) from departments where workspace_id = '[WS2]') as teams,
  (select count(*) from issues where workspace_id = '[WS2]') as tasks,
  (select count(*) from eod_reports where workspace_id = '[WS2]') as reports,
  (select count(*) from workspace_invitations where workspace_id = '[WS2]') as invitations;
```

---

## 5. How to grade a message

For each typed message, record:

| Check | Pass if |
|---|---|
| Words | The words are the same as in section 1 (names can differ). |
| Typing | It types once. On a later visit, it shows at once. |
| Button | The button is not visible or clickable during the typing. It appears after the message is complete. |
| Step number | "Step x of 3" is correct for steps 1 to 3, and absent after setup. |
| Skip | A click or a key press during the typing shows the full message at once. |
| Live | The message changes without a reload when the step changes. |

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: if the steps and the nav locks work, the most important open problem, and the counts (Pass / Fail).
2. **Step table.**

   | Step | Message shown (first words) | Button | Step number | Nav places | Changed without reload (Yes / No) | seconds |
   |---|---|---|---|---|---|---|

   One row for: step 1, step 2 waiting, step 2 joined, step 3, done (owner), member report message.
3. **Lock checks.** For V2 and V5.3: each way you tried (Search, shortcut, address), and what the app showed.
4. **Regression.** The results of V9, with the seconds of V9.4.
5. **New problems.** Each problem: step, what you saw, what you expected, a screenshot description.
6. **Full step record.** One row for each step of V0 to V10:

   | ID | Account | Action | Expected result | Actual result | Pass / Fail | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
