# CEODesk: retest of the fixes (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the 12 fixes made after the first test report (`CEODesk-Test-Report.md`), and the 5 workspace steps that were blocked (P16.3 to P16.7). All steps give a result in seconds or minutes.

---

## 0. Your task

1. Do the steps in this document in the given order.
2. Use the real user interface in a web browser for each action.
3. Use the Supabase database only to **read** data. Do not change data in the database.
4. Record the time of each step.
5. For each step, write what the result shows (the "inference").
6. At the end, write one report in the format of section 8.

Use the workspace that exists now: **TEST Company** (`0405c32b-0453-4d10-82e9-4b58077e18cc`). In this document, `[WS]` is this ID. Do not make a new account. Do not delete TEST Company.

---

## 1. Data and accounts

| Item | Value |
|---|---|
| App URL | `[APP_URL]` |
| Supabase project ID | `bhpxltmaisvrbvyorvqu` |
| Account A (master admin, title CEO) | `[EMAIL_A]` |
| Account B (admin) | `[EMAIL_B]` |
| Account C (lead of TEST Engineering) | `[EMAIL_C]` |
| Account D (member of TEST Engineering) | `[EMAIL_D]` |
| PDF file from the first test | `TEST-Release.pdf` |
| A copy of that PDF with a new name | `TEST-Retest.pdf` (the same file, renamed) |
| An email address for a test invitation | `[INVITE_EMAIL]` (an address that nobody will use to accept, for example a `+retest` alias of account C) |

Use the same browser profiles as in the first test: one profile for each account.

**Data that exists now (from the first test):**

| Key | Type | Team | Owner |
|---|---|---|---|
| CEO-101 `TEST Build login screen` | Task, Finished | TEST Engineering, project TEST Mobile App | D |
| ERR-102 `TEST App crashes on save` | Error, severity critical, Pending | TEST Engineering | A |
| CEO-103 `TEST Call the bank` | Todo | none | A |
| CEO-104 `TEST Sales deck` | Task, Pending | TEST Sales | A |
| CEO-105, CEO-106 | Tasks | none | B, A |

If the database shows other values, record the difference and use the values that you see.

---

## 2. Rules

### 2.1 General rules
1. Before step R0.1, reload every open browser tab once. This loads the new version of the app.
2. Do one action at a time. Wait for the result before the next action.
3. Use only the words and buttons that you see on the screen. If the screen is different from this document, record the difference. Do not guess.
4. If a step fails, record the failure and continue with the next step.
5. Do not send more than 40 questions to GodsEye in one hour for one account.
6. Put the text `TEST` in the names of the things that you create.

### 2.2 Database rules
1. Use only `select` queries.
2. Do not use `insert`, `update`, `delete`, `alter`, `drop` or `truncate`.
3. Do not read the table `google_drive_connections`. It contains access tokens.
4. Do not copy invitation tokens into the report. Write `[token]` instead.
5. If a query gives an error, record the error and continue.

---

## 3. How to record time

Use the same method as the first test.

| Field | How to get it |
|---|---|
| `start` | The clock time (UTC, to the millisecond if possible) when you click or press the key. |
| `visible` | The clock time when the result is fully visible on the screen. |
| `ui_seconds` | `visible − start`. |
| `db_time` | If the step makes or changes a database row: the `created_at` or `updated_at` of that row. |
| `server_seconds` | `db_time − start`, corrected with the clock difference. |

At the start, run `select now() as database_utc;` and record the difference between your clock and the database clock. Do this 3 times and use the median.

**Speed classes.** Fast: less than 1 s. Acceptable: 1 to 3 s. Slow: 3 to 10 s. Too slow: more than 10 s.
**GodsEye classes.** Fast: less than 10 s. Acceptable: 10 to 20 s. Slow: 20 to 40 s. Too slow: more than 40 s.

Time only the action of the step. Do not include the time to change browser profiles, to type, or to think. If the time includes one of these, write it in the Inference column.

### 3.1 AI inference data
After each GodsEye question, and after each file that you add for GodsEye, run:

```sql
select operation_type, model_name, input_tokens, created_at
from ai_usage_logs
where workspace_id = '[WS]' and created_at >= '[START]'
order by created_at;
```

Replace `[START]` with the `start` time of the step. Record the number of rows of each `operation_type`:

| `operation_type` | Meaning |
|---|---|
| `chat_answer` | The final answer. One row for each question. |
| `chat_summary` | **New.** One summary for each team, for questions about status, updates, today or a team. |
| `query_embed` | The fingerprint of the question. |
| `memory_embed` | AI memory work that was done before the answer (can be 0). |
| `document_index` | **New.** One row for each file that GodsEye reads. |

---

## 4. Result record

Use this table for each step:

| ID | Fix | Account | Action | Expected result | Actual result | Pass / Fail | start | visible | ui_seconds | server_seconds | Class | Inference |
|---|---|---|---|---|---|---|---|---|---|---|---|---|

**Inference:** one or two sentences. Say what the result shows. If the step passes in the screen but you did not examine the database, say so.

---

## 5. Map of the fixes

| Fix | Problem in the first test | Report IDs | Retest steps |
|---|---|---|---|
| F1 | Opening a task removed its owner (or team or project) | Other observations, P8.4 | R1 |
| F2 | GodsEye missed tasks, named the wrong owner, invented a decision | P11.4, P12.4, P12.6, P12.10 | R4 |
| F3 | AI cost logs did not include all AI calls | Section 5 of the report | R4, R5 |
| F4 | "Switch workspace" went back to Home | P16.1 | R7 |
| F5 | The workspace list showed one person too many | P16.1 | R7 |
| F6 | "Create another workspace" did not make a workspace | P16.2 to P16.7 | R7, R8 |
| F7 | Nobody could remove a linked document | P13.8 | R5 |
| F8 | The empty Docs page hid "Add a file for GodsEye only", and the file did not appear | P13.1 | R5 |
| F9 | The due date was saved while the year was not complete (year 0002) | P7.10 | R2 |
| F10 | Reports counted a reopened task as finished | P9.5 | R3 |
| F11 | The latest GodsEye answer was missing after you came back | P12.11 | R4 |
| F12 | People and team lists did not update until a reload | P6.6, P6.7, P14.3 | R6 |
| F13 | Team lead had no "Invite people"; member saw the GodsEye question box; Escape closed the whole invite window | P6.5, P6.2, Other observations | R4, R6 |

---

## 6. Steps

### R0. Start

| ID | Account | Action | Expected result |
|---|---|---|---|
| R0.1 | — | Run the clock query 3 times (section 3). | Record the clock difference. |
| R0.2 | SQL | Run: `select id, first_name, last_name, email from profiles order by email;` | Record the names of A, B, C and D. You use the name of A in R7.6. |
| R0.3 | SQL | Run: `select issue_key, status, assignee_id, department_id, project_id, due_date, updated_at from issues where workspace_id='[WS]' order by issue_key;` | Record all rows. You use them as the "before" values in R1. |
| R0.4 | SQL | Run: `select count(*) from department_members where workspace_id='[WS]';` | Record the number. |
| R0.5 | A, B, C, D | Sign in with each account in its own browser profile. Open TEST Company. | Each account opens Home. |

### R1. Opening a task does not change it (F1)

| ID | Account | Action | Expected result |
|---|---|---|---|
| R1.1 | B | Open Tasks. Open `CEO-101`. Look at Owner, Team, Project. Wait 10 seconds. Close the panel. | Owner shows D (or "Current owner" if B's list does not have D). Team and Project are not empty. |
| R1.2 | SQL | Run the R0.3 query again. | `CEO-101`: `assignee_id`, `department_id`, `project_id` and `updated_at` are the same as in R0.3. |
| R1.3 | C | Open `CEO-101`, then `ERR-102`. Wait 10 seconds on each. Close the panel. | No field changes. |
| R1.4 | D | Open `CEO-101`. Wait 10 seconds. Close the panel. | No field changes. |
| R1.5 | SQL | Run the R0.3 query again. | No row changed since R0.3. Record any change as a failure, with the key and the field. |
| R1.6 | A | Open `CEO-106`. In Owner, choose B. Then choose A again. | Each choice is saved. B gets one `issue_assigned` notification. |
| R1.7 | A | Open `CEO-106`. In Team, choose `TEST Sales`. Then choose "No team". | Each choice is saved (check `department_id` after each choice). |
| R1.8 | A, B | A opens People. B opens People. Wait 10 seconds. Close both. Run the R0.4 query. | The number is the same as in R0.4. Opening the People page does not remove anyone from a team. |

### R2. Due date (F9)

| ID | Account | Action | Expected result |
|---|---|---|---|
| R2.1 | A | Open `CEO-106`. Click in the Due field. Type the month and the day of tomorrow. Type only the first digit of the year (`2`). Stop. | — |
| R2.2 | SQL | While the field is not complete, run: `select due_date, updated_at from issues where issue_key='CEO-106' and workspace_id='[WS]';` | `due_date` is not changed. It does not show a year like `0002`. |
| R2.3 | A | Type the other 3 digits of the year. | The date is saved. `due_date` is tomorrow's date (check with the R2.2 query). |
| R2.4 | A | Choose a date with the calendar button of the field. | The date is saved at once. |
| R2.5 | A | Clear the field (select the text and delete it). Click outside the field. | `due_date` is empty (null). |
| R2.6 | A | Type a year that is not sensible, for example `0005`. Click outside the field. | The field goes back to the last saved value. The database does not show year `0005`. |

### R3. Finished count in Reports (F10)

| ID | Account | Action | Expected result |
|---|---|---|---|
| R3.1 | A | Open Reports. Find the line for the day when `CEO-101` was finished. Record the text (example: "1 task finished"). | Record the number. |
| R3.2 | D | Open `CEO-101`. Change the status to In Progress. | The status is saved. `completed_at` is empty. |
| R3.3 | A | Look at Reports. Do not reload. | `CEO-101` is no longer counted. The number is 1 less than in R3.1. Record the delay. |
| R3.4 | D | Change the status of `CEO-101` to Finished. | `completed_at` is set to now. |
| R3.5 | A | Look at Reports. Do not reload. | `CEO-101` is counted on today's line. It is counted 1 time only. |

### R4. GodsEye (F2, F3, F11, F13)

Before R4.1, make sure that there is an "At risk" report for today.

| ID | Account | Action | Expected result |
|---|---|---|---|
| R4.0 | C | Open Reports. If C has no report for today, send one: mood "At risk", "Anything in your way": `TEST badge printer is broken`. If C has a report for today, make sure that its mood is "At risk". | C has an "At risk" report for today. |
| R4.1 | A | Open GodsEye. Ask: `Which critical error needs my attention?` | The answer names `ERR-102`, says that its severity is critical, and gives A's name as the owner (from R0.2). |
| R4.2 | A | Ask: `Who owns ERR-102?` | A's name. Not D. Not "Developer". |
| R4.3 | A | Ask: `What happened in TEST Sales?` | The answer names `CEO-104` (`TEST Sales deck`), status Pending, owner A. It does not say "no activity". |
| R4.4 | A | Ask: `What did the marketing team decide about the TV ad?` | The answer says first that it does not find this. It does not say that a decision was made. It does not say that `CEO-104` contains a decision. |
| R4.5 | A | Ask: `Who is at risk today and why?` | The answer names C and gives C's reason from the report. If it names an owner for `ERR-102`, the owner is A. |
| R4.6 | A | Ask: `What is the status of the login screen work?` | `CEO-101`, status Finished (from R3.4), owner D (by D's name). |
| R4.7 | C | Open GodsEye. Ask: `What happened in TEST Sales?` | No facts about `TEST Sales deck` or `CEO-104`. C is not in TEST Sales. |
| R4.8 | C | Ask: `Which critical error needs my attention?` | `ERR-102` (C leads TEST Engineering, so C can see it). |
| R4.9 | A | Leave GodsEye. Open Tasks. Come back to GodsEye within 1 minute. | The questions and answers of R4.1 to R4.6 show at once, the last one included. No loading placeholder. |
| R4.10 | A | Open Home. Use the "Ask GodsEye" line. Ask: `Which task has no owner?` Then open GodsEye. | The Home question and its answer are in the GodsEye conversation, without a reload. |
| R4.11 | D | Open `[APP_URL]/workspace/[WS]?view=godseye`. | The page shows "GodsEye is available to the master admin, CEO, admins and team leads." and a "Go to Home" button. There is no question box. Click "Go to Home": Home opens. |

For each question in R4.1 to R4.8 and R4.10, record in section 7.2:
- `answer_seconds`;
- the number of rows of each `operation_type` (section 3.1);
- if the answer is correct (Yes / Partly / No), with the reason.

**Expected AI rows (F3):**
- R4.5 and R4.6 contain "today" or "status". For these questions, record 1 `chat_summary` row for each team that A can see (A sees 2 teams, so 2 rows), and 1 `chat_answer` row.
- R4.1 to R4.4: 1 `chat_answer` row, 0 `chat_summary` rows.
- If you see other numbers, record them. Do not record a failure only for the number of rows.

### R5. Docs (F7, F8, F3)

| ID | Account | Action | Expected result |
|---|---|---|---|
| R5.1 | A | Open Docs. Look below the list. | A section "Only for GodsEye" shows `TEST-Release.pdf` with "GodsEye can read it · 1 page" and a "Remove" button. |
| R5.2 | A | On the row `TEST Public Sample.pdf`, click "More". | The menu has "Remove from Docs". |
| R5.3 | A | Click "Remove from Docs". Confirm. | The file disappears from the list. Run: `select count(*) from google_drive_links where workspace_id='[WS]';` The result is 0. |
| R5.4 | A | Look at Docs (Google Drive is not connected and there are now no links). | The page shows the buttons "Add a link", "Connect Google Drive" and "Add a file for GodsEye only". The "Only for GodsEye" section still shows `TEST-Release.pdf`. |
| R5.5 | A | Click "Add a file for GodsEye only". Choose `TEST-Retest.pdf`. | The page shows "Adding the file for GodsEye. This takes a few seconds…". Then: "Added “TEST-Retest.pdf” for GodsEye (… page). It’s listed under Only for GodsEye." The file appears in "Only for GodsEye". Record the time to the message. |
| R5.6 | SQL | Run: `select id, document_name, source_type, visibility, indexing_status, total_pages, created_at, updated_at from ai_documents where workspace_id='[WS]' order by created_at;` Then run the AI query of section 3.1 from R5.5's `start`. | `TEST-Retest.pdf`: `source_type` = `upload`, `indexing_status` = `indexed`. One `document_index` row. Record `updated_at − created_at`. |
| R5.7 | D | Open Docs. | D sees the files of "Only for GodsEye" that have visibility "company". D does **not** see a "Remove" button on them (D did not add them). |
| R5.8 | A | On `TEST-Retest.pdf`, click "Remove". Read the dialog. Click "Remove". | The dialog says that GodsEye will stop reading the file and that nothing changes in Google Drive. The file disappears. The page shows "Removed “TEST-Retest.pdf”. GodsEye no longer reads it." |
| R5.9 | SQL | Run: `select count(*) from ai_documents where workspace_id='[WS]' and document_name='TEST-Retest.pdf';` and `select count(*) from ai_document_chunks c join ai_documents d on d.id=c.document_id where d.workspace_id='[WS]' and d.document_name='TEST-Retest.pdf';` | Both are 0. |
| R5.10 | A | Reload the Docs page. | `TEST-Retest.pdf` does not come back. `TEST-Release.pdf` is still in "Only for GodsEye". |

Do **not** remove `TEST-Release.pdf`.

### R6. People lists, lead invitations, Escape (F12, F13)

| ID | Account | Action | Expected result |
|---|---|---|---|
| R6.1 | A, B | A and B both open People. Keep both open. | — |
| R6.2 | A | In D's row, in Teams, add `TEST Sales`. | B's People page shows D in TEST Sales without a reload. Record the delay. |
| R6.3 | A | In D's row, in Teams, remove `TEST Sales`. | B's page shows the change without a reload. Record the delay. `department_members` has no row for D in TEST Sales. |
| R6.4 | C, A | A opens TEST Engineering → People. C opens TEST Engineering → People. C clicks "Remove from team" on D. Confirm. | A's page no longer shows D in the team, without a reload. Record the delay. |
| R6.5 | A | On TEST Engineering → People, click "Add people". Add D. | D is in the team again. C's page shows D without a reload. `department_members` has a row for D in TEST Engineering. |
| R6.6 | SQL | Run: `select m.user_id, d.name, m.is_lead from department_members m join departments d on d.id=m.department_id where m.workspace_id='[WS]' order by d.name;` | D is in TEST Engineering. C is lead of TEST Engineering. |
| R6.7 | C | Open the name menu. | The menu has "Invite people". |
| R6.8 | C | Click "Invite people". Look at the role and team options. | Role: Member only. Team: only `TEST Engineering`. A team is required. |
| R6.9 | C | Type `[INVITE_EMAIL]`. Open the Team dropdown. Press Escape one time. | Only the dropdown closes. The invite window stays open. The email is still there. |
| R6.10 | C | Choose `TEST Engineering`. Send the invitation. | The invitation is made. Run: `select email, role, status, department_ids, lead_department_ids, invited_by from workspace_invitations where workspace_id='[WS]' and status='pending';` Role `member`, the team is TEST Engineering, `lead_department_ids` is empty, `invited_by` is C. |
| R6.11 | A | Open People. Do not reload. | The new pending invitation shows. Record if it shows without a reload. |
| R6.12 | C or A | Revoke the invitation ("Revoke invitation"). | Status is `revoked` in the database. Nobody accepts this invitation. |

### R7. Switch and create a workspace (F4, F5, F6)

| ID | Account | Action | Expected result |
|---|---|---|---|
| R7.1 | A | Name menu → "Switch workspace". | The page "Choose a workspace" opens. It shows TEST Company with "4 people", and "Create another workspace". It does **not** go back into TEST Company. |
| R7.2 | A | Go back to TEST Company. Press ⌘K (Ctrl+K). Type `Switch` and choose "Switch workspace". | The same "Choose a workspace" page opens. |
| R7.3 | SQL | Run: `select count(*) from workspace_members where workspace_id='[WS]';` | 4. This is the same number as on the page. |
| R7.4 | A | Click "Create another workspace". | The page "Create another workspace" opens with the field "Company name". It does **not** show "Set up your profile". |
| R7.5 | A | Click the back button of the page. Then click "Create another workspace" again. | The back button goes to "Choose a workspace". The second click opens "Create another workspace" again. |
| R7.6 | A | Type `TEST Second Company`. Click "Create workspace". | The new workspace opens. It is empty. Run the R0.2 query: A's `first_name` and `last_name` are the same as in R0.2. |
| R7.7 | SQL | Run: `select id, name, created_at from workspaces order by created_at;` | 2 workspaces. Record the ID of TEST Second Company as `[WS2]`. A's role in `[WS2]` is `admin` (the owner). |

### R8. The blocked workspace steps (P16.3 to P16.8)

| ID | Account | Action | Expected result |
|---|---|---|---|
| R8.1 | A | In TEST Second Company: make a team `TEST WS2 Team`. Make one task `TEST WS2 task` in that team. Send one chat message `TEST WS2 message` in the team channel. | All operate. Record the task key. |
| R8.2 | A | Look at Tasks, Teams, Channels, Reports and Docs in TEST Second Company. | No data of TEST Company shows (no CEO-101, no TEST Engineering, no TEST-Release.pdf). |
| R8.3 | A | In TEST Second Company, open GodsEye. Ask: `What happened in TEST Sales?` Then ask: `Which critical error needs my attention?` | No data of TEST Company. GodsEye says that it does not find these. Record the AI rows with `[WS2]` in the query of section 3.1. |
| R8.4 | A | Sign out. Sign in. | The page "Choose a workspace" opens with 2 workspaces. The people counts are correct (1 and 4). |
| R8.5 | SQL | Wait 1 minute. Run: `select (select count(*) from ai_index_queue where workspace_id='[WS2]') q, (select count(*) from ai_memory_chunks where workspace_id='[WS2]') m, (select count(*) from ai_usage_logs where workspace_id='[WS2]') u, (select count(*) from issues where workspace_id='[WS2]') i, (select count(*) from chat_messages where workspace_id='[WS2]') c;` | Record the numbers. Some are above 0. |
| R8.6 | B | Sign in as B (if needed). Look at the workspace list. | B sees only TEST Company. B does not see TEST Second Company. |
| R8.7 | A | Open TEST Second Company → People → "Delete workspace". Confirm. | The workspace is deleted. The app shows the workspace list or opens TEST Company. |
| R8.8 | SQL | Run the R8.5 query again. Also run: `select count(*) from workspaces where id='[WS2]';` | All numbers are 0. |
| R8.9 | SQL | Run: `select count(*) from issues where workspace_id='[WS]';` and the R0.3 query. | TEST Company is not changed. |
| R8.10 | A | Sign out. Sign in. | The app opens TEST Company directly (1 workspace). |

### R9. Short check of things that changed in the code

| ID | Account | Action | Expected result |
|---|---|---|---|
| R9.1 | A | Open Tasks. In the list, change the status of `CEO-106` with the status control of the row. | The status is saved. |
| R9.2 | A | Make the browser window narrow (less than 900 pixels). Open Channels. Choose another channel in the "Channel" dropdown. | The chosen channel opens. |
| R9.3 | A | Open Home, Notifications, Tasks, Teams, Reports, Docs, GodsEye with the left navigation. | Each page opens. No error message. |
| R9.4 | A | Press ⌘K, ⌘O, ⌘I, ⌘J (Ctrl on Windows). | Each shortcut operates as in the first test. |

---

## 7. What to write in the report

### 7.1 Results by fix

| Fix | Result (Fixed / Partly fixed / Not fixed / Not tested) | Steps | Evidence |
|---|---|---|---|

Rules:
- "Fixed": all steps of the fix pass, and the database agrees.
- "Partly fixed": some steps pass. Say which step fails.
- "Not tested": a step was blocked. Say why.

### 7.2 GodsEye table

| Step | Account | Question | answer_seconds | chat_answer | chat_summary | query_embed | memory_embed | Correct | Finding |
|---|---|---|---|---|---|---|---|---|---|

Compare each answer with the first test (P11.4, P12.4, P12.6, P12.10) and say if it is better, the same or worse.

### 7.3 Speed table
All steps with `ui_seconds`, slowest first. Show GodsEye answers in a separate list. Compare the GodsEye times with the first test (first test: 8 to 31 seconds).

### 7.4 Live updates table

| Step | Sender → viewer | Delay (s) | What appeared without a reload |
|---|---|---|---|

### 7.5 New problems
Any problem that is not in section 5. Give the step, what you did, what you expected, and what you saw.

### 7.6 Summary
5 lines or fewer:
1. How many fixes are confirmed.
2. The most important problem that is still open.
3. Whether the two workspaces stay separate (R8.2, R8.3, R8.6).
4. Whether the deletion removes all data of the deleted workspace (R8.8).
5. The state that you leave: TEST Company only, with its members, tasks and `TEST-Release.pdf`.

---

## 8. Report format

Write one Markdown report with these sections, in this order:
1. Summary (7.6), with counts: pass, fail, blocked, skipped, unverified.
2. Results by fix (7.1).
3. Failures: ID, fix, expected, observed.
4. GodsEye (7.2).
5. Live updates (7.4).
6. Speed (7.3).
7. New problems (7.5).
8. Full step record (section 4 table for each phase).

Do not include tokens or passwords. Do not include the contents of `google_drive_connections`.
