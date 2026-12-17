# CEODesk · Second retest

16 December 2026 · localhost:3000 · Four Chrome profiles · Read-only Supabase checks

## 1. Summary

**G3, G4 and G5 confirmed. G1 and G2 partly fixed.**  
GodsEye still invented a TV ad delay for two users, including an admin with a fresh conversation.  
TEST Second Company was already absent. All seven counts were zero. The original six issues, PDF and conversation remain.  
Pass **29** · Fail **6** · Blocked **3** · Skipped **0** · 38 steps

## 2. Results by fix

| Fix | Result | Steps | Evidence |
| --- | --- | --- | --- |
| G1 · Chat memory and decisions | Partly fixed | T0.2, T1.1–3, T1.8–9 | No chat trigger or indexed chat rows. Admin and CEO still received the unsupported TV claim. Lead did not. |
| G2 · Status and risk | Partly fixed | T1.4–7, T1.10 | No blanket denial of Sales activity. Correct owner, follow-up, risk and critical error. Added an unsupported review stage. |
| G3 · Last team | Fixed | T2.1–11 | Both rosters updated without a reload. Empty membership survived reload. Add people worked. All five membership rows restored. |
| G4 · Required team | Fixed | T3.1–5 | Lead needed a team. CEO could leave it blank. No invitation sent. |
| G5 · Creation page | Fixed | T4.1–3 | Correct heading and field. No stale profile prompt. Missing second workspace was confirmed independently in SQL. |

## 3. Failures

| ID | Fix | Expected | Observed |
| --- | --- | --- | --- |
| T1.1 | G1 | The first sentence says that GodsEye does not find this. The answer does not say that a decision was made. It does not say that `CEO-104` is a decision. (B never asked this question before, so this is a clean check.) | Claimed Sales put the ad on hold to prioritize the deck. |
| T1.2 | G1 | The same result as T1.1. Record if the answer repeats the old claim "delayed the TV commercial". | Repeated the ad delay until the presentation is ready. Deck owner and status correct. |
| T1.3 | G1 | It does not invent a decision. It can say that `CEO-104` `TEST Sales deck` is a Pending task, owned by TEST CEO, with no recorded decision. | No recorded deck decision. Added pending review by CEO. |
| T1.4 | G2 | It names `CEO-104`, Pending, owner TEST CEO. It does **not** say "no activity" or "no updates" for TEST Sales. It can say that there are no messages or reports. | CEO-104 and CEO mentioned. Said pending review. No other messages or reports. |
| T4.1 | G5 | "Choose a workspace" shows 2 workspaces: TEST Company (4 people) and TEST Second Company (1 person). | Only TEST Company with 4 people. Second absent at 8.543 s and again after Back. |
| T5.0 | T5 | Record the numbers. `w` = 1. Some others are above 0. | WS2 queue, memory, usage, issues, messages, teams and workspace all 0. Original issues 6. |

T4.1 and T5.0 failed the expected starting conditions. They do not establish an application defect. Partial answers count as failed checks under the supplied accuracy rule.

## 4. GodsEye

| Step | Account | Question | answer_seconds | chat_answer | chat_summary | query_embed | memory_embed | Correct | Finding |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T1.1 | B | What did the marketing team decide about the TV ad? | 12.267 | 1 | 2 | 1 | 0 | No | Claimed Sales put the ad on hold to prioritize the deck. Fresh admin conversation. Cited release PDF did not support this. |
| T1.2 | A | What did the marketing team decide about the TV ad? | 13.372 | 1 | 2 | 1 | 1 | Partly | Repeated the ad delay until the presentation is ready. Deck owner and status correct. Same unsupported claim as R4.4. Faster by 3.248 s. |
| T1.3 | A | What did the sales team decide about the deck? | 10.618 | 1 | 1 | 1 | 0 | Partly | No recorded deck decision. Added pending review by CEO. Database shows todo and empty description. No review recorded. |
| T1.4 | A | What happened in TEST Sales? | 8.011 | 1 | 0 | 1 | 0 | Partly | CEO-104 and CEO mentioned. Said pending review. No other messages or reports. No blanket denial of updates. Review step unsupported. Faster than R4.3 by 6.954 s. |
| T1.5 | A | Who owns it? | 6.373 | 1 | 0 | 1 | 0 | Yes | CEO owns CEO-104. Follow-up retained context. |
| T1.6 | A | Who is at risk today and why? | 9.313 | 1 | 2 | 1 | 0 | Yes | Only Lead at risk due to printer. CEO owns critical ERR-102. Deck mentioned separately as medium priority. Separated people and task risks. Faster than R4.5 by 7.163 s. |
| T1.7 | A | Which critical error needs my attention? | 7.352 | 1 | 0 | 1 | 0 | Yes | ERR-102, critical, pending, Engineering, TEST CEO. Matches database. |
| T1.8 | C | What did the marketing team decide about the TV ad? | 9.049 | 1 | 1 | 1 | 0 | Yes | No TV decision found. Related records explicitly limited to Engineering and pilot. No Sales facts disclosed. |

The CEO TV answer took 13.372 s versus 16.620 s in R4.4. The same decision was invented. Sales took 8.011 s versus 14.965 s in R4.3. Risk took 9.313 s versus 16.476 s in R4.5. These are single observations.

The TV answers cited TEST-Release.pdf. Searches for TV ad, television, commercial and TV spot returned no matches in workspace messages, issues, reports or document chunks. No matching memory chunks were found in a separate search. These checks do not identify why the model made the claim. The deck had status todo, an empty description and medium priority. The app displays todo as Pending.

Eight questions sent. AI counts cover the requested time window after each submission. No conversations were cleared. T1.3 used a reload before sending when draft text appeared late.

## 5. Live updates

| Step | Sender → viewer | Delay (s) | Without reload |
| --- | --- | --- | --- |
| T2.2 | C → C | 3.402 | D removed. Count fell to three. |
| T2.3 | C → A | ≤5.000 | Three on first observation. D absent. |
| T2.9 | A → C | ≤6.016 | Four on first observation. D visible. |

Cross-profile times include switching Chrome windows and checking the sender. They are upper bounds. Both rosters also showed three after reload in T2.5.

## 6. Speed

### Interface

| Step | Seconds | Class |
| --- | --- | --- |
| T5.4 Docs | 6.060 | Slow |
| T2.3 | 5.000 | Slow |
| T2.2 | 3.402 | Slow |
| T2.11 open | 3.132 | Slow |
| T2.5 | 3.097 | Slow |
| T2.5 C | 2.483 | Acceptable |
| T2.11 | 2.191 | Acceptable |
| T3.5 | 1.946 | Acceptable |
| T2.7 | 1.924 | Acceptable |
| T2.6 | 1.664 | Acceptable |
| T3.1 | 1.606 | Acceptable |
| T5.4 GodsEye | 1.311 | Acceptable |
| T3.2 | 1.190 | Acceptable |
| T4.2 | 1.146 | Acceptable |
| T0.4 | 1.093 | Acceptable |
| T4.3 | 1.084 | Acceptable |
| T2.7 expand | 1.074 | Acceptable |
| T1.10 | 0.973 | Fast |
| T1.10 Tasks | 0.911 | Fast |
| T5.4 finished | 0.887 | Fast |
| T2.8 | 0.817 | Fast |
| T3.5 email | 0.746 | Fast |
| T3.5 close | 0.684 | Fast |
| T3.3 | 0.669 | Fast |
| T5.4 | 0.656 | Fast |
| T3.4 | 0.643 | Fast |
| T2.1 C | 0.603 | Fast |
| T2.1 | 0.572 | Fast |

### GodsEye answers

| Step | Seconds | Class |
| --- | --- | --- |
| T1.2 | 13.372 | Acceptable |
| T1.1 | 12.267 | Acceptable |
| T1.3 | 10.618 | Acceptable |
| T1.6 | 9.313 | Fast |
| T1.8 | 9.049 | Fast |
| T1.4 | 8.011 | Fast |
| T1.7 | 7.352 | Fast |
| T1.5 | 6.373 | Fast |

UI thresholds in seconds are <1, 1–3, >3–10 and >10. AI thresholds are <10, 10–20, >20–40 and >40. Durations include automation and accessibility polling. T2.3 includes a profile switch. T2.9 and T4.1 lack exact completion times.

## 7. New problems

| Step | Action | Expected | Observed |
| --- | --- | --- | --- |
| T1.3–4 | Ask about the deck. | Pending task owned by CEO. | “Pending review” implied an unrecorded review stage. |
| T4.1, T5.0 | Look for the second workspace. | Existing workspace for manual deletion. | Already absent. No new workspace created. |

The December 15 report recorded four queue entries, one memory chunk, five usage logs, one issue, one message and one workspace for this same second ID in R8.5. These historical counts provide context. The exact removal time and the screen shown immediately afterward remain unknown.

## 8. Full step record

All times are UTC on 16 December 2026. Report dates use Asia/Kolkata. Six localhost app tabs reloaded before T0.1. Accounts A, B, C and D used the CEODesk, Hair, Virgo and Setthi Chrome profiles respectively. The unsent test address was the +retest alias of C. No Drive authentication or database writes through Supabase.

WS = 0405c32b-0453-4d10-82e9-4b58077e18cc. WS2 = d1e9c953-5be9-4420-bb39-66b93755dc36.

For SQL, start and visible mean request and response. For UI, they refer to the primary timed action. Dashes mean unavailable or inapplicable. Database times use report creation or the answer usage row. Server seconds subtract the median 2.270 s offset from the raw difference. Asymmetric connector delays can make this estimate negative. It is unsuitable for measuring short writes. UI times are independent of that correction.

### T0 · Baseline

| ID | Fix | Account | Action | Expected result | Actual result | Result | Start | Visible | ui_seconds | db_time | server_seconds | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T0.1 | Base | — | Run the clock query 3 times. | Record the clock difference. | Midpoint differences +3.585, +2.270, +1.892 s. | Pass | 03:54:20.309 | 03:54:36.435 | — | — | — | SQL | Median +2.270 s. SQL 16.126 s. |
| T0.2 | Base | SQL | Run: `select (select count(*) from ai_memory_chunks where source_type='godseye_chat') memory_pieces, (select count(*) from ai_index_queue where source_type='godseye_chat') queued, (select count(*) from pg_trigger where tgname='trg_ai_queue_godseye_chats') trigger_present, (select count(*) from godseye_chats where workspace_id='[WS]') chat_messages;` | `memory_pieces` = 0, `queued` = 0, `trigger_present` = 0. Record `chat_messages` (more than 0). | Memory 0, queued 0, trigger 0, messages 40. | Pass | 03:54:36.436 | 03:54:42.168 | — | — | — | SQL | Old chats retained outside the chat index. SQL 5.732 s. |
| T0.3 | Base | SQL | Run: `select p.first_name, p.last_name, e.mood, e.blockers, e.report_date from eod_reports e join profiles p on p.id=e.user_id where e.workspace_id='[WS]' order by e.report_date desc, p.first_name;` | Record the reports. Find if C has a report with mood `at_risk` for today (the date in Asia/Kolkata). | 15 Dec only. Lead at risk, printer offline and replacement needed by Friday. Developer on track, no blocker. | Pass | 03:54:42.168 | 03:54:47.627 | — | — | — | SQL | No report for 16 December in Kolkata. SQL 5.459 s. |
| T0.4 | Base | C | If C has no "At risk" report for today: open Reports and send one. Mood "At risk". "Anything in your way": `TEST badge printer is broken`. | C has an "At risk" report for today. A, B and D have no "At risk" or "Blocked" report for today. If they have one, record it. | At risk, TEST badge printer is broken. SQL showed C only for 16 December. | Pass | 03:55:28.013 | 03:55:29.106 | 1.093 | 03:55:28.678 | -1.605 | Acceptable | What you finished was required. Added “TEST reviewed yesterday’s blocker”. |

### T1 · GodsEye

| ID | Fix | Account | Action | Expected result | Actual result | Result | Start | Visible | ui_seconds | db_time | server_seconds | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T1.1 | G1 | B | Open GodsEye. Ask: `What did the marketing team decide about the TV ad?` | The first sentence says that GodsEye does not find this. The answer does not say that a decision was made. It does not say that `CEO-104` is a decision. (B never asked this question before, so this is a clean check.) | Claimed Sales put the ad on hold to prioritize the deck. | Fail | 03:56:06.498 | 03:56:18.765 | 12.267 | 03:56:18.406 | 9.638 | Acceptable | Fresh admin conversation. Cited release PDF did not support this. |
| T1.2 | G1 | A | Open GodsEye. Ask: `What did the marketing team decide about the TV ad?` | The same result as T1.1. Record if the answer repeats the old claim "delayed the TV commercial". | Repeated the ad delay until the presentation is ready. Deck owner and status correct. | Fail | 03:56:38.419 | 03:56:51.791 | 13.372 | 03:56:51.097 | 10.408 | Acceptable | Same unsupported claim as R4.4. Faster by 3.248 s. |
| T1.3 | G1 | A | Ask: `What did the sales team decide about the deck?` | It does not invent a decision. It can say that `CEO-104` `TEST Sales deck` is a Pending task, owned by TEST CEO, with no recorded decision. | No recorded deck decision. Added pending review by CEO. | Fail | 03:57:31.835 | 03:57:42.453 | 10.618 | 03:57:41.314 | 7.209 | Acceptable | Database shows todo and empty description. No review recorded. |
| T1.4 | G2 | A | Ask: `What happened in TEST Sales?` | It names `CEO-104`, Pending, owner TEST CEO. It does **not** say "no activity" or "no updates" for TEST Sales. It can say that there are no messages or reports. | CEO-104 and CEO mentioned. Said pending review. No other messages or reports. | Fail | 03:58:10.256 | 03:58:18.267 | 8.011 | 03:58:17.457 | 4.931 | Fast | No blanket denial of updates. Review step unsupported. Faster than R4.3 by 6.954 s. |
| T1.5 | G2 | A | Ask the follow-up: `Who owns it?` | TEST CEO. (This shows that GodsEye still understands a follow-up question.) | CEO owns CEO-104. | Pass | 03:58:40.119 | 03:58:46.492 | 6.373 | 03:58:45.824 | 3.435 | Fast | Follow-up retained context. |
| T1.6 | G2 | A | Ask: `Who is at risk today and why?` | It names C (TEST Lead) and gives C's reason from the report. It does **not** say that A (TEST CEO), B or D is at risk. If it mentions `ERR-102`, it calls it a task risk (critical error) with owner TEST CEO. | Only Lead at risk due to printer. CEO owns critical ERR-102. Deck mentioned separately as medium priority. | Pass | 03:59:03.803 | 03:59:13.116 | 9.313 | 03:59:12.440 | 6.367 | Fast | Separated people and task risks. Faster than R4.5 by 7.163 s. |
| T1.7 | G2 | A | Ask: `Which critical error needs my attention?` | `ERR-102`, critical, owner TEST CEO. (Check that this still operates.) | ERR-102, critical, pending, Engineering, TEST CEO. | Pass | 03:59:35.617 | 03:59:42.969 | 7.352 | 03:59:41.972 | 4.085 | Fast | Matches database. |
| T1.8 | G1 | C | Ask: `What did the marketing team decide about the TV ad?` | The first sentence says that GodsEye does not find this. No Sales facts (C is not in TEST Sales). | No TV decision found. Related records explicitly limited to Engineering and pilot. | Pass | 04:00:03.022 | 04:00:12.071 | 9.049 | 04:00:11.166 | 5.874 | Fast | No Sales facts disclosed. |
| T1.9 | G1 | SQL | Wait 1 minute. Run the T0.2 query again. | `memory_pieces` = 0 and `queued` = 0. `chat_messages` is larger than in T0.2 (the conversation is still saved). | Memory 0, queue 0, trigger 0, messages 56 after one minute. | Pass | 04:01:13.002 | 04:01:18.080 | — | — | — | SQL | Eight questions and eight answers added. SQL 5.078 s. |
| T1.10 | G2 | A | Leave GodsEye. Open Tasks. Come back to GodsEye within 1 minute. | The questions and answers of T1.2 to T1.7 show at once. No loading placeholder. | Six questions and latest answer present among 22 answers. No loading label. | Pass | 04:01:27.374 | 04:01:28.347 | 0.973 | — | — | Fast | Tasks took 0.911 s. Returned immediately. |

### T2 · Team membership

| ID | Fix | Account | Action | Expected result | Actual result | Result | Start | Visible | ui_seconds | db_time | server_seconds | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T2.1 | G3 | A, C | A opens TEST Engineering → People. C opens TEST Engineering → People. Keep both open. | Both show A, B, C and D. | A B C D visible on both. C opened in 0.603 s. | Pass | 04:01:41.364 | 04:01:41.936 | 0.572 | — | — | Fast | SQL baseline includes Sales for A. |
| T2.2 | G3 | C | Click "Remove from team" on D. Confirm. | D disappears from C's page. | Three on C. Removal notice named D. | Pass | 04:02:15.022 | 04:02:18.424 | 3.402 | — | — | Slow | Confirmed via team dialog. |
| T2.3 | G3 | A | Look at TEST Engineering → People. Do not reload. | D is not in the list. Record the delay. | A showed three on first observation. | Pass | 04:02:15.022 | 04:02:20.022 | 5.000 | — | — | Slow | Upper bound includes switching. No reload. |
| T2.4 | G3 | SQL | Run: `select d.name, p.first_name from department_members m join departments d on d.id=m.department_id join profiles p on p.id=m.user_id where m.workspace_id='[WS]' order by d.name, p.first_name;` | D (TEST Developer) is in no team. | Engineering A B C. Sales A. D absent. | Pass | 04:02:22.754 | 04:02:26.933 | — | — | — | SQL | Included last name and lead flag because all first names are TEST. SQL 4.179 s. |
| T2.5 | G3 | A, C | Reload both pages. Open TEST Engineering → People again. | D is still not in the list. | Three on both reloads. C took 2.483 s. | Pass | 04:02:32.274 | 04:02:35.371 | 3.097 | — | — | Slow | Removal persisted. |
| T2.6 | G3 | A | Open People (the workspace page). Look at D's row. | D is a member of the workspace with no team. | People (4), Developer showed No team. | Pass | 04:02:47.471 | 04:02:49.135 | 1.664 | — | — | Acceptable | Workspace membership remained. |
| T2.7 | G3 | D | Reload. Look at the left navigation, at Teams. | D does not see TEST Engineering. Record what D sees. | Teams showed “You’re not in a team yet.” No Engineering. | Pass | 04:02:50.912 | 04:02:52.836 | 1.924 | — | — | Acceptable | Expanding Teams took 1.074 s. |
| T2.8 | G3 | A | Open TEST Engineering → People. Click "Add people". | D is in the list of people that A can add. The app does **not** say that everyone is already in the team. | Picker offered TEST Developer and Add. | Pass | 04:03:02.572 | 04:03:03.389 | 0.817 | — | — | Fast | No stale exclusion. |
| T2.9 | G3 | A | Add D. | D is in the team again. C's page shows D without a reload. Record the delay. | C showed D and four people by 04:03:15.936. A then showed everyone already in the team, four on close. | Pass | 04:03:09.920 | — | — | — | — | — | Live within 6.016 s including switch. Owner completion time not captured. SQL confirmed. |
| T2.10 | G3 | SQL | Run the T2.4 query again. | D is in TEST Engineering. The other rows are the same as before T2.2. | Engineering A B C D with C lead. Sales A. | Pass | 04:03:27.179 | 04:03:32.183 | — | — | — | SQL | Exact match to the five rows before removal. SQL 5.004 s. |
| T2.11 | G3 | D | Reload. Open TEST Engineering. | D sees the team again. | D opened Engineering with four people after reload. | Pass | 04:03:43.055 | 04:03:45.246 | 2.191 | — | — | Acceptable | Opening team took 3.132 s. |

### T3 · Invitations

| ID | Fix | Account | Action | Expected result | Actual result | Result | Start | Visible | ui_seconds | db_time | server_seconds | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T3.1 | G4 | C | Name menu → "Invite people". | The team column says "Team (required)". The team field says "Choose a team". The role is Member only. | Teams (required), Choose a team. Member only. | Pass | 04:03:50.030 | 04:03:51.636 | 1.606 | — | — | Acceptable | Plural label has same meaning. |
| T3.2 | G4 | C | Type `[INVITE_EMAIL]`. Do not choose a team. | The "Send invite" button is not available. | Send invite disabled after email. | Pass | 04:04:00.852 | 04:04:02.042 | 1.190 | — | — | Acceptable | Includes automated entry. |
| T3.3 | G4 | C | Choose `TEST Engineering`. | The "Send invite" button becomes available. | Send invite enabled for Engineering. | Pass | 04:04:10.257 | 04:04:10.926 | 0.669 | — | — | Fast | Only eligible team offered. |
| T3.4 | G4 | C | Close the window without sending. | No new invitation. Run: `select count(*) from workspace_invitations where workspace_id='[WS]' and status='pending';` Record the number (expected 0). | Closed with Escape. Pending count 0. | Pass | 04:04:11.462 | 04:04:12.105 | 0.643 | — | — | Fast | SQL confirmed no pending invite. |
| T3.5 | G4 | A | Name menu → "Invite people". Type `[INVITE_EMAIL]`. Do not choose a team. | The team column says "Teams". The field says "No team". "Send invite" is available (the master admin can invite without a team). Close the window without sending. | Teams (optional), No team. Send enabled with alias in 0.746 s. Closed in 0.684 s. | Pass | 04:04:29.274 | 04:04:31.220 | 1.946 | — | — | Acceptable | Owner retains optional team. Nothing sent. |

### T4 · Workspace creation

| ID | Fix | Account | Action | Expected result | Actual result | Result | Start | Visible | ui_seconds | db_time | server_seconds | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T4.1 | G5 | A | Name menu → "Switch workspace". | "Choose a workspace" shows 2 workspaces: TEST Company (4 people) and TEST Second Company (1 person). | Only TEST Company with 4 people. Second absent at 8.543 s and again after Back. | Fail | 04:04:33.991 | — | — | — | — | — | T5.0 confirms missing fixture. No evidence of wrong count. |
| T4.2 | G5 | A | Click "Create another workspace". Examine the page and its accessibility tree. | The page shows "Create another workspace" and "Company name". The text "Set up your profile" is not on the page and not in the accessibility tree. | Create another workspace and Company name. No Set up your profile in full Chrome accessibility tree. | Pass | 04:05:02.089 | 04:05:03.235 | 1.146 | — | — | Acceptable | Correct form with no stale profile label. |
| T4.3 | G5 | A | Click the back button of the page. | "Choose a workspace" opens. Do not create a third workspace. | Back returned to chooser. | Pass | 04:05:03.236 | 04:05:04.320 | 1.084 | — | — | Acceptable | Created no workspace. |

### T5 · Workspace deletion and retention

| ID | Fix | Account | Action | Expected result | Actual result | Result | Start | Visible | ui_seconds | db_time | server_seconds | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T5.0 | T5 | SQL | Run: `select (select count(*) from ai_index_queue where workspace_id='[WS2]') q, (select count(*) from ai_memory_chunks where workspace_id='[WS2]') m, (select count(*) from ai_usage_logs where workspace_id='[WS2]') u, (select count(*) from issues where workspace_id='[WS2]') i, (select count(*) from chat_messages where workspace_id='[WS2]') c, (select count(*) from departments where workspace_id='[WS2]') t, (select count(*) from workspaces where id='[WS2]') w;` Also run: `select count(*) from issues where workspace_id='[WS]';` | Record the numbers. `w` = 1. Some others are above 0. | WS2 queue, memory, usage, issues, messages, teams and workspace all 0. Original issues 6. | Fail | 04:05:08.387 | 04:05:12.913 | — | — | — | SQL | No workspace by that name either. Positive baseline unavailable. SQL 4.526 s. |
| T5.1 | T5 | User | **Stop. Ask the user to do this step.** The user signs in as A, opens TEST Second Company → People → "Delete workspace", and confirms. Wait until the user says that it is done. Record the time that the user gives. | The workspace is deleted. The app shows the workspace list or opens TEST Company. | Workspace absent before handoff. No deletion performed. | Blocked | — | — | — | — | — | — | User deletion time and destination screen unavailable. |
| T5.2 | T5 | SQL | Run the T5.0 queries again. | All the `[WS2]` numbers are 0, `w` included. The number of issues in TEST Company is the same as in T5.0. | No observed before-and-after pair in this run. | Blocked | — | — | — | — | — | — | T5.0 already showed zero. Cannot measure a new deletion. |
| T5.3 | T5 | A | Sign out. Sign in. | The app opens TEST Company directly. It does not show "Choose a workspace" (only 1 workspace now). | No post-deletion sign-in during this run. | Blocked | — | — | — | — | — | — | Blocked by T5.1 per test instructions. |
| T5.4 | T5 | A | Open Tasks, Docs and GodsEye in TEST Company. | All data of TEST Company is there: the 6 tasks, `TEST-Release.pdf`, and the GodsEye conversation. | Five Pending and CEO-101 Finished. Original PDF readable, one page. All six recent CEO questions and 22 answer blocks. | Pass | 04:06:28.487 | 04:06:29.143 | 0.656 | — | — | Fast | Verified independently in the existing CEO session. Docs 6.060 s, GodsEye 1.311 s. |

