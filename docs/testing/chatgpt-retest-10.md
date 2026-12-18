# CEODesk: tenth retest, new navigation by position (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the new navigation, team and project pages, channels, daily reports and report privacy, for each position in the workspace. All steps give a result in seconds or minutes.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result. Where a query is given, compare the database too. Use only `select` queries.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company | Teams now | Projects now |
|---|---|---|---|---|
| A | TEST CEO | **Master admin** (top level) | TEST Engineering, TEST Sales | TEST Mobile App (lead), TEST Sales Pipeline (lead) |
| B | TEST Admin | **Admin** | TEST Engineering | none |
| C | TEST Lead | **Team lead** of TEST Engineering | TEST Engineering (lead) | none |
| D | TEST Developer | **Member** | TEST Engineering | TEST Mobile App |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Note: no account has the CEO role. The CEO and the master admin see the same navigation. Account A tests both.

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, a sign-in, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user’s answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4) for all changes of this test. Do not do S1 to S3 or R1 before the answer.

**Not approved: always ask** (with the steps above): any change that is not in S1 to S3 or R1, any delete, deleting a workspace, any change to settings or roles.

---

## 2. What changed since the last test

| Change | What is different | What to check |
|---|---|---|
| N1 | **One sidebar structure for all positions.** Top: Search; at the top right of the page: **New task**. Then: Home, Notifications, Tasks, My report. Then a group **Workspace**: Company, Projects (a list that opens), Teams (admins and up only), Docs. Then a group **Your teams**: each team you are in, as a list that opens to **Tasks, Channel, Reports, People**. Then Ask GodsEye (team leads and up). | N1.1 to N1.4 |
| N2 | **Team and project pages have the same four parts:** Tasks, Channel, Reports, People. The team page has no Projects tab now. Its projects are one line at the top (each name opens the project). | N2, N3 |
| N3 | **A project's teams come from its people.** A project with people from two teams shows both team names at the top. Its Tasks can be grouped by **Status** or **Team** (the switch shows only when there are two teams or more). | N3 |
| N4 | **Channels live in one place each:** Company (Workspace group), a team's Channel, a project's Channel. The separate Channels page and the chat side panel are removed. New-message counts show on Company, on each team's Channel, and on each project in the Projects list. A closed list shows the total. | N4 |
| N5 | **Daily reports.** My report shows only your own updates. In the form, you tick **Projects you worked on**. A team's Reports shows its people's updates. A project's Reports shows the updates ticked for it, from any team. | N5 |
| N6 | **Report privacy in the database.** You can read a report if: you wrote it; you are an admin or higher; it is filed under one of your teams; its author is in one of your teams; or it is ticked for a project you can see. GodsEye uses the same rule. | N5.6, N5.7 |
| N7 | **Blocked or At risk alerts** go to the author's team lead(s), to the lead of each ticked project, and to the admins and higher. Each person gets one alert. The author gets none. | N5.4 |
| N8 | **Links to a report** (Home, Notifications, GodsEye) open it where it lives: your own in My report; else the author's team → Reports; else a ticked project → Reports. | N5.5 |
| N9 | **Teams page** (admins and up): every team, with people, lead, open and blocked tasks, and who reported today. | N6 |
| N10 | **Name menu by position.** On wide screens, Search is not in this menu (it is at the top of the sidebar). | N7 |
| N11 | **New task** (top right, and ⌘A) opens **Tasks** and the New task form. On a project or team page, the form starts with that project or team. | N8 |

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use a different browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1280 px wide or more** (the wide layout), unless a step says "phone".
4. Do not type into the database. Use only `select` queries. Do not read the table `google_drive_connections`. Do not copy invitation tokens.
5. For each step, record `start` (UTC time of your action), `visible` (UTC time when the expected result is complete) and `seconds` = `visible − start`. Classes: Fast less than 2 s, Acceptable 2 to 5 s, Slow 5 to 15 s, Too slow more than 15 s.
6. Messages and updates that you write start with `RT10` so that they are easy to find.
7. On Windows and Linux, use Ctrl instead of ⌘.

---

## 4. Steps

### S. Set up a project with two teams

**S0.** Follow section 1. Write:

> Action needed: S0. For the tenth retest I must change test data as account A: (S1) move TEST Developer from TEST Engineering to TEST Sales, (S2) add TEST Lead to the project TEST Mobile App, (S3) write RT10 test messages, tasks and daily updates as A, B, C and D. At the end (R1) I move TEST Developer back to TEST Engineering and remove TEST Lead from TEST Mobile App. Do you approve?

Wait for the answer.

**S1.** As A: open Your teams → TEST Sales → People → Add people. Add TEST Developer. Then open TEST Engineering → People. Remove TEST Developer.
Expected: TEST Sales shows D. TEST Engineering does not show D.

**S2.** As A: open Projects → TEST Mobile App → People → Add people. Add TEST Lead.
Expected: People shows two groups: **TEST Engineering** (A, C) and **TEST Sales** (A, D). A is in both groups because A is in both teams. The line at the top of the page shows `TEST Engineering, TEST Sales`.

**S3.** Query Q0 (section 5). Expected: D has team TEST Sales only. C and D are on TEST Mobile App.

### N1. Sidebar for each position

Reload each account once after S1 and S2. For each account, open the sidebar and record every item, in order. Open each list once.

**N1.1 A (master admin).** Expected:
- Search; New task at the top right of the page, on the same line as "CEODesk".
- Home, Notifications, Tasks, My report.
- Workspace: Company, Projects (opens to TEST Mobile App, TEST Sales Pipeline, All projects), Teams, Docs.
- Your teams: TEST Engineering, TEST Sales. Each opens to Tasks, Channel, Reports, People.
- Ask GodsEye.

**N1.2 B (admin).** Expected: the same as A, but Projects opens to "You’re not on a project yet." and All projects. Your teams: TEST Engineering only.

**N1.3 C (team lead).** Expected: no Teams item in Workspace. Projects opens to TEST Mobile App and All projects. Your teams: TEST Engineering. Ask GodsEye is shown.

**N1.4 D (member).** Expected: no Teams item. Projects opens to TEST Mobile App and All projects. Your teams: **TEST Sales** only (not TEST Engineering). **No Ask GodsEye.**

**N1.5 D, phone.** Make the window 390 px wide. Expected: a top bar with the workspace name, **New task** and **Menu**. Menu shows the same places, with the group names Workspace and Your teams, and **Search** in the menu. Make the window wide again.

### N2. Team page

**N2.1 C:** open Your teams → TEST Engineering → Tasks. Expected: the title TEST Engineering, one line with people, lead, open tasks, and `Project TEST Mobile App` (it is a button). Below: four parts **Tasks, Channel, Reports, People**. No Projects part. No Rename and no Delete (C is not an admin).

**N2.2 C:** click `TEST Mobile App` in that line. Expected: the project page opens. Click Back. Expected: the TEST Engineering page again.

**N2.3 C:** open People. Expected: the people are A, B and C (D moved in S1). **Add people** is shown. On A's and B's rows: **Remove** (point at the row; do not click). On C's own row: no buttons.

**N2.4 D:** open Your teams → TEST Sales → People. Expected: the list of people, **no Add people and no Remove**.

**N2.5 B:** open Workspace → Teams → TEST Sales. Expected: the TEST Sales page with **Rename** and **Delete** at the top right (do not click them). In the sidebar, **Teams** is lit (B is not in TEST Sales).

**N2.6 Old address.** As C, open `/workspace/[WS]?view=teamview&tab=projects`. Expected: the team page opens on **Tasks**.

### N3. Project with two teams

**N3.1 C:** open Projects → TEST Mobile App. Expected: Back; the name; one line with `TEST Engineering, TEST Sales`, people, lead TEST CEO, open tasks. Parts: **Tasks, Channel, Reports, People**.

**N3.2 A:** on TEST Mobile App → Tasks, click **New task** (top right). Expected: the page changes to **Tasks**, and the New task form opens with Project = TEST Mobile App. Title `RT10 sales side task`, assign to **TEST Developer**. Create it. Then create `RT10 engineering side task`, assign to **TEST Lead**, same project.

**N3.3 A:** open TEST Mobile App → Tasks. Expected: a switch **Status | Team** next to List | Board. Click **Team**. Expected: sections in this order: **TEST Engineering** (with `RT10 engineering side task`), **TEST Sales** (with `RT10 sales side task`), each with "N open". Click **Board**. Expected: the Status | Team switch is hidden (the board is by status).

**N3.4 A:** open TEST Sales Pipeline → Tasks. Expected: **no** Status | Team switch (only one team).

**N3.5 Status rule.** As A, open `RT10 sales side task`. Expected: A **cannot** change its status (only the assignee can). As D, open it and set **In progress**. Expected: a breathing dot while it saves, then the new status.

### N4. Channels and new-message counts

**N4.1 D:** open Workspace → Company. Expected: the title Company and the sentence "Everyone in TEST Company reads and posts here." The message box says **"Message everyone (company). …"**. Send `RT10 company hello`.

**N4.2 C:** without opening Company, look at the sidebar. Expected: **Company 1** (within 5 s, no reload). Open Company. Expected: the count goes away.

**N4.3 D:** open TEST Mobile App → Channel. Expected: the message box says **"Message TEST Mobile App (project). …"**. Send `RT10 project hello @TEST Lead` (choose TEST Lead from the mention list).

**N4.4 C:** expected: in the sidebar, Projects (closed) shows **1**, and open, TEST Mobile App shows **1**. Notifications shows a new item "… mentioned you in TEST Mobile App (project)". Click that notification. Expected: TEST Mobile App → **Channel** opens and the message is pointed out. The count goes away.

**N4.5 C:** open TEST Engineering → Channel. Expected: the box says **"Message TEST Engineering (team). …"**. Send `RT10 team hello`.

**N4.6 B:** expected: Your teams → TEST Engineering (closed) shows **1**; open, **Channel 1**. **D:** expected: no TEST Engineering anywhere in the sidebar (D is not in it now).

**N4.7 Old address.** As D, open `/workspace/[WS]?view=channels`. Expected: the Company page.

### N5. Daily reports, privacy and alerts

**N5.1 D:** open My report. Expected: the title **My report**, the form "Your update for today" (or "You sent today’s update. Edit it"), and below it **only D's own** updates. No team picker.

**N5.2 D:** write (or edit) today's update: What you finished `RT10 D finished the sales export`. Under **Projects you worked on**, tick **TEST Mobile App**. Choose **Blocked**. In "Anything in your way" write `RT10 waiting for API keys`. Send.
Expected: the update shows `TEST Mobile App` next to D's name, and `Blocked` in red.

**N5.3 C:** write today's update: `RT10 C reviewed the build`. Tick **TEST Mobile App**. Choose **On track**. Send.

**N5.4 Alerts.** Query Q1. Expected for D's update in N5.2: one `eod_alert` for **A** and one for **B**, with the title `TEST Developer is blocked on TEST Mobile App`. **None for C** (C leads TEST Engineering, and D is now in TEST Sales, which has no lead; C is not the project lead). **None for D.**

**N5.5 Report links.** As B, open Notifications and click the alert from D. Expected: **TEST Sales → Reports** opens, and D's update is pointed out (light background for a moment).

**N5.6 Privacy, team.** First run Q2 and read `filed_under` for D's update of today.
- If it is **TEST Sales** (D wrote it after S1): as C, open TEST Engineering → Reports. Expected: C's update, **not** D's update of today.
- If it is **TEST Engineering** (D wrote it before S1, and N5.2 only edited it; an update keeps its team): C **does** see it there. This is correct by the rule "filed under one of your teams". Record it, and use D's earlier days for the check instead: none of D's updates filed under TEST Sales may show in TEST Engineering → Reports.

**N5.7 Privacy, project.** As C, open TEST Mobile App → Reports. Expected: **both** C's and D's updates of today (both ticked the project). As D, open TEST Mobile App → Reports. Expected: both updates. As D, open TEST Sales → Reports. Expected: D's update, **not** C's.

**N5.8** Query Q2. Expected: D's and C's updates of today, each with project TEST Mobile App.

### N6. Teams page (admins and up)

**N6.1 A:** open Workspace → Teams. Expected: a row for TEST Engineering and a row for TEST Sales. Each row: people, "Led by …" or "No lead", open tasks, blocked (red, only when more than 0), and "N of M reported today" or "Everyone reported today". **New team** at the top right (do not click it).

**N6.2 A:** compare the TEST Engineering row with its team page. Expected: the same people count and the same open-task count. Click the row. Expected: the team page opens.

**N6.3 D:** open `/workspace/[WS]?view=teams`. Expected: D does **not** see a Teams page. D lands on their own team (TEST Sales).

### N7. Name menu by position

Click the name at the bottom of the sidebar. Record each item.

**N7.1 A.** Expected: "Master admin" label; **People and workspace**; Invite people; Keyboard shortcuts; Switch workspace; (Report a bug, if shown); Sign out. **No Search.** Open People and workspace. Expected: the page shows the role controls and **Delete workspace** (do not click).

**N7.2 B.** Expected: "Admin"; **People** (not "People and workspace"); Invite people; Keyboard shortcuts; Switch workspace; Sign out. Open People. Expected: no Delete workspace.

**N7.3 C.** Expected: "Team lead, TEST Engineering" (or similar); Invite people; Keyboard shortcuts; Switch workspace; Sign out. No People.

**N7.4 D.** Expected: "Member" (or similar); Keyboard shortcuts; Switch workspace; Sign out. No People, no Invite people.

### N8. New task and Tasks

**N8.1 D:** on Home, click **New task** (top right). Expected: the page changes to **Tasks** (Mine), the form opens, Project is empty. Close the form without saving.

**N8.2 D:** on TEST Sales → Tasks, press ⌘A. Expected: Tasks opens, and the form starts with **TEST Sales** as the team. Close without saving.

**N8.3 D:** check that the sidebar item is named **Tasks** (not "My tasks"). Check ⌘K: the entry is named **Tasks**, and there is an entry **Company channel**. There is no entry "Channels".

### R. Restore

**R1.** As A: open TEST Sales → People and remove TEST Developer. Open TEST Engineering → People and add TEST Developer. Open TEST Mobile App → People and remove TEST Lead. Leave the RT10 messages, tasks and updates (the user removes them later if wanted).

**R2.** Query Q0. Expected: D in TEST Engineering only; C not on TEST Mobile App.

---

## 5. Queries (select only)

**Q0. Teams and projects of the test accounts.**

```sql
select p.first_name || ' ' || coalesce(p.last_name,'') as name, wm.role,
  (select string_agg(d.name || case when dm.is_lead then ' (lead)' else '' end, ', ' order by d.name)
     from department_members dm join departments d on d.id = dm.department_id
     where dm.user_id = wm.user_id and dm.workspace_id = wm.workspace_id) as teams,
  (select string_agg(pr.name, ', ') from project_members pm join projects pr on pr.id = pm.project_id
     where pm.user_id = wm.user_id and pm.workspace_id = wm.workspace_id) as projects
from workspace_members wm join profiles p on p.id = wm.user_id
where wm.workspace_id = '[WS]' order by name;
```

**Q1. Alerts for Blocked and At risk updates (last 10).**

```sql
select n.created_at, pt.first_name || ' ' || coalesce(pt.last_name,'') as sent_to, n.title, n.target_view
from notifications n join profiles pt on pt.id = n.user_id
where n.workspace_id = '[WS]' and n.type = 'eod_alert'
order by n.created_at desc limit 10;
```

**Q2. Today's updates and their ticked projects.**

```sql
select r.report_date, pa.first_name || ' ' || coalesce(pa.last_name,'') as author, d.name as filed_under, r.mood,
  (select string_agg(pr.name, ', ') from eod_report_projects erp join projects pr on pr.id = erp.project_id where erp.report_id = r.id) as projects
from eod_reports r join profiles pa on pa.id = r.user_id left join departments d on d.id = r.department_id
where r.workspace_id = '[WS]' order by r.report_date desc, r.updated_at desc limit 10;
```

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: if each position sees the correct sidebar (N1), if the two-team project works (N3), if channel counts work (N4), if report privacy and alerts work (N5.4, N5.6, N5.7), the most important open problem, and the counts (Pass / Fail / Unverified).
2. **Results by change.**

   | Change | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Sidebar and menu by position.** For A, B, C, D: the full list of sidebar items and name-menu items that you saw, in order.
4. **Database results.** Q0 (after S3 and after R2), Q1 (after N5.4), Q2 (after N5.8).
5. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
6. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
7. **Full step record.** One row for each step of S0 to R2:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
