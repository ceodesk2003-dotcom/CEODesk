# CEODesk: eleventh retest, search, docs, mentions and names (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the features added after the tenth retest brief. Search (⌘K and Home), the Docs tab, "Mentioned in" on tasks, "Your name", the landing page words, GodsEye sources on follow-up questions, and the current sidebar. All steps give a result in seconds or minutes.

Note: this brief replaces retest 10. Retest 10 was not done. Its team and project moves are not part of this test.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result. Where a query is given, compare the database too. Use only `select` queries.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company | Teams now | Projects now | Ask GodsEye |
|---|---|---|---|---|---|
| A | TEST CEO | **Master admin** (top level) | TEST Engineering, TEST Sales | TEST Mobile App (lead), TEST Sales Pipeline (lead) | Yes |
| B | TEST Admin | **Admin** | TEST Engineering | none | Yes |
| C | TEST Lead | **Team lead** of TEST Engineering | TEST Engineering (lead) | none | Yes |
| D | TEST Developer | **Member** | TEST Engineering | TEST Mobile App | No |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Test data that is already in the workspace (do not change it):

| Item | Where | Who can see it |
|---|---|---|
| Task **CEO-101** "TEST Build login screen" (Finished, assigned to D) | TEST Engineering, TEST Mobile App | A, B, C, D |
| Task **ERR-102** "TEST App crashes on save" (an error) | TEST Engineering | A, B, C, D |
| Task **CEO-103** "TEST Call the bank" | no team | **A only** (not D) |
| Message "#CEO-101 TEST Review before the pilot. TEST QA check." | TEST Engineering → Channel | TEST Engineering people |
| Message "TEST The pilot starts Friday at 4 PM in Pune." | TEST Engineering → Channel | TEST Engineering people |
| Doc **yolo_training_script.md** (added by TEST Lead, team only) | TEST Engineering → Docs | TEST Engineering people, admins |

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, a sign-in, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user’s answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4) for all changes of this test. Do not write anything in the app before the answer.

**Not approved: always ask** (with the steps above): any change that is not in S0, any delete, deleting a workspace (never do this), any change to settings or roles, adding a Google Drive file.

---

## 2. What is new since the last test

| Change | What is different | What to check |
|---|---|---|
| N1 | **Sidebar now.** Top: Search. At the top right of the page: **New task**. Then: Home, Notifications, Tasks, My report. Group **Workspace**: Company, Projects (opens to **your active projects only**, no "All projects"), Teams (admins and up), Docs. Group **Your teams**: **one link per team** (no list that opens), with its new-message count. Then Ask GodsEye (team leads and up). The full Projects page opens with ⌘K → "Projects" or ⌘P. | N1 |
| N2 | **Team page parts:** Tasks, Channel, **Docs**, Reports, People. **Project page parts:** Tasks, Channel, **Docs**, Reports, People. Reports shows the form at once for people who can write there. People shows positions (Team lead, Project lead, Master admin, Admin). | N2 |
| N3 | **Search (⌘K)** finds tasks, errors, people, messages, daily reports, docs, comments, teams, projects and app pages. It accepts small typing errors. It understands filter words (status, kind, dates, "my", a person, a team or project). It also finds by meaning ("when is the trip" finds the pilot message). Each row has an icon for its kind. The last row is "Ask GodsEye about …" (only for GodsEye users). | N3 |
| N4 | **Searches that found nothing** are kept (only the words, not who searched). Admins and up read them on the People page. | N3.10 |
| N5 | **Home search bar** under "Hi {first name},". It types example searches. A click (or ⌘K) opens search. The ⌘K box types the same examples while it is empty. | N4 |
| N6 | **Docs tab** on each team and project page: the docs filed there, who added them, the date and the file type. "Add a doc" shows only for people who can add there. | N5 |
| N7 | **Mentioned in** on a task: messages, other tasks' comments, daily reports and docs that write the task key (for example `#CEO-101`). You see only what you can read. | N6 |
| N8 | **Your name** in the name menu: change your first and last name. | N7 |
| N9 | **Landing page words.** "Owner" is gone. | N8 |
| N10 | **GodsEye follow-ups.** "Say your last answer again" or "tell me more about it" now shows the sources of the earlier question, not other files. | N9 |

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use a different browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1280 px wide or more** (the wide layout), unless a step says "phone".
4. Do not type into the database. Use only `select` queries. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each step, record `start` (UTC time of your action), `visible` (UTC time when the expected result is complete) and `seconds` = `visible − start`. Classes: Fast less than 2 s, Acceptable 2 to 5 s, Slow 5 to 15 s, Too slow more than 15 s.
6. Messages, comments and updates that you write start with `RT11` so that they are easy to find.
7. On Windows and Linux, use Ctrl instead of ⌘.
8. Search results come from the database at the time you type. New items are found **by words** at once, and **by meaning** after about 1 to 2 minutes.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the eleventh retest I must write test data in TEST Company: (1) RT11 messages in TEST Engineering → Channel (as D) and TEST Sales → Channel (as A), (2) RT11 comments on tasks ERR-102 and CEO-101 (as D), (3) today's daily update for D with an RT11 line, (4) change D's last name to "Developer RT11" and then back to "Developer", (5) some search and GodsEye questions. I do not add or remove people, docs, teams or projects. Do you approve?

Wait for the answer.

### N1. Sidebar (current)

**N1.1 A.** Record every sidebar item, in order. Expected:
- Search; **New task** at the top right of the page.
- Home, Notifications, Tasks, My report.
- Workspace: Company, Projects, Teams, Docs. Open Projects: **TEST Mobile App, TEST Sales Pipeline** only. **No "All projects".**
- Your teams: **TEST Engineering**, **TEST Sales**, each one link. A click opens the team page on **Tasks**. No list opens under it.
- Ask GodsEye.

**N1.2 B.** Expected: the same as A, but Projects opens to "You’re not on a project yet." Your teams: TEST Engineering only.

**N1.3 C.** Expected: no Teams in Workspace. Projects opens to "You’re not on a project yet." Your teams: TEST Engineering. Ask GodsEye is shown.

**N1.4 D.** Expected: no Teams. Projects opens to TEST Mobile App. Your teams: TEST Engineering. **No Ask GodsEye.**

**N1.5 D, Projects page.** Press ⌘K, type `projects`, press Enter. Then press ⌘P on another page. Expected: both ways open the full Projects page.

**N1.6 D, no full reload.** Click Home, then TEST Engineering, then Docs, then Tasks in the sidebar. Expected: only the right side changes. The sidebar does not go blank and the page does not reload (the browser tab does not show a loading spinner).

### N2. Team and project pages

**N2.1 C:** open TEST Engineering. Expected: parts in this order: **Tasks, Channel, Docs, Reports, People**.

**N2.2 C:** open **Reports**. Expected: the form for today's update shows at once (no extra "Write it" click), above the team's updates.

**N2.3 C:** open **People**. Expected: C's row says **Team lead**. A's row shows **Master admin**. B's row shows **Admin**.

**N2.4 D:** open Projects → TEST Mobile App. Expected: parts **Tasks, Channel, Docs, Reports, People**. People: A shows **Project lead**.

**N2.5 Address.** As C, open `/workspace/[WS]?view=teamview&tab=docs`. Expected: TEST Engineering opens on **Docs**.

### N3. Search (⌘K)

For each search: press ⌘K, type the words, wait 2 s, record the rows (kind icon, title, place) and the line under the box, if any. Press Esc to close.

**N3.1 Icons, D.** Type `test`. Expected: each row has a small icon on the left. Different kinds have different icons: a task, a finished task (a tick), an error (a bug), a person, a team, a project, a message (a speech bubble), a report, a doc (a page), a comment, an app page.

**N3.2 Typing errors, D.** Type `devloper` (one letter missing). Expected: **TEST Developer** (person) is in the list. Type `enginering`. Expected: **TEST Engineering** (team).

**N3.3 Filter words, D.** Type each one. Expected: a short line under the box names the filters it understood; the rows match them.
- `finished tasks` → CEO-101 is in the list. No open tasks.
- `open errors` → ERR-102. No normal tasks.
- `messages this week` → TEST Engineering messages from this week only.
- `messages from lead` → only messages written by TEST Lead (a first name or part of a name works).
- `reports from last week` → the line says "Reports in the last 7 days"; daily updates from the last 7 days.
- `my tasks` → only tasks assigned to D.

**N3.4 Words in content, D.** Type `badges`. Expected: the message "@TEST Lead TEST Bring 12 blue badges to Pune." with a short part of the text around the word. Click it. Expected: TEST Engineering → **Channel** opens and the message is pointed out.

**N3.5 Meaning, D.** Type `when is the trip`. Expected (no shared words): the message "TEST The pilot starts Friday at 4 PM in Pune." is in the list. Type `machine learning model training`. Expected: yolo_training_script.md. Type `pizza recipe`. Expected: "Nothing matches …" (no unrelated rows).

**N3.6 Privacy, D and A.** As D, type `bank payment` and `call the bank`. Expected: **no** "TEST Call the bank". As A, type the same. Expected: **CEO-103 TEST Call the bank** is found.

**N3.7 Pages and features, D.** Type each and record the first rows: `documents` (the Docs page), `daily report` (My report), `shortcuts` (Keyboard shortcuts), `company` (Company channel). Expected: each one finds the page.

**N3.8 Docs and comments, D.** Type `yolo`. Expected: the doc, with the place TEST Engineering. Type `tablet`. Expected: the comment "TEST Login layout checked on mobile and tablet." on CEO-101 and D's daily update. Click the comment. Expected: CEO-101 opens.

**N3.9 Ask GodsEye row.** As C, type `who is blocked`. Expected: the last row is "Ask GodsEye: who is blocked" (or "Ask GodsEye about …"). As D, the same. Expected: **no** GodsEye row.

**N3.10 Searches that found nothing.** As D, type `RT11 flamingo invoice` and wait 3 s. Expected: "Nothing matches …". As A, open the name menu → People and workspace. Expected: a part **"Searches that found nothing"** that includes `RT11 flamingo invoice` (it does not say who searched). As D: the name menu has no People item. Query Q1.

**N3.11 New content becomes findable.** As D, in TEST Engineering → Channel, send `RT11 the walrus costume is in locker nine`. At once, ⌘K → `walrus`. Expected: found by words in less than 5 s. Wait 2 minutes, then ⌘K → `where is the animal outfit`. Expected: the RT11 message is found by meaning. If not, wait 2 more minutes and try again; record the times. Query Q2.

### N4. Home search bar

**N4.1 D:** open Home. Expected: under "Hi TEST," a wide bar with a search icon, text that types itself (for example "blocked tasks", "my open errors", "reports from yesterday"), a blinking caret, and the ⌘K hint on the right. The examples are general (no names from this company).

**N4.2 D:** click the bar. Expected: ⌘K search opens. While its box is empty, the same examples type in the box. Type one letter. Expected: the examples stop and your letter stays. Close.

**N4.3 D:** on Home, press ⌘K. Expected: the same search opens. The Home bar stops typing while search is open.

**N4.4 Reduced motion.** Only if you can turn on "Reduce motion" in the system or browser without the user. Else mark Unverified. Expected: the examples change as whole words, with no typing.

### N5. Docs tab

**N5.1 D:** open TEST Engineering → **Docs**. Expected: **yolo_training_script.md**, "Added by **TEST Lead**" (a real name, not an email part) and its date, and the file type on the right. **Add a doc** is shown (D is in the team).

**N5.2 D:** click the doc. Expected: it opens in Google Drive in a new browser tab. (If Drive asks to sign in, record it; do not sign in.) Close that tab.

**N5.3 D:** open TEST Mobile App → **Docs**. Expected: "No docs in TEST Mobile App yet." and **Add a doc** (D is on the project). Click Add a doc only to see the window, then close it **without adding**.

**N5.4 A:** open TEST Sales → Docs. Expected: the empty sentence for TEST Sales and **Add a doc**. Do not add.

**N5.5 C:** open the Projects page (⌘P) and open TEST Sales Pipeline, if C can open it. Docs: expected: **no Add a doc** (C is not on the project and not an admin). If C cannot open the project, record that.

**N5.6 Search.** As D, ⌘K → `engineering docs`. Expected: yolo_training_script.md.

### N6. Mentioned in (task CEO-101)

**N6.1 D:** open CEO-101. Scroll to **Mentioned in** (above the discussion). Expected: a group **Messages** with "#CEO-101 TEST Review before the pilot. TEST QA check." Click it. Expected: the task closes, TEST Engineering → Channel opens and the message is pointed out.

**N6.2 D:** open ERR-102. Add the comment `RT11 same cause as #CEO-101 on save`. Open ERR-102's own Mentioned in. Expected: no section, or the section does not show ERR-102 itself.

**N6.3 D:** open CEO-101. Expected: **Other tasks** shows ERR-102 with the RT11 comment. Click it. Expected: CEO-101 closes and ERR-102 opens (it does not close again by itself).

**N6.4 D:** in TEST Engineering → Channel, send `RT11 wrong key #CEO-1010`. Open CEO-101. Expected: this message is **not** in Mentioned in (CEO-1010 is a different key).

**N6.5 D:** open My report. Write today's update with What you finished: `RT11 fixed the login spacing, see #CEO-101`. Send. Open CEO-101. Expected: **Daily reports** shows D's update. Click it. Expected: My report opens and the update is pointed out.

**N6.6 D:** in CEO-101, add the comment `RT11 notes in @yolo_training_script.md` (type `@yolo` and choose the doc from the list; if no list shows, type the full name). Expected: **Docs** in Mentioned in shows yolo_training_script.md. Click it. Expected: it opens in Drive in a new tab, and CEO-101 stays open.

**N6.7 Privacy. A:** in TEST Sales → Channel, send `RT11 sales note about #CEO-101`. As A, open CEO-101. Expected: Messages shows the TEST Sales message. As D (not in TEST Sales), open CEO-101. Expected: the TEST Sales message is **not** shown.

**N6.8 No mentions.** As D, open a task with no mentions (for example an RT task that no one wrote about). Expected: no "Mentioned in" section at all.

**N6.9** Query Q3.

### N7. Your name

**N7.1 D:** click the name at the bottom of the sidebar. Expected: an item **Your name** after the divider. Click it. Expected: a window "Your name" with First name `TEST` and Last name `Developer`. **Save** is disabled while nothing changed.

**N7.2 D:** clear First name. Expected: Save is disabled. Type `TEST` again.

**N7.3 D:** set Last name to `Developer RT11`. Save. Expected: a short message "Your name is now TEST Developer RT11." The name at the bottom of the sidebar changes at once. Home says "Hi TEST,".

**N7.4 A:** reload, then open TEST Engineering → People and CEO-101. Expected: **TEST Developer RT11** in People and as the assignee. Note: old messages keep the name they were sent with. This is expected. Query Q4.

**N7.5 D: restore.** Open Your name. Set Last name back to `Developer`. Save. Expected: "Your name is now TEST Developer." Query Q4 again.

### N8. Landing page

**N8.1** Sign out in one profile (or use a private window) and open the home page of the app (`/`). Expected:
- The words "owner" and "owners" do **not** appear anywhere on the page (use the browser's find, ⌘F).
- The page has the line "Tasks and errors, each assigned to one person".
- The word "data" does not appear on the page.

### N9. GodsEye follow-up sources (account C)

**N9.1 C:** open Ask GodsEye. Ask `What is in yolo_training_script.md?`. Record the answer and its **sources**. Expected: the sources include yolo_training_script.md.

**N9.2 C:** ask `Say your last answer again`. Expected: the same answer (or very close), and the **same sources** as N9.1. No unrelated files.

**N9.3 C:** ask `Tell me more about it`. Expected: the answer is still about yolo_training_script.md, and the sources are the same doc.

**N9.4 C:** ask `When does the pilot start?`. Expected: Friday at 4 PM in Pune, with a source from the TEST Engineering channel or memory. Then ask `Repeat that`. Expected: the same answer and the same sources.

---

## 5. Queries (select only)

**Q1. Searches that found nothing (last 10).**

```sql
select created_at, query from search_misses
where workspace_id = '[WS]' order by created_at desc limit 10;
```

**Q2. Meaning-search queue (counts only, not the text).**

```sql
select
  (select count(*) from search_embed_queue) as waiting,
  (select count(*) from search_embeddings where workspace_id = '[WS]') as ready;
```

Expected after N3.11 and 2 minutes: `waiting` is 0 or small.

**Q3. Where #CEO-101 is written.**

```sql
select 'message' as kind, m.created_at, m.sender_name as who, left(m.message, 80) as text
from chat_messages m where m.workspace_id = '[WS]' and m.message ilike '%#CEO-101%'
union all
select 'comment', c.created_at, c.author_name, left(c.body, 80)
from issue_comments c where c.workspace_id = '[WS]' and c.body ilike '%#CEO-101%'
union all
select 'report', r.updated_at, null, left(coalesce(r.done_summary, ''), 80)
from eod_reports r where r.workspace_id = '[WS]' and r.done_summary ilike '%#CEO-101%'
order by 2 desc;
```

Expected: the rows of N6. Note: `#CEO-1010` rows also show here (the query is simpler than the app). The app must not show them on CEO-101.

**Q4. D's name.**

```sql
select first_name, last_name, updated_at from profiles
where id = 'a053b1b8-66bd-46fe-a911-126092fcb90d';
```

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: if search works (words, typing errors, filters, meaning, privacy), if the Docs tab and Mentioned in work, if Your name works, if GodsEye follow-up sources are right, the most important open problem, and the counts (Pass / Fail / Unverified).
2. **Results by change.**

   | Change | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Sidebar by position.** For A, B, C, D: the full list of sidebar items that you saw, in order.
4. **Search table.** One row for each search in N3: account, words, the line under the box, the first 5 rows (icon kind, title, place), seconds.
5. **GodsEye table.** For N9.1 to N9.4: question, short answer, sources.
6. **Database results.** Q1 (after N3.10), Q2 (after N3.11), Q3 (after N6.9), Q4 (after N7.4 and N7.5).
7. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
8. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
9. **Full step record.** One row for each step of S0 to N9.4:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords. Leave the RT11 messages, comments and updates; the user removes them later if wanted.
