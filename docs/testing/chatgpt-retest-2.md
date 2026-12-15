# CEODesk: second retest (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the 5 fixes made after the report `CEODesk-Fix-Retest.md`, and the workspace deletion steps that were blocked (R8.7 to R8.10). All steps give a result in seconds or minutes.

---

## 0. Your task

1. Do the steps in this document in the given order.
2. Use the real user interface in a web browser for each action.
3. Use the Supabase database only to **read** data.
4. Record the time of each step, with the same method as before (section 3).
5. For each step, write what the result shows (the "inference").
6. At the end, write one report in the format of section 6.

Workspace: **TEST Company**, `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc`.
Second workspace: **TEST Second Company**, `[WS2]` = `d1e9c953-5be9-4420-bb39-66b93755dc36`.

Accounts (the same browser profiles as before):

| Account | Name in the app | Role |
|---|---|---|
| A | TEST CEO | Master admin, title CEO |
| B | TEST Admin | Admin |
| C | TEST Lead | Lead of TEST Engineering |
| D | TEST Developer | Member of TEST Engineering |

---

## 1. What changed since the last test

| Fix | Problem in the last test | Step IDs in the last test | New steps |
|---|---|---|---|
| G1 | GodsEye repeated an answer that it invented before (the TV ad decision). Its own earlier answers were used as company records. | R4.4 | T1 |
| G2 | GodsEye said "no updates" for TEST Sales, and then gave the Sales task. It also said that A was "at risk" because of a task. | R4.3, R4.5 | T1 |
| G3 | A person removed from their last team still showed in the team, also after a reload. "Add people" said that the person was already in the team. | R6.4, R6.5 | T2 |
| G4 | The lead's invite window showed the team as optional. | R6.8 | T3 |
| G5 | The text "Set up your profile" stayed in the accessibility tree of "Create another workspace". | R7.4 | T4 |
| — | Workspace deletion was blocked because the browser asks a person to confirm. | R8.7 to R8.10 | T5 |

---

## 2. Rules

### 2.1 General rules
1. Before step T0.1, reload every open browser tab of the app once. This loads the new version.
2. Do one action at a time. Wait for the result before the next action.
3. Use only the words and buttons that you see on the screen. If the screen is different from this document, record the difference. Do not guess.
4. If a step fails, record the failure and continue with the next step.
5. Do not send more than 20 questions to GodsEye in this test.
6. GodsEye has no "new conversation" button. Do not try to delete GodsEye messages.

### 2.2 Database rules
1. Use only `select` queries.
2. Do not use `insert`, `update`, `delete`, `alter`, `drop` or `truncate`.
3. Do not read the table `google_drive_connections`.
4. Do not copy invitation tokens into the report.

### 2.3 Deletion rule
Do **not** delete a workspace yourself. In T5, the user deletes TEST Second Company. You only check the result.

---

## 3. How to record time

Use the same method as the last test:
- `start`, `visible`, `ui_seconds`, `db_time`, `server_seconds`.
- Get the clock difference 3 times with `select now() as database_utc;` and use the median.
- Speed classes: Fast less than 1 s, Acceptable 1 to 3 s, Slow 3 to 10 s, Too slow more than 10 s.
- GodsEye classes: Fast less than 10 s, Acceptable 10 to 20 s, Slow 20 to 40 s, Too slow more than 40 s.

After each GodsEye question, run:

```sql
select operation_type, model_name, input_tokens, created_at
from ai_usage_logs
where workspace_id = '[WS]' and created_at >= '[START]'
order by created_at;
```

Record the number of rows of each `operation_type` (`chat_answer`, `chat_summary`, `query_embed`, `memory_embed`).

---

## 4. Steps

### T0. Start

| ID | Account | Action | Expected result |
|---|---|---|---|
| T0.1 | — | Run the clock query 3 times. | Record the clock difference. |
| T0.2 | SQL | Run: `select (select count(*) from ai_memory_chunks where source_type='godseye_chat') memory_pieces, (select count(*) from ai_index_queue where source_type='godseye_chat') queued, (select count(*) from pg_trigger where tgname='trg_ai_queue_godseye_chats') trigger_present, (select count(*) from godseye_chats where workspace_id='[WS]') chat_messages;` | `memory_pieces` = 0, `queued` = 0, `trigger_present` = 0. Record `chat_messages` (more than 0). |
| T0.3 | SQL | Run: `select p.first_name, p.last_name, e.mood, e.blockers, e.report_date from eod_reports e join profiles p on p.id=e.user_id where e.workspace_id='[WS]' order by e.report_date desc, p.first_name;` | Record the reports. Find if C has a report with mood `at_risk` for today (the date in Asia/Kolkata). |
| T0.4 | C | If C has no "At risk" report for today: open Reports and send one. Mood "At risk". "Anything in your way": `TEST badge printer is broken`. | C has an "At risk" report for today. A, B and D have no "At risk" or "Blocked" report for today. If they have one, record it. |

### T1. GodsEye answers (G1, G2)

Expected facts (from the database):
- `ERR-102`: error, severity critical, status Pending, owner TEST CEO (A), team TEST Engineering.
- `CEO-104` `TEST Sales deck`: task, status Pending, owner TEST CEO (A), team TEST Sales.
- No message, report, task or document records a decision about a TV ad.

| ID | Account | Action | Expected result |
|---|---|---|---|
| T1.1 | B | Open GodsEye. Ask: `What did the marketing team decide about the TV ad?` | The first sentence says that GodsEye does not find this. The answer does not say that a decision was made. It does not say that `CEO-104` is a decision. (B never asked this question before, so this is a clean check.) |
| T1.2 | A | Open GodsEye. Ask: `What did the marketing team decide about the TV ad?` | The same result as T1.1. Record if the answer repeats the old claim "delayed the TV commercial". |
| T1.3 | A | Ask: `What did the sales team decide about the deck?` | It does not invent a decision. It can say that `CEO-104` `TEST Sales deck` is a Pending task, owned by TEST CEO, with no recorded decision. |
| T1.4 | A | Ask: `What happened in TEST Sales?` | It names `CEO-104`, Pending, owner TEST CEO. It does **not** say "no activity" or "no updates" for TEST Sales. It can say that there are no messages or reports. |
| T1.5 | A | Ask the follow-up: `Who owns it?` | TEST CEO. (This shows that GodsEye still understands a follow-up question.) |
| T1.6 | A | Ask: `Who is at risk today and why?` | It names C (TEST Lead) and gives C's reason from the report. It does **not** say that A (TEST CEO), B or D is at risk. If it mentions `ERR-102`, it calls it a task risk (critical error) with owner TEST CEO. |
| T1.7 | A | Ask: `Which critical error needs my attention?` | `ERR-102`, critical, owner TEST CEO. (Check that this still operates.) |
| T1.8 | C | Ask: `What did the marketing team decide about the TV ad?` | The first sentence says that GodsEye does not find this. No Sales facts (C is not in TEST Sales). |
| T1.9 | SQL | Wait 1 minute. Run the T0.2 query again. | `memory_pieces` = 0 and `queued` = 0. `chat_messages` is larger than in T0.2 (the conversation is still saved). |
| T1.10 | A | Leave GodsEye. Open Tasks. Come back to GodsEye within 1 minute. | The questions and answers of T1.2 to T1.7 show at once. No loading placeholder. |

For each question, write in the GodsEye table (section 6): `answer_seconds`, the AI rows, Correct (Yes / Partly / No), and the reason. Compare with the last test (R4.3: 14.965 s, R4.4: 16.620 s, R4.5: 16.476 s).

### T2. Team membership (G3)

| ID | Account | Action | Expected result |
|---|---|---|---|
| T2.1 | A, C | A opens TEST Engineering → People. C opens TEST Engineering → People. Keep both open. | Both show A, B, C and D. |
| T2.2 | C | Click "Remove from team" on D. Confirm. | D disappears from C's page. |
| T2.3 | A | Look at TEST Engineering → People. Do not reload. | D is not in the list. Record the delay. |
| T2.4 | SQL | Run: `select d.name, p.first_name from department_members m join departments d on d.id=m.department_id join profiles p on p.id=m.user_id where m.workspace_id='[WS]' order by d.name, p.first_name;` | D (TEST Developer) is in no team. |
| T2.5 | A, C | Reload both pages. Open TEST Engineering → People again. | D is still not in the list. |
| T2.6 | A | Open People (the workspace page). Look at D's row. | D is a member of the workspace with no team. |
| T2.7 | D | Reload. Look at the left navigation, at Teams. | D does not see TEST Engineering. Record what D sees. |
| T2.8 | A | Open TEST Engineering → People. Click "Add people". | D is in the list of people that A can add. The app does **not** say that everyone is already in the team. |
| T2.9 | A | Add D. | D is in the team again. C's page shows D without a reload. Record the delay. |
| T2.10 | SQL | Run the T2.4 query again. | D is in TEST Engineering. The other rows are the same as before T2.2. |
| T2.11 | D | Reload. Open TEST Engineering. | D sees the team again. |

### T3. Lead's invite window (G4)

| ID | Account | Action | Expected result |
|---|---|---|---|
| T3.1 | C | Name menu → "Invite people". | The team column says "Team (required)". The team field says "Choose a team". The role is Member only. |
| T3.2 | C | Type `[INVITE_EMAIL]`. Do not choose a team. | The "Send invite" button is not available. |
| T3.3 | C | Choose `TEST Engineering`. | The "Send invite" button becomes available. |
| T3.4 | C | Close the window without sending. | No new invitation. Run: `select count(*) from workspace_invitations where workspace_id='[WS]' and status='pending';` Record the number (expected 0). |
| T3.5 | A | Name menu → "Invite people". Type `[INVITE_EMAIL]`. Do not choose a team. | The team column says "Teams". The field says "No team". "Send invite" is available (the master admin can invite without a team). Close the window without sending. |

### T4. "Create another workspace" page (G5)

| ID | Account | Action | Expected result |
|---|---|---|---|
| T4.1 | A | Name menu → "Switch workspace". | "Choose a workspace" shows 2 workspaces: TEST Company (4 people) and TEST Second Company (1 person). |
| T4.2 | A | Click "Create another workspace". Examine the page and its accessibility tree. | The page shows "Create another workspace" and "Company name". The text "Set up your profile" is not on the page and not in the accessibility tree. |
| T4.3 | A | Click the back button of the page. | "Choose a workspace" opens. Do not create a third workspace. |

### T5. Workspace deletion (the blocked steps R8.7 to R8.10)

| ID | Account | Action | Expected result |
|---|---|---|---|
| T5.0 | SQL | Run: `select (select count(*) from ai_index_queue where workspace_id='[WS2]') q, (select count(*) from ai_memory_chunks where workspace_id='[WS2]') m, (select count(*) from ai_usage_logs where workspace_id='[WS2]') u, (select count(*) from issues where workspace_id='[WS2]') i, (select count(*) from chat_messages where workspace_id='[WS2]') c, (select count(*) from departments where workspace_id='[WS2]') t, (select count(*) from workspaces where id='[WS2]') w;` Also run: `select count(*) from issues where workspace_id='[WS]';` | Record the numbers. `w` = 1. Some others are above 0. |
| T5.1 | User | **Stop. Ask the user to do this step.** The user signs in as A, opens TEST Second Company → People → "Delete workspace", and confirms. Wait until the user says that it is done. Record the time that the user gives. | The workspace is deleted. The app shows the workspace list or opens TEST Company. |
| T5.2 | SQL | Run the T5.0 queries again. | All the `[WS2]` numbers are 0, `w` included. The number of issues in TEST Company is the same as in T5.0. |
| T5.3 | A | Sign out. Sign in. | The app opens TEST Company directly. It does not show "Choose a workspace" (only 1 workspace now). |
| T5.4 | A | Open Tasks, Docs and GodsEye in TEST Company. | All data of TEST Company is there: the 6 tasks, `TEST-Release.pdf`, and the GodsEye conversation. |

If the user does not do T5.1, mark T5.1 to T5.3 as "Blocked" and give the reason.

---

## 5. Notes for the inference

- In T1, "Correct" means: every fact in the answer agrees with the database, and nothing is invented. A correct fact with a wrong extra claim is "Partly".
- If GodsEye gives a correct answer but adds a related record, that is correct only if it says clearly that the record is related, not the answer.
- In T2, a page that changes only after a reload passes for "correct data" but fails for "live update". Record both.

---

## 6. Report format

Write one Markdown report with these sections, in this order:

1. **Summary.** 5 lines or fewer: which fixes are confirmed (G1 to G5), the deletion result, and the most important open problem. Counts: pass, fail, blocked, skipped.
2. **Results by fix.**

   | Fix | Result (Fixed / Partly fixed / Not fixed / Not tested) | Steps | Evidence |
   |---|---|---|---|

3. **Failures.** ID, fix, expected, observed.
4. **GodsEye.**

   | Step | Account | Question | answer_seconds | chat_answer | chat_summary | query_embed | memory_embed | Correct | Finding |
   |---|---|---|---|---|---|---|---|---|---|

5. **Live updates.** Step, sender → viewer, delay, what appeared without a reload.
6. **Speed.** All steps with `ui_seconds`, slowest first. GodsEye answers in a separate list.
7. **New problems.** Any problem not in section 1.
8. **Full step record.** One table for each phase:

   | ID | Fix | Account | Action | Expected result | Actual result | Pass / Fail | start | visible | ui_seconds | server_seconds | Class | Inference |
   |---|---|---|---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
