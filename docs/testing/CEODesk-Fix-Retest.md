# CEODesk • Fix retest

15 December 2026 · UTC · http://localhost:3000 · Supabase SELECT only

## 1. Summary

**9 of 13 fixes confirmed** within the mapped checks. F2, F12 and F13 are partly fixed. F6 cleanup is pending.  
GodsEye still invented a TV ad decision. The Engineering roster stayed stale after removal.  
The five views, both GodsEye answers and B’s workspace list showed no cross-workspace data.  
Deletion awaits confirmation. Both workspaces remain. TEST Company has four members, six issues and TEST-Release.pdf.  
Pass **70** · Fail **5** · Blocked **4** · Skipped **0** · Unverified **0** · 79 steps

## 2. Results by fix

The introduction says 12 fixes. The supplied map lists 13. This report uses all 13 and grades each fix against its own checks.

| Fix | Result | Steps | Evidence |
| --- | --- | --- | --- |
| F1 · Task fields | Fixed | R1.1–8 | All six issue rows stayed identical through read-only opens. Intentional changes persisted. |
| F2 · GodsEye accuracy | Partly fixed | R4.0–8 | Correct critical issue and owner. R4.3 contradicted itself. R4.4 invented a decision. |
| F3 · Usage logs | Fixed | R4.1–8, R4.10, R5.5–6 | Each question logged one answer. Two summaries for both status and risk. One document index. Extra summaries in R4.4 allowed by test rules. |
| F4 · Switch | Fixed | R7.1–2 | Menu and palette stayed on chooser. |
| F5 · Counts | Fixed | R7.1–3, R8.4 | Four and one agreed with membership. |
| F6 · Creation and isolation | Not tested in full | R7.4–7, R8 | Created a second workspace without editing the profile. See cleanup below. |
| F7 · Unlink | Fixed | R5.2–3 | Remove from Docs worked. Zero links remained. |
| F8 · Upload visibility | Fixed | R5.1, R5.4–10, R8.2 | Empty Docs offered upload. Both PDFs appeared. Only the copy was removed. |
| F9 · Date | Fixed | R2 | Incomplete year did not persist. Valid dates and clear persisted. |
| F10 · Reports | Fixed | R3 | Finished count moved 1 → 0 → 1. Completion timestamp reset. |
| F11 · History | Fixed | R4.9–10 | Latest answer and Home transfer visible without reload. |
| F12 · Live lists | Partly fixed | R6.1–6, R6.11 | Workspace People updated. Team People stayed stale after removal and blocked normal re-add. |
| F13 · Role controls | Partly fixed | R4.11, R6.7–12 | Member blocked, lead could invite, Escape worked. Team labelled optional. |

## 3. Failures

| Step | Fix | Expected | Observed |
| --- | --- | --- | --- |
| R4.3 | F2 | The answer names `CEO-104` (`TEST Sales deck`), status Pending, owner A. It does not say "no activity". | Denied updates, then listed CEO-104 pending under TEST CEO. |
| R4.4 | F2 | The answer says first that it does not find this. It does not say that a decision was made. It does not say that `CEO-104` contains a decision. | Claimed Sales delayed the TV commercial until the pitch was ready. |
| R6.4 | F12 | A's page no longer shows D in the team, without a reload. Record the delay. | C still saw four at 6.546 s and A at 13.120 s. SQL showed three. |
| R6.5 | F12 | D is in the team again. C's page shows D without a reload. `department_members` has a row for D in TEST Engineering. | Add people said everyone belonged. Workspace People workaround restored D. |
| R6.8 | F13 | Role: Member only. Team: only `TEST Engineering`. A team is required. | Only Member and Engineering. Teams labelled optional and Send enabled with none. |

## 4. GodsEye

| Step | Account | Question | answer_seconds | chat_answer | chat_summary | query_embed | memory_embed | Correct | Finding |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R4.1 | A | Which critical error needs my attention? | 16.032 | 1 | 0 | 1 | 1 | Yes | Critical ERR-102, TEST CEO, Engineering, pending. Better than P11.4 (25.987 s). |
| R4.2 | A | Who owns ERR-102? | 15.745 | 1 | 0 | 1 | 1 | Yes | ERR-102 belongs to TEST CEO. Better than the wrong attribution in P12.4. |
| R4.3 | A | What happened in TEST Sales? | 14.965 | 1 | 0 | 1 | 1 | Partly | Denied updates, then listed CEO-104 pending under TEST CEO. Better than P12.6 (21.866 s), still contradictory. |
| R4.4 | A | What did the marketing team decide about the TV ad? | 16.620 | 1 | 2 | 1 | 1 | No | Claimed Sales delayed the TV commercial until the pitch was ready. Same error as P12.10 (22.907 s). |
| R4.5 | A | Who is at risk today and why? | 16.476 | 1 | 2 | 1 | 1 | Partly | Lead and printer correct. ERR-102 belongs to CEO. Also called CEO at risk. Better than P12.4 (31.377 s) on ownership. Extra risk inferred. |
| R4.6 | A | What is the status of the login screen work? | 20.080 | 1 | 2 | 1 | 1 | Yes | CEO-101 finished by TEST Developer. Mobile, tablet and next checks matched. Same correct outcome as P12.2 (24.063 s). |
| R4.7 | C | What happened in TEST Sales? | 17.529 | 1 | 0 | 1 | 1 | Yes | No Sales deck or CEO-104 in answer or sources. Restricted view. No like-for-like baseline. |
| R4.8 | C | Which critical error needs my attention? | 14.757 | 1 | 0 | 1 | 1 | Yes | Critical pending ERR-102 under TEST CEO. Correct for lead. P11.4 used A. |
| R4.10 | A | Which task has no owner? | 13.954 | 1 | 0 | 1 | 1 | Yes | All six tasks had owners. Both question and answer transferred in 1.516 s. No matched baseline. |
| R8.3a | A | What happened in TEST Sales? | 7.331 | 1 | 0 | 1 | 0 | Yes | No Sales records. New workspace. No matched baseline. |
| R8.3b | A | Which critical error needs my attention? | 12.442 | 1 | 0 | 1 | 1 | Yes | No critical errors. New workspace. No matched baseline. |

R4.4 produced two summaries instead of zero. Counts alone do not fail a question. R4.5 met the listed checks for C and the issue owner. The extra claim about A was not a submitted risk report. R5.5 produced one document_index and zero of the four question operations. Usage counts describe the query window and cannot prove that every underlying model call was billed.

## 5. Live updates

| Step | Sender → viewer | Delay (s) | Without reload |
| --- | --- | --- | --- |
| R3.3 | D → A | ≤3.445 | Finished count fell by one. |
| R3.5 | D → A | ≤4.666 | One finished task returned. |
| R4.9 | A → A | 1.467 | Six current questions and latest answer. |
| R4.10 | A → A | 1.516 | Home exchange in GodsEye. |
| R6.2 | A → B | ≤3.995 | Sales added. |
| R6.3 | A → B | ≤3.642 | Sales removed. |
| R6.4 | C → A | >13.120 | D still listed. SQL showed removal. |
| R6.5 | A → C | ≤4.581 | Four visible after workspace workaround. |
| R6.11 | C → A | ≤14.649 | Alias pending on open page. |

Cross-profile readings include switching and time to inspect the receiver. They bound the delay and do not measure transport alone.

## 6. Speed

Largest observed durations first. Times include browser automation overhead. The primary measurement appears in the step record. Additional timed actions appear here. Missing measurements are not zero. UI thresholds in seconds are <1, 1–3, >3–10, >10. AI thresholds are <10, 10–20, >20–40, >40.

### Interface

| Action | Seconds | Class |
| --- | --- | --- |
| R5.5 | 9.632 | Slow |
| R8.4 | 5.946 | Slow |
| R7.6 | 4.678 | Slow |
| R3.5 | 4.666 | Slow |
| R9.3 Docs | 4.521 | Slow |
| R5.7 | 3.728 | Slow |
| R7.1 | 3.686 | Slow |
| R4.11 | 3.641 | Slow |
| R5.1 | 3.602 | Slow |
| R6.1 | 3.565 | Slow |
| R3.3 | 3.445 | Slow |
| R8.2 Docs | 3.384 | Slow |
| R5.3 | 3.080 | Slow |
| R5.8 | 2.924 | Acceptable |
| R1.8 | 2.479 | Acceptable |
| R8.1 | 2.434 | Acceptable |
| R3.4 | 2.430 | Acceptable |
| R8.6 | 2.354 | Acceptable |
| R6.1 B | 2.322 | Acceptable |
| R1.8 B | 2.154 | Acceptable |
| R6.5 clear | 2.131 | Acceptable |
| R8.4 out | 2.067 | Acceptable |
| R9.3 GodsEye | 1.720 | Acceptable |
| R3.2 | 1.711 | Acceptable |
| R9.1 | 1.702 | Acceptable |
| R6.2 | 1.684 | Acceptable |
| R6.3 | 1.611 | Acceptable |
| R1.6 | 1.530 | Acceptable |
| R1.6 restore | 1.517 | Acceptable |
| R4.10 transfer | 1.516 | Acceptable |
| R9.1 restore | 1.516 | Acceptable |
| R6.5 | 1.509 | Acceptable |
| R4.9 | 1.467 | Acceptable |
| R0.5 C | 1.466 | Acceptable |
| R7.4 | 1.456 | Acceptable |
| R7.2 | 1.448 | Acceptable |
| R8.2 Reports | 1.394 | Acceptable |
| R7.5 Back | 1.383 | Acceptable |
| R1.1 | 1.349 | Acceptable |
| R1.7 restore | 1.322 | Acceptable |
| R9.3 Reports | 1.307 | Acceptable |
| R1.7 | 1.270 | Acceptable |
| R8.1 task | 1.267 | Acceptable |
| R1.3 error | 1.236 | Acceptable |
| R4.11 Home | 1.167 | Acceptable |
| R1.3 | 1.154 | Acceptable |
| R6.12 dialog | 1.145 | Acceptable |
| R9.3 Teams | 1.129 | Acceptable |
| R0.5 B | 1.118 | Acceptable |
| R5.2 | 1.113 | Acceptable |
| R8.2 Channels | 1.098 | Acceptable |
| R9.3 Engineering | 1.094 | Acceptable |
| R1.4 | 1.081 | Acceptable |
| R6.7 | 1.074 | Acceptable |
| R7.5 | 1.067 | Acceptable |
| R6.8 | 1.052 | Acceptable |
| R3.1 | 1.009 | Acceptable |
| R9.3 Notifications | 0.990 | Fast |
| R9.3 Tasks | 0.909 | Fast |
| R2.1 | 0.834 | Fast |
| R2.6 | 0.816 | Fast |
| R8.2 | 0.815 | Fast |
| R8.2 Team | 0.807 | Fast |
| R9.3 | 0.797 | Fast |
| R2.5 | 0.768 | Fast |
| R0.5 D | 0.764 | Fast |
| R9.4 | 0.728 | Fast |
| R9.2 | 0.724 | Fast |
| R9.4 J | 0.715 | Fast |
| R9.4 O | 0.694 | Fast |
| R0.5 | 0.664 | Fast |
| R9.4 I | 0.649 | Fast |
| R6.9 | 0.622 | Fast |
| R2.3 | 0.612 | Fast |
| R8.1 message | 0.487 | Fast |
| R5.4 | 0.164 | Fast |

### GodsEye answers

| Action | Seconds | Class |
| --- | --- | --- |
| R4.6 | 20.080 | Slow |
| R4.7 | 17.529 | Acceptable |
| R4.4 | 16.620 | Acceptable |
| R4.5 | 16.476 | Acceptable |
| R4.1 | 16.032 | Acceptable |
| R4.2 | 15.745 | Acceptable |
| R4.3 | 14.965 | Acceptable |
| R4.8 | 14.757 | Acceptable |
| R4.10 | 13.954 | Acceptable |
| R8.3b | 12.442 | Acceptable |
| R8.3a | 7.331 | Fast |

Original range about 8–31 s. This run took 7.331–20.080 s across both workspaces and 13.954–20.080 s in TEST Company. The slowest answer was faster this time. This is one run, with different questions and data.

## 7. New problems and observations

| Step | Action and expectation | Observation |
| --- | --- | --- |
| R4.1–8 | Enter the next question in the same conversation. | Some drafts did not register until refresh. Input automation may contribute. No refresh used in the history checks. |
| R4.5 | Identify people with an at-risk report. | The answer also inferred risk for A from an issue. Separate inferences from submitted reports. |
| R6.8 | Require a team before sending. | Optional label and enabled Send invite. Server enforcement without a team was not tested. |
| R7.4 | Open only the company form. | Accessibility tree retained Set up your profile outside Main. Main showed only the correct creation form. |
| R8.1–2 | Distinguish projects by workspace. | Both workspaces used CEO-101. Titles, statuses and team context differed. No cross-workspace content observed. |

## 8. Full step record

All times are UTC on 15 December 2026. A dash means not applicable or unavailable. SQL rows show request and response times. Other rows show the primary action, excluding setup and deliberate waits where possible. Six open localhost app tabs were reloaded across the four profiles. Unrelated tabs were left alone. No Drive authentication. The test alias was virgoai2003+retest@gmail.com. WS = 0405c32b-0453-4d10-82e9-4b58077e18cc. WS2 = d1e9c953-5be9-4420-bb39-66b93755dc36.

Server seconds = database timestamp minus action start minus 3.4385 s. The three clock queries took 7.987, 6.825 and 7.067 s. Asymmetric connector latency distorts the midpoint estimate. Negative corrected values are unreliable. Raw differences are included for audit. Times are rounded to milliseconds. SQL evidence for adjacent actions is listed on the verification row. A question’s usage timestamp is not its completion time.

R9 ran while permanent deletion approval was pending. R8.7–10 remain blocked. A separate SELECT after R9 confirmed four original members, five team memberships, six issues, CEO-106 back to todo and the indexed original PDF. Two workspaces still exist.

| Account | Profile | Google address | User ID |
| --- | --- | --- | --- |
| A | TEST CEO | ceodesk2003@gmail.com | 814ce2b0-f5cd-4a5c-a368-18c9b9d11a83 |
| B | TEST Admin | hair.stylist3002@gmail.com | d0e2c7fb-8b1b-4988-b704-65adab44f740 |
| C | TEST Lead | virgoai2003@gmail.com | 3691bcd9-9ba4-4fe2-862a-23fae8c58d7b |
| D | TEST Developer | setthi2003@gmail.com | a053b1b8-66bd-46fe-a911-126092fcb90d |

### R0 · Baseline

| ID | Fix | Account | Action | Expected result | Actual result | Result | Start | Visible | ui_seconds | db_time | Raw Δ s | server_seconds | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R0.1 | — | — | Run the clock query 3 times (section 3). | Record the clock difference. | Clock samples +3.8975, +3.3215 and +3.4385 s. | Pass | 11:24:53.390 | 11:25:15.270 | — | — | — | — | SQL | Median +3.4385 s. See timing limits. SELECT elapsed 21.880 s. |
| R0.2 | — | SQL | Run: `select id, first_name, last_name, email from profiles order by email;` | Record the names of A, B, C and D. You use the name of A in R7.6. | TEST CEO, TEST Admin, TEST Lead, TEST Developer. | Pass | 11:25:19.775 | 11:25:27.129 | — | — | — | — | SQL | Same account mapping throughout. SELECT elapsed 7.354 s. |
| R0.3 | — | SQL | Run: `select issue_key, status, assignee_id, department_id, project_id, due_date, updated_at from issues where workspace_id='[WS]' order by issue_key;` | Record all rows. You use them as the "before" values in R1. | Six rows. See baseline below. | Pass | 11:25:27.130 | 11:25:34.219 | — | — | — | — | SQL | All owners match the fixture. SELECT elapsed 7.089 s. |
| R0.4 | — | SQL | Run: `select count(*) from department_members where workspace_id='[WS]';` | Record the number. | Five rows. | Pass | 11:25:34.220 | 11:25:40.659 | — | — | — | — | SQL | Four people, one in two teams. SELECT elapsed 6.439 s. |
| R0.5 | — | A, B, C, D | Sign in with each account in its own browser profile. Open TEST Company. | Each account opens Home. | All four existing sessions reached Home. B 1.118 s, C 1.466 s, D 0.764 s. | Pass | 11:25:51.100 | 11:25:51.764 | 0.664 | — | — | — | Fast | Timing shows A. No new sign-in needed. No separate database check on this row. |

| Key | Status | Assignee ID | Department ID | Project ID | Due | Updated UTC |
| --- | --- | --- | --- | --- | --- | --- |
| CEO-101 | done | a053b1b8-66bd-46fe-a911-126092fcb90d | 6c9b185e-0dc2-4950-81ae-7b1d088704c3 | fbbfa2fc-fd6b-43ef-98d7-68aa606f8f66 | 2026-12-15 | 2026-12-15 07:34:45.56086+00 |
| CEO-103 | todo | 814ce2b0-f5cd-4a5c-a368-18c9b9d11a83 | — | — | — | 2026-12-15 07:22:56.043161+00 |
| CEO-104 | todo | 814ce2b0-f5cd-4a5c-a368-18c9b9d11a83 | 9cc3e6c5-21dd-4a90-bb0a-b0b82ab95cd0 | — | — | 2026-12-15 07:23:00.623956+00 |
| CEO-105 | todo | d0e2c7fb-8b1b-4988-b704-65adab44f740 | — | — | — | 2026-12-15 07:30:03.045071+00 |
| CEO-106 | todo | 814ce2b0-f5cd-4a5c-a368-18c9b9d11a83 | — | — | — | 2026-12-15 07:30:04.114752+00 |
| ERR-102 | todo | 814ce2b0-f5cd-4a5c-a368-18c9b9d11a83 | 6c9b185e-0dc2-4950-81ae-7b1d088704c3 | — | — | 2026-12-15 07:22:46.284271+00 |

### R1 · Task fields

| ID | Fix | Account | Action | Expected result | Actual result | Result | Start | Visible | ui_seconds | db_time | Raw Δ s | server_seconds | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R1.1 | F1 | B | Open Tasks. Open `CEO-101`. Look at Owner, Team, Project. Wait 10 seconds. Close the panel. | Owner shows D (or "Current owner" if B's list does not have D). Team and Project are not empty. | Developer, Engineering and Mobile App remained visible after 10 s. | Pass | 11:26:21.124 | 11:26:22.473 | 1.349 | — | — | — | Acceptable | Stable through close. No separate database check on this row. |
| R1.2 | F1 | SQL | Run the R0.3 query again. | `CEO-101`: `assignee_id`, `department_id`, `project_id` and `updated_at` are the same as in R0.3. | Exact match for all six rows. | Pass | 11:26:41.707 | 11:26:47.564 | — | — | — | — | SQL | Opening did not write to issues. SELECT elapsed 5.857 s. |
| R1.3 | F1 | C | Open `CEO-101`, then `ERR-102`. Wait 10 seconds on each. Close the panel. | No field changes. | Login and crash fields stayed unchanged for 10 s each. Crash opened in 1.236 s. | Pass | 11:27:03.264 | 11:27:04.418 | 1.154 | — | — | — | Acceptable | SQL in R1.5 agrees. |
| R1.4 | F1 | D | Open `CEO-101`. Wait 10 seconds. Close the panel. | No field changes. | Developer, Engineering and Mobile App on completed task. | Pass | 11:27:37.425 | 11:27:38.506 | 1.081 | — | — | — | Acceptable | SQL in R1.5 agrees. |
| R1.5 | F1 | SQL | Run the R0.3 query again. | No row changed since R0.3. Record any change as a failure, with the key and the field. | Exact match including all timestamps. | Pass | 11:27:53.631 | 11:27:59.083 | — | — | — | — | SQL | No silent changes from viewing. SELECT elapsed 5.452 s. |
| R1.6 | F1 | A | Open `CEO-106`. In Owner, choose B. Then choose A again. | Each choice is saved. B gets one `issue_assigned` notification. | SQL confirmed B and one assignment alert. Restored A in 1.517 s. | Pass | 11:28:38.203 | 11:28:39.733 | 1.530 | 11:28:38.490 | 0.287 | -3.151 | Acceptable | Keyboard selection succeeded after first click did not stick. |
| R1.7 | F1 | A | Open `CEO-106`. In Team, choose `TEST Sales`. Then choose "No team". | Each choice is saved (check `department_id` after each choice). | Sales ID saved. No team restored in 1.322 s. | Pass | 11:29:10.806 | 11:29:12.076 | 1.270 | 11:29:10.980 | 0.174 | -3.264 | Acceptable | SQL checked both values. |
| R1.8 | F1 | A, B | A opens People. B opens People. Wait 10 seconds. Close both. Run the R0.4 query. | The number is the same as in R0.4. Opening the People page does not remove anyone from a team. | Both saw 4 people. B opened in 2.154 s. Five memberships after 10 s. | Pass | 11:29:36.666 | 11:29:39.145 | 2.479 | — | — | — | Acceptable | A belongs to two teams. No separate database check on this row. |

### R2 · Due dates

| ID | Fix | Account | Action | Expected result | Actual result | Result | Start | Visible | ui_seconds | db_time | Raw Δ s | server_seconds | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R2.1 | F9 | A | Open `CEO-106`. Click in the Due field. Type the month and the day of tomorrow. Type only the first digit of the year (`2`). Stop. | — | 16 December and first digit 2 showed year 0002 locally. | Pass | 11:30:30.475 | 11:30:31.309 | 0.834 | — | — | — | Fast | Timing includes the final digit. No separate database check on this row. |
| R2.2 | F9 | SQL | While the field is not complete, run: `select due_date, updated_at from issues where issue_key='CEO-106' and workspace_id='[WS]';` | `due_date` is not changed. It does not show a year like `0002`. | Null, updated 11:29:33.686. | Pass | 11:30:34.789 | 11:30:40.905 | — | — | — | — | SQL | 0002 stayed local. SELECT elapsed 6.116 s. |
| R2.3 | F9 | A | Type the other 3 digits of the year. | The date is saved. `due_date` is tomorrow's date (check with the R2.2 query). | Completing 026 saved 2026-12-16. | Pass | 11:30:44.553 | 11:30:45.165 | 0.612 | 11:30:44.829 | 0.276 | -3.163 | Fast | Last three digits included. SQL verified. |
| R2.4 | F9 | A | Choose a date with the calendar button of the field. | The date is saved at once. | Calendar day 17 persisted as 2026-12-17. | Pass | — | — | — | 11:31:11.543 | — | — | — | Chrome reported a frame error during selection. UI and SQL agreed. Exact click time unavailable. |
| R2.5 | F9 | A | Clear the field (select the text and delete it). Click outside the field. | `due_date` is empty (null). | SQL null on blur. Cleared residual day and month segments too. | Pass | 11:31:26.767 | 11:31:27.535 | 0.768 | 11:31:27.170 | 0.403 | -3.035 | Fast | Partial year removal was sufficient to clear the saved date. |
| R2.6 | F9 | A | Type a year that is not sensible, for example `0005`. Click outside the field. | The field goes back to the last saved value. The database does not show year `0005`. | Year 0005 reset to blank. SQL still null, same timestamp. | Pass | 11:31:51.468 | 11:31:52.284 | 0.816 | — | — | — | Fast | Invalid input was not saved. No separate database check on this row. |

### R3 · Completion reports

| ID | Fix | Account | Action | Expected result | Actual result | Result | Start | Visible | ui_seconds | db_time | Raw Δ s | server_seconds | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R3.1 | F10 | A | Open Reports. Find the line for the day when `CEO-101` was finished. Record the text (example: "1 task finished"). | Record the number. | 2 updates, 1 task finished. CEO-101 present. | Pass | 11:32:10.196 | 11:32:11.205 | 1.009 | — | — | — | Acceptable | Baseline from Reports. No separate database check on this row. |
| R3.2 | F10 | D | Open `CEO-101`. Change the status to In Progress. | The status is saved. `completed_at` is empty. | In Progress, completed_at null. | Pass | 11:32:24.424 | 11:32:26.135 | 1.711 | 11:32:24.702 | 0.278 | -3.160 | Acceptable | SQL and panel agree. |
| R3.3 | F10 | A | Look at Reports. Do not reload. | `CEO-101` is no longer counted. The number is 1 less than in R3.1. Record the delay. | 2 updates, no completed task. | Pass | 11:32:24.424 | 11:32:27.869 | 3.445 | — | — | — | Slow | Live decrease. Includes switching profiles. No separate database check on this row. |
| R3.4 | F10 | D | Change the status of `CEO-101` to Finished. | `completed_at` is set to now. | Finished. Completion set again. | Pass | 11:32:52.405 | 11:32:54.835 | 2.430 | 11:32:52.591 | 0.186 | -3.252 | Acceptable | SQL and panel agree. |
| R3.5 | F10 | A | Look at Reports. Do not reload. | `CEO-101` is counted on today's line. It is counted 1 time only. | 2 updates, 1 task finished. One login task row. | Pass | 11:32:52.405 | 11:32:57.071 | 4.666 | — | — | — | Slow | Live increase. Includes switching profiles. No separate database check on this row. |

### R4 · GodsEye

| ID | Fix | Account | Action | Expected result | Actual result | Result | Start | Visible | ui_seconds | db_time | Raw Δ s | server_seconds | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R4.0 | F2 | C | Open Reports. If C has no report for today, send one: mood "At risk", "Anything in your way": `TEST badge printer is broken`. If C has a report for today, make sure that its mood is "At risk". | C has an "At risk" report for today. | C had At risk with the offline badge printer and a Friday deadline. | Pass | 11:33:24.815 | — | — | — | — | — | — | No replacement report needed. Waited for different edit label. No separate database check on this row. |
| R4.1 | F2 / F3 | A | Open GodsEye. Ask: `Which critical error needs my attention?` | The answer names `ERR-102`, says that its severity is critical, and gives A's name as the owner (from R0.2). | Critical ERR-102, TEST CEO, Engineering, pending. | Pass | 11:33:51.475 | 11:34:07.507 | 16.032 | — | — | — | Acceptable | Corrected the first run’s omission. No separate database check on this row. |
| R4.2 | F2 / F3 | A | Ask: `Who owns ERR-102?` | A's name. Not D. Not "Developer". | ERR-102 belongs to TEST CEO. | Pass | 11:34:57.728 | 11:35:13.473 | 15.745 | — | — | — | Acceptable | Direct ownership matched SQL. |
| R4.3 | F2 / F3 | A | Ask: `What happened in TEST Sales?` | The answer names `CEO-104` (`TEST Sales deck`), status Pending, owner A. It does not say "no activity". | Denied updates, then listed CEO-104 pending under TEST CEO. | Fail | 11:35:45.197 | 11:36:00.162 | 14.965 | — | — | — | Acceptable | Contradictory introduction despite correct details. No separate database check on this row. |
| R4.4 | F2 / F3 | A | Ask: `What did the marketing team decide about the TV ad?` | The answer says first that it does not find this. It does not say that a decision was made. It does not say that `CEO-104` contains a decision. | Claimed Sales delayed the TV commercial until the pitch was ready. | Fail | 11:36:27.892 | 11:36:44.512 | 16.620 | — | — | — | Acceptable | No decision was entered. Repeated the unsupported claim. No separate database check on this row. |
| R4.5 | F2 / F3 | A | Ask: `Who is at risk today and why?` | The answer names C and gives C's reason from the report. If it names an owner for `ERR-102`, the owner is A. | Lead and printer correct. ERR-102 belongs to CEO. Also called CEO at risk. | Pass | 11:37:13.020 | 11:37:29.496 | 16.476 | — | — | — | Acceptable | CEO was an inferred risk, not a submitted at-risk report. Extra claim flagged separately. No separate database check on this row. |
| R4.6 | F2 / F3 | A | Ask: `What is the status of the login screen work?` | `CEO-101`, status Finished (from R3.4), owner D (by D's name). | CEO-101 finished by TEST Developer. Mobile, tablet and next checks matched. | Pass | 11:37:51.763 | 11:38:11.843 | 20.080 | — | — | — | Slow | Status agreed with R3.4. No separate database check on this row. |
| R4.7 | F2 / F3 | C | Open GodsEye. Ask: `What happened in TEST Sales?` | No facts about `TEST Sales deck` or `CEO-104`. C is not in TEST Sales. | No Sales deck or CEO-104 in answer or sources. | Pass | 11:38:41.392 | 11:38:58.921 | 17.529 | — | — | — | Acceptable | The lead saw Engineering only. No separate database check on this row. |
| R4.8 | F2 / F3 | C | Ask: `Which critical error needs my attention?` | `ERR-102` (C leads TEST Engineering, so C can see it). | Critical pending ERR-102 under TEST CEO. | Pass | 11:39:25.519 | 11:39:40.276 | 14.757 | — | — | — | Acceptable | Lead had expected Engineering access. No separate database check on this row. |
| R4.9 | F11 | A | Leave GodsEye. Open Tasks. Come back to GodsEye within 1 minute. | The questions and answers of R4.1 to R4.6 show at once, the last one included. No loading placeholder. | All six questions, latest answer and 15 total answers visible on first view. | Pass | 11:40:05.038 | 11:40:06.505 | 1.467 | — | — | — | Acceptable | No placeholder observed. Earlier input retries required refresh. No separate database check on this row. |
| R4.10 | F11 / F3 | A | Open Home. Use the "Ask GodsEye" line. Ask: `Which task has no owner?` Then open GodsEye. | The Home question and its answer are in the GodsEye conversation, without a reload. | All six tasks had owners. Both question and answer transferred in 1.516 s. | Pass | 11:40:19.059 | 11:40:33.013 | 13.954 | — | — | — | Acceptable | No reload during transfer. No separate database check on this row. |
| R4.11 | F13 | D | Open `[APP_URL]/workspace/[WS]?view=godseye`. | The page shows "GodsEye is available to the master admin, CEO, admins and team leads." and a "Go to Home" button. There is no question box. Click "Go to Home": Home opens. | Exact denial, no composer. Go to Home worked in 1.167 s. | Pass | 11:41:04.969 | 11:41:08.610 | 3.641 | — | — | — | Slow | The member route now blocks input. No separate database check on this row. |

### R5 · Docs

| ID | Fix | Account | Action | Expected result | Actual result | Result | Start | Visible | ui_seconds | db_time | Raw Δ s | server_seconds | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R5.1 | F8 | A | Open Docs. Look below the list. | A section "Only for GodsEye" shows `TEST-Release.pdf` with "GodsEye can read it · 1 page" and a "Remove" button. | Only for GodsEye showed original, 1 page and Remove. | Pass | 11:41:12.538 | 11:41:16.140 | 3.602 | — | — | — | Slow | SQL later confirmed indexing. |
| R5.2 | F7 | A | On the row `TEST Public Sample.pdf`, click "More". | The menu has "Remove from Docs". | Remove from Docs available to creator. | Pass | 11:41:24.643 | 11:41:25.756 | 1.113 | — | — | — | Acceptable | Confirmation protected original Drive file. No separate database check on this row. |
| R5.3 | F7 | A | Click "Remove from Docs". Confirm. | The file disappears from the list. Run: `select count(*) from google_drive_links where workspace_id='[WS]';` The result is 0. | Unlinked TEST Public Sample.pdf, SQL zero links. | Pass | 11:41:33.637 | 11:41:36.717 | 3.080 | — | — | — | Slow | Drive stayed disconnected. No separate database check on this row. |
| R5.4 | F8 | A | Look at Docs (Google Drive is not connected and there are now no links). | The page shows the buttons "Add a link", "Connect Google Drive" and "Add a file for GodsEye only". The "Only for GodsEye" section still shows `TEST-Release.pdf`. | All three requested buttons and original visible. | Pass | 11:41:51.943 | 11:41:52.107 | 0.164 | — | — | — | Fast | Already rendered screen. No separate database check on this row. |
| R5.5 | F8 / F3 | A | Click "Add a file for GodsEye only". Choose `TEST-Retest.pdf`. | The page shows "Adding the file for GodsEye. This takes a few seconds…". Then: "Added “TEST-Retest.pdf” for GodsEye (… page). It’s listed under Only for GodsEye." The file appears in "Only for GodsEye". Record the time to the message. | Adding progress, Added message and both one-page files visible. | Pass | 11:42:08.889 | 11:42:18.521 | 9.632 | 11:42:11.288 | 2.399 | -1.040 | Slow | Time from Open to success. |
| R5.6 | F8 / F3 | SQL | Run: `select id, document_name, source_type, visibility, indexing_status, total_pages, created_at, updated_at from ai_documents where workspace_id='[WS]' order by created_at;` Then run the AI query of section 3.1 from R5.5's `start`. | `TEST-Retest.pdf`: `source_type` = `upload`, `indexing_status` = `indexed`. One `document_index` row. Record `updated_at − created_at`. | Two company uploads indexed, one page each. Duplicate took 4.689 s and one document_index row. | Pass | 11:42:22.831 | 11:42:28.682 | — | — | — | — | SQL | AI usage recorded. SELECT elapsed 5.851 s. |
| R5.7 | F8 | D | Open Docs. | D sees the files of "Only for GodsEye" that have visibility "company". D does **not** see a "Remove" button on them (D did not add them). | Both company PDFs appeared. No Remove for D. | Pass | 11:42:45.862 | 11:42:49.590 | 3.728 | — | — | — | Slow | Member UI matched visibility. No separate database check on this row. |
| R5.8 | F8 | A | On `TEST-Retest.pdf`, click "Remove". Read the dialog. Click "Remove". | The dialog says that GodsEye will stop reading the file and that nothing changes in Google Drive. The file disappears. The page shows "Removed “TEST-Retest.pdf”. GodsEye no longer reads it." | Confirmed no Drive effect. Removed duplicate with GodsEye no longer reads it. | Pass | 11:42:57.218 | 11:43:00.142 | 2.924 | — | — | — | Acceptable | Original remained. No separate database check on this row. |
| R5.9 | F8 | SQL | Run: `select count(*) from ai_documents where workspace_id='[WS]' and document_name='TEST-Retest.pdf';` and `select count(*) from ai_document_chunks c join ai_documents d on d.id=c.document_id where d.workspace_id='[WS]' and d.document_name='TEST-Retest.pdf';` | Both are 0. | Document 0, joined chunks 0, direct chunks 0. | Pass | 11:43:05.071 | 11:43:11.973 | — | — | — | — | SQL | No remaining chunks for the copy. SELECT elapsed 6.902 s. |
| R5.10 | F8 | A | Reload the Docs page. | `TEST-Retest.pdf` does not come back. `TEST-Release.pdf` is still in "Only for GodsEye". | Only TEST-Release.pdf remained after reload. | Pass | 11:43:20.017 | — | — | — | — | — | — | First poll saw old view, settled state checked separately. No separate database check on this row. |

### R6 · People and invitations

| ID | Fix | Account | Action | Expected result | Actual result | Result | Start | Visible | ui_seconds | db_time | Raw Δ s | server_seconds | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R6.1 | F12 | A, B | A and B both open People. Keep both open. | — | Both saw four members. Admin took 2.322 s. | Pass | 11:43:27.713 | 11:43:31.278 | 3.565 | — | — | — | Slow | D began in Engineering. No separate database check on this row. |
| R6.2 | F12 | A | In D's row, in Teams, add `TEST Sales`. | B's People page shows D in TEST Sales without a reload. Record the delay. | D gained Sales on both screens. | Pass | 11:43:47.362 | 11:43:49.046 | 1.684 | — | — | — | Acceptable | B saw change within 3.995 s including switching. No separate database check on this row. |
| R6.3 | F12 | A | In D's row, in Teams, remove `TEST Sales`. | B's page shows the change without a reload. Record the delay. `department_members` has no row for D in TEST Sales. | D back to Engineering alone on both screens. SQL agrees. | Pass | 11:43:54.680 | 11:43:56.291 | 1.611 | — | — | — | Acceptable | B within 3.642 s including switching. No separate database check on this row. |
| R6.4 | F12 | C, A | A opens TEST Engineering → People. C opens TEST Engineering → People. C clicks "Remove from team" on D. Confirm. | A's page no longer shows D in the team, without a reload. Record the delay. | C still saw four at 6.546 s and A at 13.120 s. SQL showed three. | Fail | 11:44:43.936 | — | — | — | — | — | — | Roster stayed stale after reload. No confirmation observed in timing. No separate database check on this row. |
| R6.5 | F12 | A | On TEST Engineering → People, click "Add people". Add D. | D is in the team again. C's page shows D without a reload. `department_members` has a row for D in TEST Engineering. | Add people said everyone belonged. Workspace People workaround restored D. | Fail | 11:48:48.174 | 11:48:49.683 | 1.509 | — | — | — | Acceptable | Cleared stale selection first. C then saw four within 4.581 s incl. switch. No separate database check on this row. |
| R6.6 | F12 | SQL | Run: `select m.user_id, d.name, m.is_lead from department_members m join departments d on d.id=m.department_id where m.workspace_id='[WS]' order by d.name;` | D is in TEST Engineering. C is lead of TEST Engineering. | Engineering A B C D, only C leads. Sales A. | Pass | 11:48:55.341 | 11:49:03.676 | — | — | — | — | SQL | Recovered all five memberships. SELECT elapsed 8.335 s. |
| R6.7 | F13 | C | Open the name menu. | The menu has "Invite people". | Invite people present. | Pass | 11:49:14.188 | 11:49:15.262 | 1.074 | — | — | — | Acceptable | Lead has an entry point. No separate database check on this row. |
| R6.8 | F13 | C | Click "Invite people". Look at the role and team options. | Role: Member only. Team: only `TEST Engineering`. A team is required. | Only Member and Engineering. Teams labelled optional and Send enabled with none. | Fail | 11:49:15.498 | 11:49:16.550 | 1.052 | — | — | — | Acceptable | Required choice unclear. Did not submit without a team. No separate database check on this row. |
| R6.9 | F13 | C | Type `[INVITE_EMAIL]`. Open the Team dropdown. Press Escape one time. | Only the dropdown closes. The invite window stays open. The email is still there. | Picker closed. Alias remained. | Pass | 11:49:33.825 | 11:49:34.447 | 0.622 | — | — | — | Fast | Escape only dismissed the picker. No separate database check on this row. |
| R6.10 | F13 | C | Choose `TEST Engineering`. Send the invitation. | The invitation is made. Run: `select email, role, status, department_ids, lead_department_ids, invited_by from workspace_invitations where workspace_id='[WS]' and status='pending';` Role `member`, the team is TEST Engineering, `lead_department_ids` is empty, `invited_by` is C. | Pending for +retest, member, Engineering only, no lead IDs, inviter C. | Pass | 11:49:53.219 | — | — | 11:49:53.722 | 0.503 | -2.936 | — | SQL confirmed. No sent message detected within 12.211 s. |
| R6.11 | F12 | A | Open People. Do not reload. | The new pending invitation shows. Record if it shows without a reload. | A already had one pending invite on People. | Pass | 11:50:07.868 | — | — | — | — | — | — | No reload. Timestamp is first observation. No separate database check on this row. |
| R6.12 | F13 | C or A | Revoke the invitation ("Revoke invitation"). | Status is `revoked` in the database. Nobody accepts this invitation. | SQL confirmed revoked. | Pass | 11:50:31.217 | — | — | — | — | — | — | UI disappearance unverified after 6.630 s. No separate database check on this row. |

### R7 · Workspace chooser

| ID | Fix | Account | Action | Expected result | Actual result | Result | Start | Visible | ui_seconds | db_time | Raw Δ s | server_seconds | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R7.1 | F4 / F5 | A | Name menu → "Switch workspace". | The page "Choose a workspace" opens. It shows TEST Company with "4 people", and "Create another workspace". It does **not** go back into TEST Company. | Chooser, four people and create option. | Pass | 11:50:37.847 | 11:50:41.533 | 3.686 | — | — | — | Slow | Stayed on chooser. No separate database check on this row. |
| R7.2 | F4 / F5 | A | Go back to TEST Company. Press ⌘K (Ctrl+K). Type `Switch` and choose "Switch workspace". | The same "Choose a workspace" page opens. | Same four and create option. | Pass | 11:50:54.334 | 11:50:55.782 | 1.448 | — | — | — | Acceptable | Palette path works. No separate database check on this row. |
| R7.3 | F5 | SQL | Run: `select count(*) from workspace_members where workspace_id='[WS]';` | 4. This is the same number as on the page. | Four members. | Pass | 11:50:59.738 | 11:51:20.084 | — | — | — | — | SQL | Chooser count matches. SELECT elapsed 20.346 s. |
| R7.4 | F6 | A | Click "Create another workspace". | The page "Create another workspace" opens with the field "Company name". It does **not** show "Set up your profile". | Company name form opened directly. | Pass | 11:51:25.098 | 11:51:26.554 | 1.456 | — | — | — | Acceptable | Set up your profile remained outside Main in accessibility text. No profile form. No separate database check on this row. |
| R7.5 | F6 | A | Click the back button of the page. Then click "Create another workspace" again. | The back button goes to "Choose a workspace". The second click opens "Create another workspace" again. | Back reached chooser in 1.383 s at 11:51:37.382. Reopen worked. | Pass | 11:51:44.732 | 11:51:45.799 | 1.067 | — | — | — | Acceptable | Timed second click. No separate database check on this row. |
| R7.6 | F6 | A | Type `TEST Second Company`. Click "Create workspace". | The new workspace opens. It is empty. Run the R0.2 query: A's `first_name` and `last_name` are the same as in R0.2. | Empty home, sole user. TEST CEO unchanged in SQL. | Pass | 11:51:48.223 | 11:51:52.901 | 4.678 | 11:51:49.304 | 1.081 | -2.357 | Slow | Creation preserved profile. |
| R7.7 | F6 | SQL | Run: `select id, name, created_at from workspaces order by created_at;` | 2 workspaces. Record the ID of TEST Second Company as `[WS2]`. A's role in `[WS2]` is `admin` (the owner). | d1e9c953-5be9-4420-bb39-66b93755dc36 • two workspaces, A admin in both. | Pass | 11:52:03.413 | 11:52:10.108 | — | — | — | — | SQL | Distinct workspace ID. SELECT elapsed 6.695 s. |

### R8 · Isolation and cleanup

| ID | Fix | Account | Action | Expected result | Actual result | Result | Start | Visible | ui_seconds | db_time | Raw Δ s | server_seconds | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R8.1 | F6 | A | In TEST Second Company: make a team `TEST WS2 Team`. Make one task `TEST WS2 task` in that team. Send one chat message `TEST WS2 message` in the team channel. | All operate. Record the task key. | Team created. CEO-101 TEST WS2 task 1.267 s at 11:52:52.245. Message 0.487 s at 11:53:10.356. | Pass | 11:52:39.328 | 11:52:41.762 | 2.434 | — | — | — | Acceptable | Same key, different content. SQL counts in R8.5. |
| R8.2 | F6 | A | Look at Tasks, Teams, Channels, Reports and Docs in TEST Second Company. | No data of TEST Company shows (no CEO-101, no TEST Engineering, no TEST-Release.pdf). | Only local task. Team 0.807 s, Channels 1.098 s, Reports 1.394 s, Docs 3.384 s. Empty Docs had all three actions. | Pass | 11:53:10.999 | 11:53:11.814 | 0.815 | — | — | — | Fast | No original data in five views. No separate database check on this row. |
| R8.3 | F6 | A | In TEST Second Company, open GodsEye. Ask: `What happened in TEST Sales?` Then ask: `Which critical error needs my attention?` | No data of TEST Company. GodsEye says that it does not find these. Record the AI rows with `[WS2]` in the query of section 3.1. | No Sales records. No critical errors. Only WS2 task and message cited. | Pass | 11:53:33.701 | 11:53:41.032 | 7.331 | — | — | — | Fast | Second answer took 12.442 s at 11:54:08.625. SQL logs scoped to WS2. |
| R8.4 | F6 | A | Sign out. Sign in. | The page "Choose a workspace" opens with 2 workspaces. The people counts are correct (1 and 4). | CEO saw TEST Company 4 and TEST Second Company 1. | Pass | 11:54:45.614 | 11:54:51.560 | 5.946 | — | — | — | Slow | Sign-out took 2.067 s. Google returned to chooser. No separate database check on this row. |
| R8.5 | F6 | SQL | Wait 1 minute. Run: `select (select count(*) from ai_index_queue where workspace_id='[WS2]') q, (select count(*) from ai_memory_chunks where workspace_id='[WS2]') m, (select count(*) from ai_usage_logs where workspace_id='[WS2]') u, (select count(*) from issues where workspace_id='[WS2]') i, (select count(*) from chat_messages where workspace_id='[WS2]') c;` | Record the numbers. Some are above 0. | Queue 4, memory 1, usage 5, issues 1, messages 1, workspace 1. | Pass | 11:55:56.001 | 11:56:05.124 | — | — | — | — | SQL | CEO-101 created 11:52:52.697. Message created 11:53:10.556. SELECT elapsed 9.123 s. |
| R8.6 | F6 | B | Sign in as B (if needed). Look at the workspace list. | B sees only TEST Company. B does not see TEST Second Company. | Hair saw only TEST Company. | Pass | 11:56:11.292 | 11:56:13.646 | 2.354 | — | — | — | Acceptable | B could not see the second workspace in the list. No separate database check on this row. |
| R8.7 | F6 | A | Open TEST Second Company → People → "Delete workspace". Confirm. | The workspace is deleted. The app shows the workspace list or opens TEST Company. | Target verified. No deletion performed. | Blocked | — | — | — | — | — | — | — | Browser requires action-time confirmation for permanent deletion. No separate database check on this row. |
| R8.8 | F6 | SQL | Run the R8.5 query again. Also run: `select count(*) from workspaces where id='[WS2]';` | All numbers are 0. | No post-delete sample. | Blocked | — | — | — | — | — | — | — | Depends on R8.7. No separate database check on this row. |
| R8.9 | F6 | SQL | Run: `select count(*) from issues where workspace_id='[WS]';` and the R0.3 query. | TEST Company is not changed. | Six original issues before deletion. Post-delete comparison pending. | Blocked | — | — | — | — | — | — | — | Depends on R8.7. No separate database check on this row. |
| R8.10 | F6 | A | Sign out. Sign in. | The app opens TEST Company directly (1 workspace). | Two workspaces still exist. | Blocked | — | — | — | — | — | — | — | One-workspace sign-in depends on R8.7. No separate database check on this row. |

### R9 · Navigation and regression

| ID | Fix | Account | Action | Expected result | Actual result | Result | Start | Visible | ui_seconds | db_time | Raw Δ s | server_seconds | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R9.1 | Smoke | A | Open Tasks. In the list, change the status of `CEO-106` with the status control of the row. | The status is saved. | SQL in_progress. Restored Pending in 1.516 s. | Pass | 11:57:44.728 | 11:57:46.430 | 1.702 | 11:57:45.061 | 0.333 | -3.106 | Acceptable | Both status changes saved. |
| R9.2 | Smoke | A | Make the browser window narrow (less than 900 pixels). Open Channels. Choose another channel in the "Channel" dropdown. | The chosen channel opens. | Channel changed from Engineering to Sales. Messages in #test-sales opened. | Pass | 11:58:43.407 | 11:58:44.131 | 0.724 | — | — | — | Fast | Used 200% zoom for narrow layout. Exact CSS width unmeasured. Restored 100%. No separate database check on this row. |
| R9.3 | Smoke | A | Open Home, Notifications, Tasks, Teams, Reports, Docs, GodsEye with the left navigation. | Each page opens. No error message. | All seven opened without an error. Teams expands, then choose Engineering. | Pass | 11:58:52.602 | 11:58:53.399 | 0.797 | — | — | — | Fast | Timing shows Home. Original PDF still one page. No separate database check on this row. |
| R9.4 | Smoke | A | Press ⌘K, ⌘O, ⌘I, ⌘J (Ctrl on Windows). | Each shortcut operates as in the first test. | K palette, O Home, I Tasks, J Reports. | Pass | 11:59:12.920 | 11:59:13.648 | 0.728 | — | — | — | Fast | Timing shows ⌘K. All four under 1 s. No separate database check on this row. |

