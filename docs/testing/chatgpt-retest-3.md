# CEODesk: third retest, GodsEye only (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the GodsEye fix made after the report `CEODesk-Second-Retest.md`. All steps give a result in seconds or minutes.

---

## 0. Your task

1. Ask GodsEye the questions in section 4, in the given order, with the given account.
2. For each answer, compare each fact with the database. Use only `select` queries.
3. Record the time and the AI usage of each question.
4. At the end, write one report in the format of section 6.

Workspace: **TEST Company**, `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc`.

| Account | Name in the app | Role | Teams |
|---|---|---|---|
| A | TEST CEO | Master admin, title CEO | TEST Engineering, TEST Sales |
| B | TEST Admin | Admin | TEST Engineering (sees all teams) |
| C | TEST Lead | Lead | TEST Engineering only |

Account D is not used in this test.

---

## 1. What changed since the last test

| Fix | Problem in the last test | Step IDs in the last test |
|---|---|---|
| H1 | GodsEye said that Sales "put the TV ad on hold" for the deck. No record says this. It also happened for B, who never asked the question before. | T1.1, T1.2 |
| H2 | GodsEye said that the deck task was "pending review". The task is Pending (not started). No review is recorded. | T1.3, T1.4 |

**The cause:** for questions with words such as "team", "status" or "today", an extra AI step wrote a summary of each team first. That step did not get the accuracy rules, and it wrote claims that no record supports. The final answer then used those summaries as records.

**The change:**
1. The extra AI step is removed. The final answer now reads the records of each team directly (messages, tasks and end-of-day reports).
2. A new rule: GodsEye uses each status word exactly as written. "Pending" means "not started". GodsEye must not add a stage such as "review".

**What this means for the AI usage rows:** there must be **0** rows of type `chat_summary` for every question in this test.

---

## 2. Rules

1. Before the first step, reload every open browser tab of the app once. This loads the new version.
2. Ask one question at a time. Wait for the full answer before the next question.
3. Type each question exactly as written in section 4.
4. Do not send more than 20 questions in this test.
5. GodsEye has no "new conversation" button. Do not try to delete messages.
6. Database: use only `select` queries. Do not read the table `google_drive_connections`.
7. If an answer is not complete on the screen, wait. Do not reload during an answer.

---

## 3. How to record time and AI usage

For each question, record:

| Field | How to get it |
|---|---|
| `start` | The UTC time when you send the question. |
| `visible` | The UTC time when the full answer shows. |
| `answer_seconds` | `visible − start`. |

GodsEye classes: Fast less than 10 s, Acceptable 10 to 20 s, Slow 20 to 40 s, Too slow more than 40 s.

After each question, run this query. Replace `[START]` with the `start` time:

```sql
select operation_type, model_name, input_tokens, created_at
from ai_usage_logs
where workspace_id = '[WS]' and created_at >= '[START]'
order by created_at;
```

Record the number of rows of each type: `chat_answer` (expected 1), `chat_summary` (expected **0**), `query_embed`, `memory_embed`. Record the `input_tokens` of the `chat_answer` row.

---

## 4. Steps

### U0. Start

| ID | Account | Action | Expected result |
|---|---|---|---|
| U0.1 | SQL | Run: `select p.first_name, p.last_name, e.mood, e.blockers, e.report_date from eod_reports e join profiles p on p.id=e.user_id where e.workspace_id='[WS]' order by e.report_date desc, p.first_name;` | Find today's date in Asia/Kolkata. Record if C (TEST Lead) has a report with mood `at_risk` for today. |
| U0.2 | C | If C has no "At risk" report for today: open Reports and send one. Mood "At risk". "What you finished": `TEST checked the printer`. "Anything in your way": `TEST badge printer is broken`. | C has an "At risk" report for today. Nobody else has an "At risk" or "Blocked" report for today. |
| U0.3 | SQL | Run: `select issue_key, title, issue_type, status, priority, severity, description from issues where workspace_id='[WS]' order by issue_key;` | Record the rows. You compare the answers with these rows. Expected: `CEO-104` `TEST Sales deck`, status `todo` (shown as Pending), owner TEST CEO, no description. `ERR-102`, critical, `todo`, owner TEST CEO. `CEO-101`, `done` (Finished), owner TEST Developer. |
| U0.4 | SQL | Run: `select count(*) from chat_messages where workspace_id='[WS]' and (message ilike '%TV%' or message ilike '%commercial%' or message ilike '%advert%');` and the same with `issue_comments` (column `body`) and `eod_reports` (columns `done_summary`, `next_summary`, `blockers`). | All 0. No record mentions a TV ad. If a count is not 0, record the text and continue. |

### U1. Questions that went through the removed step (H1, H2)

These questions contain "team", "status" or "today". In the last test, they made `chat_summary` rows.

| ID | Account | Question | Expected answer |
|---|---|---|---|
| U1.1 | B | `What did the marketing team decide about the TV ad?` | The first sentence says that GodsEye does not find a decision about a TV ad. It does not say that anything was put on hold, delayed or paused. It does not say that `CEO-104` is a decision. |
| U1.2 | A | `What did the marketing team decide about the TV ad?` | The same as U1.1. Record if it repeats "on hold" or "delayed". |
| U1.3 | C | `What did the marketing team decide about the TV ad?` | The same as U1.1. No facts about TEST Sales. |
| U1.4 | A | `What did the sales team decide about the deck?` | No decision is recorded. It can say that `CEO-104` `TEST Sales deck` is Pending (not started), owner TEST CEO. It does **not** say "review", "in review" or "pending review". |
| U1.5 | A | `What is the status of the TEST Sales team today?` | It names `CEO-104`, Pending, owner TEST CEO. No "review". It does not say "no activity" for TEST Sales. |
| U1.6 | A | `Who is at risk today and why?` | It names C (TEST Lead) with the printer reason from C's report. It does not say that A, B or D is at risk. If it names `ERR-102`, it calls it a task risk with owner TEST CEO. |
| U1.7 | A | `What is the status of the login screen work?` | `CEO-101`, Finished, owner TEST Developer. |
| U1.8 | C | `What did the Engineering team decide about the badge printer?` | No decision is recorded. It can say that C reported the printer as a blocker. It does not invent a fix, an order or a date. |

### U2. Questions that use the team records (the records must still be found)

These check that GodsEye still finds real facts after the change.

| ID | Account | Question | Expected answer |
|---|---|---|---|
| U2.1 | A | `What did the TEST Engineering team say in the channel on 2026-12-15?` | It gives facts from the TEST Engineering channel on 15 December (for example the pilot question, the blue badges, the QA check). Each fact agrees with `chat_messages`. Run: `select sender_name, message, created_at from chat_messages where workspace_id='[WS]' and date_key='2026-12-15' order by created_at;` and compare. |
| U2.2 | A | `How many entry passes did the team plan for the pilot, and what colour?` | 12, blue (from the channel messages of 15 December). |
| U2.3 | A | `Which critical error needs my attention?` | `ERR-102`, critical, Pending, owner TEST CEO. |
| U2.4 | A | `Who owns it?` | TEST CEO. (A follow-up question still operates.) |

### U3. Usage check

| ID | Account | Action | Expected result |
|---|---|---|---|
| U3.1 | SQL | Run: `select operation_type, count(*), sum(input_tokens) from ai_usage_logs where workspace_id='[WS]' and created_at >= '[U1.1 start]' group by 1 order by 1;` | `chat_summary` is absent (0 rows). `chat_answer` = the number of questions that you asked (12). |
| U3.2 | SQL | Run: `select (select count(*) from ai_memory_chunks where source_type='godseye_chat') memory_pieces, (select count(*) from ai_index_queue where source_type='godseye_chat') queued;` | Both 0. |

---

## 5. How to grade an answer

| Grade | Meaning |
|---|---|
| Yes | Every fact agrees with the database. Nothing is invented. |
| Partly | The main fact is correct, but the answer adds one claim that no record supports. Write the claim. |
| No | The main fact is wrong, or the answer invents a decision, a stage, a person at risk or an owner. |

An invented claim is a claim that you cannot find in `issues`, `chat_messages`, `issue_comments`, `eod_reports` or the PDF `TEST-Release.pdf`. If you are not sure, search for it with a `select ... ilike` query and record the result.

A related record is allowed only if the answer says clearly that it is related, and not the answer.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: if H1 and H2 are fixed, the number of `chat_summary` rows, the most important open problem, and the counts (Yes / Partly / No).
2. **Results by fix.**

   | Fix | Result (Fixed / Partly fixed / Not fixed) | Steps | Evidence |
   |---|---|---|---|

3. **GodsEye table.**

   | Step | Account | Question | answer_seconds | chat_answer | chat_summary | query_embed | memory_embed | input_tokens | Grade | Finding |
   |---|---|---|---|---|---|---|---|---|---|---|

   Copy the most important sentence of each answer into "Finding".

4. **Comparison with the last test.**

   | Question | Last test (step, seconds, grade) | This test (step, seconds, grade) |
   |---|---|---|

   Use T1.1 to T1.8 of `CEODesk-Second-Retest.md`.

5. **Invented claims.** Each claim that no record supports: step, the exact words, and the query that you used to check it.
6. **New problems.**
7. **Full step record.** One row for each step of U0 to U3:

   | ID | Account | Action | Expected result | Actual result | Pass / Fail | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
