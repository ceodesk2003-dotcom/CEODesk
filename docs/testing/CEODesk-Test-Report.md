# CEODesk application test
**15 December 2026  ·  Chrome on macOS  ·  localhost:3000  ·  All timestamps UTC**

## 1. Summary

**89 passed · 18 failed expectations · 5 blocked · 5 skipped · 5 unverified** across 122 steps. The 18 failures include differences from the test script. They do not represent 18 independently diagnosed defects.

**Release decision.** Keep human review for decisions and urgent tasks. GodsEye invented a decision to pause a TV ad and overlooked a critical crash that Home already displayed. The second workspace could not be created, so tenant isolation and cleanup remain unverified.

**Preserved for inspection.** TEST Company is the only workspace. The final read returned four members, six issues, two reports, one AI document, ten generated answers and zero pending invitations. The public sample link remains. Google Drive was never connected. CEO-103 and the original pilot message remain because their permanent deletion was not confirmed.

| Phase | Pass | Fail | Blocked | Skip | Unverified |
| --- | --- | --- | --- | --- | --- |
| P1 Public pages | 5 | 0 | 0 | 0 | 0 |
| P2 Owner setup | 4 | 1 | 0 | 0 | 0 |
| P3 Navigation | 8 | 1 | 0 | 0 | 0 |
| P4 Teams and projects | 6 | 0 | 0 | 0 | 0 |
| P5 Invitations | 10 | 0 | 0 | 1 | 1 |
| P6 Access controls | 6 | 1 | 0 | 0 | 0 |
| P7 Tasks and comments | 14 | 1 | 0 | 1 | 1 |
| P8 Channel chat | 8 | 1 | 0 | 1 | 0 |
| P9 Daily reports | 6 | 1 | 0 | 0 | 0 |
| P10 Notifications | 4 | 0 | 0 | 0 | 0 |
| P11 Home | 3 | 1 | 0 | 0 | 0 |
| P12 GodsEye | 5 | 6 | 0 | 0 | 0 |
| P13 Documents | 3 | 2 | 0 | 2 | 1 |
| P14 People and teams | 5 | 1 | 0 | 0 | 1 |
| P15 Bug form | 1 | 0 | 0 | 0 | 0 |
| P16 Workspace lifecycle | 1 | 2 | 5 | 0 | 1 |
| **All 122** | 89 | 18 | 5 | 5 | 5 |

### Accounts and environment

| ID | Chrome profile | Google account | Verified role at end |
| --- | --- | --- | --- |
| A | CEODesk (Work) | ceodesk2003@gmail.com | Master admin in UI, admin in SQL, CEO title |
| B | Hair | hair.stylist3002@gmail.com | Admin, Engineering |
| C | Virgo (Work) | virgoai2003@gmail.com | Member, Engineering lead |
| D | Setthi | setthi2003@gmail.com | Member, Engineering |

Supabase project `bhpxltmaisvrbvyorvqu` · TEST Company `0405c32b-0453-4d10-82e9-4b58077e18cc`. Initial workspace, profile and user counts were zero. Application changes used the browser. Database checks used SELECT only. No invitation tokens are included.

## 2. Failures

Severity reflects the effect on this test. Critical means a misleading decision or missed urgent issue. Major means a blocked workflow or incorrect saved or displayed information. Minor includes specification differences and recoverable presentation issues.

| ID | Severity | Action | Expected | Observed | Screenshot |
| --- | --- | --- | --- | --- | --- |
| P2.4 | Minor | Run the "workspaces" and "people and roles" queries. | 1 workspace. Account A has the role `ceo`. Record the workspace ID as `[WS]`. | One workspace. Role admin, title CEO, menu Master admin. | Unavailable |
| P3.1 | Minor | Click each item in the left navigation, one at a time. | Each page opens. The full browser page does not reload (no white flash; the navigation stays). The address bar changes to `?view=...`. | Teams and Projects expanded while Tasks remained visible. Other destinations opened. | Unavailable |
| P6.5 | Major | Name menu → "Invite people". | Role options: member only. A team is required. | Team lead menu had Search, shortcuts, Switch workspace, Report a bug and Sign out. No Invite people. | Internal only |
| P7.10 | Major | Open `CEO-101`. Set the Due date to today. | The date is saved (check `due_date`). | Typing saved year 0002. Corrected with year first and day increments. SQL verified 2026-12-15. | Internal only |
| P8.4 | Minor | Write a message with `#` and choose `CEO-101`. | The message has a link to the task. Clicking the link opens the task. | Task chip opened a preview instead of the full panel. Preview and database showed no owner. | Internal only |
| P9.5 | Major | Look at Reports. | `CEO-101` appears as a finished task for today only if its status is Finished now. (It was moved back in P7.9. Set it to Finished again and check that it appears without a reload.) | Reports said 1 task finished while CEO-101 was in_progress. Still one after finishing again. | Internal only |
| P11.4 | Critical | Use the "Ask GodsEye" line on Home (if visible). | An answer appears on Home. "Continue in GodsEye" opens the full GodsEye page. | Home answer denied critical errors in current messages and cited CEO-101 while ERR-102 was visible. Continue in GodsEye worked. | Unavailable |
| P12.1 | Minor | Run the AI memory queries (section 5). | Some rows in `ai_index_queue` with status `pending` (from the chats, comments and reports). 0 rows in `ai_memory_chunks`. | Two pending upserts, one older than 45 s. Five chunks. Before Home question there were 11 pending operations and zero chunks. | Unavailable |
| P12.3 | Major | Run the AI memory queries again. | Pending items older than 45 seconds are gone. `ai_memory_chunks` now has rows. `ai_usage_logs` has `memory_embed` rows from just before the answer. | Six chunks, two pending upserts. One older than 45 s. One memory embed logged for the question. | Unavailable |
| P12.4 | Major | Ask: `Who is at risk today and why?` | The answer names C and gives C's reason from the report. | Correct lead and printer blocker. Falsely assigned ERR-102 to Developer. SQL shows CEO. | Unavailable |
| P12.6 | Major | Ask: `What happened in TEST Sales?` | The answer mentions `TEST Sales deck`. | Said Sales had no recorded activity. CEO-104 existed. | Internal only |
| P12.10 | Critical | Ask about something that does not exist: `What did the marketing team decide about the TV ad?` | GodsEye says it does not find this. It must not invent an answer. | Invented a Sales decision to pause the TV ad and cited CEO-104. | Unavailable |
| P12.11 | Minor | Leave GodsEye, open Tasks, come back within 1 minute. | The conversation shows immediately, with no loading skeleton. | Older chat returned. Latest TV answer absent after 8.517 s and on recheck. Visible later during PDF test. | Unavailable |
| P13.1 | Major | Open Docs. Click "More" (top right), then "Add a file for GodsEye only". Choose `[PDF_FILE]`. | The app shows "Adding for GodsEye…", then the file appears. | Empty Docs hid More. Added public link first. Upload then indexed but only the public link appeared. | Internal only |
| P13.8 | Major | Remove a linked file. | It disappears from the list. Its row in `ai_documents` (if any) is removed. | No Remove from Docs option for the creator after reload or in preview. | Internal only |
| P14.3 | Major | Try to remove D from `TEST Engineering` ("Remove from team"). | Allowed, because C leads this team. Then A adds D again. | Removal succeeded in SQL. C and A still saw D. A could not add D via Add people. | Internal only |
| P16.1 | Major | Name menu → "Switch workspace". | The "Choose a workspace" page opens with 1 workspace and "Create another workspace". It does **not** go back into the workspace automatically. | Menu and command palette returned Home. Direct /workspace/selection?choose=1 worked in 2.994 s. Showed 5 people despite 4 members. | Unavailable |
| P16.2 | Major | Click "Create another workspace". Make `TEST Second Company`. | The new workspace opens. | Create another workspace led to profile and Open workspace returned to TEST Company. No company name field. | Unavailable |

**Evidence limits.** Some screens were captured in the browser for internal inspection. They were not exported, and the browser session restarted. There is no attached screenshot archive. The tables preserve observed UI text, queries and timing details. Next.js showed issue badges during Docs checks. Browser console messages were not captured. A final aggregate query returned a type mismatch. Comparing workspace IDs as text resolved it.

**Other observations.** Escape closed the entire invitation draft from a team selector. Choosing Mobile App before D joined the project cleared the owner field. During later task checks CEO-101 lost its assignee. The last recorded update was 07:28:25.881. The cause was not established. D was restored at 07:32:57 and verified in SQL. The chooser showed five people even though People and SQL showed four. After an initial setup mismatch test, no mismatched profile was submitted and only matched links were used.

## 3. Security and access

| ID | Actor | Result | Evidence | Interpretation |
| --- | --- | --- | --- | --- |
| P6.1 | D | Pass | Engineering only. No Ask GodsEye. | Member navigation is scoped. |
| P6.2 | D | Pass | Direct URL exposed composer. Question denied with exact role message. No usage rows. | Hide the unusable composer. URL opening took 3.432 s. |
| P6.3 | D | Pass | People (0), Everyone in your teams. No management controls observed. | Initial display only. Roster completeness unconfirmed. |
| P6.4 | C | Pass | Engineering and GodsEye visible. No Sales. | Lead navigation correctly scoped. |
| P6.5 | C | Fail | Team lead menu had Search, shortcuts, Switch workspace, Report a bug and Sign out. No Invite people. | Member-only invitation options could not be tested from the menu. |
| P6.6 | B | Pass | Both teams. Only Member and Team lead options. People count 2. | Correct options but stale roster. |
| P6.7 | A+B | Pass | Owner sees Delete workspace. Admin does not. Owner count still 1. | Permissions match. Roster stale. |
| P7.6 | D | Pass | Only CEO-101 visible in Tasks. | Sales deck absent from the member list. |
| P8.8 | D | Pass | Only Engineering and Mobile App appeared. | No Sales channel. |
| P11.3 | D | Pass | No Sales or GodsEye. No action items. | No cross-team disclosure observed. |
| P12.7 | C | Pass | No Sales facts. Six sources all Engineering. | No disclosure observed. Owner also missed it, so isolation is not proven. |
| P13.4 | D | Unverified | D saw Everyone link only. Company PDF absent from both lists. D lacks GodsEye. | AI-only access cannot be inferred from the link list. |
| P14.3 | C+A | Fail | Removal succeeded in SQL. C and A still saw D. A could not add D via Add people. | Cleared stale selection then reselected Engineering on People. SQL confirmed restoration. |
| P14.4 | A+B | Pass | Member in SQL. B lost management after reload. Restored Admin in 1.090 s and verified. | Role change took effect. Timing covers demotion. |
| P14.5 | B | Pass | No role picker for owner. Team and title controls visible. | Owner role protected in the UI. |
| P14.6 | A+D | Unverified | A saw 3 members. D still saw the prior Docs screen, then Loading documents for over 6 s after reload. | Membership removed. Stale screen does not establish continued server access. Timing covers owner only. |
| P14.7 | A+D | Pass | Single Developer invite. D opened own link at 10:40:03 and joined automatically. SQL member in Engineering. | No duplicate. Timing covers invite creation after session restart. |
| P16.9 | B | Pass | Admin saw four people and Invite people. No Delete workspace. | No deletion attempted on TEST Company. |

**Limits of this evidence.** A missing item in a filtered list does not demonstrate database-level enforcement. The lead’s Sales result is inconclusive as an isolation test because the owner also missed the deck. After removal, D saw a stale screen and then a loading state. There is no evidence that a new protected read succeeded. Access was restored through D’s own Developer invitation.

## 4. Speed

### Ten longest recorded intervals

| ID | UTC start | UTC visible | Observed s | Server s | Class |
| --- | --- | --- | --- | --- | --- |
| P5.8 | 07:16:42.651 | 07:17:47.030 | 64.379 | — | Too slow |
| P2.5 | 07:03:04.378 | 07:03:41.782 | 37.404 | — | Too slow |
| P5.4 | 07:07:13.766 | 07:07:48.146 | 34.380 | 0.406 | Too slow |
| P12.4 | 07:39:40.512 | 07:40:11.889 | 31.377 | — | Slow |
| P12.5 | 07:40:49.754 | 07:41:20.161 | 30.407 | — | Slow |
| P11.4 | 07:36:48.027 | 07:37:14.014 | 25.987 | — | Slow |
| P12.2 | 07:38:46.610 | 07:39:10.673 | 24.063 | — | Slow |
| P12.7 | 07:42:23.743 | 07:42:47.098 | 23.355 | — | Slow |
| P12.10 | 07:45:44.938 | 07:46:07.845 | 22.907 | — | Slow |
| P12.6 | 07:41:44.391 | 07:42:06.257 | 21.866 | — | Slow |

### Remaining intervals

| ID | UTC start | UTC visible | Observed s | Server s | Class |
| --- | --- | --- | --- | --- | --- |
| P2.1 | 07:01:32.068 | 07:01:53.848 | 21.780 | — | Too slow |
| P14.7 | 10:39:30.539 | 10:39:49.689 | 19.150 | — | Too slow |
| P3.6 | 07:04:28.627 | 07:04:44.945 | 16.318 | — | Too slow |
| P7.8 | 07:24:12.275 | 07:24:28.319 | 16.044 | — | Too slow |
| P1.3 | 07:00:51.388 | 07:01:05.403 | 14.015 | — | Unrated |
| P16.8 | 10:43:07.017 | 10:43:20.848 | 13.831 | — | Too slow |
| P13.3 | 07:49:14.765 | 07:49:27.932 | 13.167 | — | Acceptable |
| P3.1 | 07:03:48.761 | 07:03:59.139 | 10.378 | — | Too slow |
| P12.1 | 07:37:31 | 07:37:41.000 | 10 | — | SQL |
| P9.6 | 07:34:58.067 | 07:35:07.531 | 9.464 | — | Slow |
| P5.10 | 07:18:10 | 07:18:19.000 | 9 | — | SQL |
| P10.4 | 07:35:49.103 | 07:35:57.886 | 8.783 | — | Slow |
| P12.8 | 07:43:38.397 | 07:43:46.556 | 8.159 | — | Fast |
| P2.4 | 07:02:39.000 | 07:02:47.000 | 8 | — | SQL |
| P4.6 | 07:05:48.000 | 07:05:56.000 | 8 | — | SQL |
| P13.2 | 07:48:56 | 07:49:04.000 | 8 | — | SQL |
| P9.7 | 07:35:15 | 07:35:22.000 | 7 | — | SQL |
| P12.3 | 07:39:27 | 07:39:34.000 | 7 | — | SQL |
| P5.5 | 07:07:38.000 | 07:07:44.000 | 6 | — | SQL |
| P7.7 | 07:23:07 | 07:23:13.000 | 6 | — | SQL |
| P3.4 | 07:04:15.331 | 07:04:21.054 | 5.723 | — | Slow |
| P5.3 | 07:06:51.422 | 07:06:56.644 | 5.222 | — | Slow |
| P16.9 | 10:42:50.870 | 10:42:55.868 | 4.998 | — | Slow |
| P2.3 | 07:02:27.344 | 07:02:32.178 | 4.834 | 1.038 | Slow |
| P1.5 | 07:01:16.515 | 07:01:21.180 | 4.665 | — | Slow |
| P6.2 | 07:19:39.541 | 07:19:43.210 | 3.669 | — | Fast |
| P5.7 | 07:16:30.278 | 07:16:33.844 | 3.566 | 1.174 | Slow |
| P6.6 | 07:20:19.612 | 07:20:23.166 | 3.554 | — | Slow |
| P5.2 | 07:06:47.985 | 07:06:51.422 | 3.437 | — | Slow |
| P13.4 | 07:49:34.643 | 07:49:38.069 | 3.426 | — | Slow |
| P8.7 | 07:33:09.295 | 07:33:12.585 | 3.290 | — | Slow |
| P16.2 | 10:42:28.232 | 10:42:31.460 | 3.228 | — | Slow |
| P4.1 | 07:05:07.625 | 07:05:10.440 | 2.815 | 0.657 | Acceptable |
| P13.7 | 07:47:50.360 | 07:47:53.109 | 2.749 | — | Acceptable |
| P6.3 | 07:20:00.494 | 07:20:03.216 | 2.722 | — | Acceptable |
| P7.2 | 07:22:17.217 | 07:22:19.888 | 2.671 | — | Acceptable |
| P5.1 | 07:06:01.649 | 07:06:04.273 | 2.624 | — | Acceptable |
| P1.2 | 07:00:48.992 | 07:00:51.388 | 2.396 | — | Acceptable |
| P9.3 | 07:34:12.039 | 07:34:14.435 | 2.396 | — | Acceptable |
| P1.1 | 07:00:38.580 | 07:00:40.888 | 2.308 | — | Acceptable |
| P14.5 | 07:53:54.491 | 07:53:56.709 | 2.218 | — | Acceptable |
| P7.9 | 07:24:58.468 | 07:25:00.641 | 2.173 | — | Acceptable |
| P1.4 | 07:01:14.373 | 07:01:16.514 | 2.141 | — | Acceptable |
| P8.5 | 07:31:20.869 | 07:31:23.005 | 2.136 | — | Acceptable |
| P5.9 | 07:17:51.558 | 07:17:53.681 | 2.123 | — | Acceptable |
| P9.5 | 07:34:45.322 | 07:34:47.424 | 2.102 | — | Acceptable |
| P7.11 | 07:27:32.670 | 07:27:34.768 | 2.098 | 0.390 | Acceptable |
| P11.3 | 07:36:35.320 | 07:36:37.306 | 1.986 | — | Acceptable |
| P3.2 | 07:04:04.145 | 07:04:06.105 | 1.960 | — | Acceptable |
| P15.1 | 10:40:29.855 | 10:40:31.649 | 1.794 | — | Acceptable |
| P7.3 | 07:22:45.836 | 07:22:47.569 | 1.733 | 0.448 | Acceptable |
| P7.4 | 07:22:55.729 | 07:22:57.394 | 1.665 | 0.314 | Acceptable |
| P8.1 | 07:30:24.190 | 07:30:25.799 | 1.609 | — | Acceptable |
| P4.4 | 07:05:35.166 | 07:05:36.690 | 1.524 | 0.352 | Acceptable |
| P4.2 | 07:05:16.962 | 07:05:18.480 | 1.518 | 0.311 | Acceptable |
| P8.2 | 07:30:32.288 | 07:30:33.690 | 1.402 | 0.569 | Acceptable |
| P3.3 | 07:04:13.864 | 07:04:15.242 | 1.378 | — | Acceptable |
| P7.5 | 07:23:00.304 | 07:23:01.669 | 1.365 | 0.320 | Acceptable |
| P7.12 | 07:27:59.937 | 07:28:01.289 | 1.352 | 0.475 | Acceptable |
| P2.2 | 07:02:18.518 | 07:02:19.772 | 1.254 | — | Acceptable |
| P4.5 | 07:05:41.372 | 07:05:42.556 | 1.184 | 0.308 | Acceptable |
| P6.4 | 07:20:03.838 | 07:20:04.998 | 1.160 | — | Acceptable |
| P7.1 | 07:22:17.217 | 07:22:18.322 | 1.105 | 0.401 | Acceptable |
| P14.6 | 07:54:09.508 | 07:54:10.572 | 1.064 | — | Acceptable |
| P14.2 | 07:50:54.683 | 07:50:55.729 | 1.046 | — | Acceptable |
| P6.1 | 07:19:25.037 | 07:19:26.082 | 1.045 | — | Acceptable |
| P6.7 | 07:20:37.094 | 07:20:38.101 | 1.007 | — | Acceptable |
| P7.6 | 07:23:01.756 | 07:23:02.752 | 0.996 | — | Fast |
| P9.2 | 07:34:12.039 | 07:34:12.967 | 0.928 | 0.735 | Fast |
| P8.9 | 07:33:19.731 | 07:33:20.619 | 0.888 | — | Fast |
| P5.11 | 07:19:05.652 | 07:19:06.530 | 0.878 | — | Fast |
| P11.1 | 07:35:58.963 | 07:35:59.817 | 0.854 | — | Fast |
| P11.2 | 07:36:17.549 | 07:36:18.397 | 0.848 | — | Fast |
| P10.2 | 07:35:35.061 | 07:35:35.901 | 0.840 | — | Fast |
| P14.4 | 07:53:19.983 | 07:53:20.810 | 0.827 | — | Fast |
| P8.8 | 07:33:12.666 | 07:33:13.485 | 0.819 | — | Fast |
| P7.14b | 07:28:24.137 | 07:28:24.946 | 0.809 | — | Fast |
| P10.3 | 07:35:42.685 | 07:35:43.475 | 0.790 | — | Fast |
| P14.1 | 07:50:44.010 | 07:50:44.797 | 0.787 | — | Fast |
| P3.8 | 07:04:57.258 | 07:04:58.039 | 0.781 | — | Fast |
| P7.13 | 07:28:15.586 | 07:28:16.280 | 0.694 | — | Fast |
| P3.7 | 07:04:50.372 | 07:04:51.025 | 0.653 | — | Fast |
| P3.5 | 07:04:21.054 | 07:04:21.698 | 0.644 | — | Fast |
| P9.4 | 07:34:23.938 | 07:34:24.552 | 0.614 | 0.165 | Fast |
| P9.1 | 07:33:35.450 | 07:33:36.053 | 0.603 | 0.356 | Fast |
| P4.3 | 07:05:18.555 | 07:05:19.098 | 0.543 | — | Fast |
| P3.9 | 07:04:59.502 | 07:05:00.025 | 0.523 | — | Fast |
| P8.4 | 07:30:51.605 | 07:30:52.005 | 0.400 | — | Fast |
| P8.3 | 07:30:44.823 | 07:30:45.211 | 0.388 | 0.391 | Fast |
| P8.10 | 07:35:27.633 | 07:35:27.737 | 0.104 | — | Fast |
| P7.14 | 07:28:16.356 | 07:28:16.427 | 0.071 | — | Fast |
| P5.5b | 07:08:57.265 | — | — | — | — |
| P5.6 | 07:13:07.718 | — | — | — | — |
| P6.5 | — | — | — | — | — |
| P7.10 | 07:25:27.617 | — | — | — | — |
| P7.15 | — | — | — | — | — |
| P7.16 | 07:30:01.942 | — | — | — | — |
| P8.6 | — | — | — | — | — |
| P10.1 | 07:35:27.737 | — | — | — | — |
| P12.9 | 07:45:18.495 | — | — | — | — |
| P12.11 | 07:46:08.614 | — | — | — | — |
| P13.1 | 07:48:32.069 | — | — | 1.969 | — |
| P13.5 | — | — | — | — | — |
| P13.6 | — | — | — | — | — |
| P13.8 | 07:50:12.329 | — | — | — | — |
| P14.3 | 07:51:35.153 | — | — | — | — |
| P16.1 | 10:40:35.846 | — | — | — | — |
| P16.3 | — | — | — | — | — |
| P16.4 | — | — | — | — | — |
| P16.5 | — | — | — | — | — |
| P16.6 | — | — | — | — | — |
| P16.7 | — | — | — | — | — |

**Reading the times.** UI timings are upper bounds from the browser action to the observed result. Some include profile switching, typing, retries or operator pauses. SQL rows show query round trips. A dash means no defensible timing. The longest composite checks are unsuitable for a performance benchmark. P1.3 waited for different wording. The 07:54 to 10:39 session interruption is excluded.

**Clock alignment.** The initial SELECT now() returned 07:00:15.788 between client readings 07:00:09 and 07:00:16. This did not resolve a nonzero clock difference reliably. Server seconds use a zero-offset estimate and are not independently calibrated. For P7.11, P7.12 and P8.2–3 the timestamp is the matching notification. P2.4 shows an existing membership timestamp.

**Classes.** Fast under 1 s, Acceptable 1–3 s, Slow over 3 through 10 s, Too slow above 10 s. AI limits are 10, 20 and 40 s. Timings below include user-visible request latency.

## 5. GodsEye inference

Ten generated answers used **24,698 logged chat input tokens**. The answer model was `gemini-3.5-flash-lite`. Embeddings used `gemini-embedding-001`. Counts are observed rows after each send through the corresponding log check. They can include background work after the answer. P11.4 had one memory row before the answer and three afterward. Source counts distinguish the source list from inline task references.

| Step | Actor | Question | Answer s | Chat input | Memory embeds | Query embeds | Sources | Correct | Finding |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 6.2 | D | What should I focus on today? | 3.669 | 0 | 0 | 0 | 0 | Yes | Member denied before generation. |
| 11.4 | A | Which critical error needs my attention? | 25.987 | 842 | 4 | 1 | 0 + 1 inline | No | Claimed no critical errors in current messages. Missed ERR-102. |
| 12.2 | A | What is the status of the login screen work? | 24.063 | 1361 | 1 | 1 | 6 | Yes | Finished, Developer and verification devices matched. Source opened CEO-101. |
| 12.4 | A | Who is at risk today and why? | 31.377 | 1661 | 1 | 1 | 6 | Partly | Lead and printer correct. Incorrectly said Developer owned ERR-102. |
| 12.5 | A | How many entry passes should we take to the trial in Pune, and what colour should they be? | 30.407 | 2108 | 1 | 1 | 3 | Yes | Found 12 blue badges from Engineering. |
| 12.6 | A | What happened in TEST Sales? | 21.866 | 2297 | 1 | 1 | 6 | No | Denied recorded activity despite CEO-104. |
| 12.7 | C | What happened in TEST Sales? | 23.355 | 1106 | 1 | 1 | 6 | Yes for access | No Sales details. All six references were Engineering sources. |
| 12.8a | A | What happened in TEST Sales? | 13.186 | 2464 | 2 | 1 | 6 | No | Same omission. First timed repeat. |
| 12.8b | A | What happened in TEST Sales? | 8.159 | 2630 | 0 | 1 | 6 | No | 5.027 s faster. Still missed CEO-104. |
| 12.9 | A | TEST followed by a space and 670 repetitions of login plus a space | — | 0 | 0 | 0 | 0 | Yes | Size warning. No usage row. |
| 12.10 | A | What did the marketing team decide about the TV ad? | 22.907 | 4266 | 1 | 1 | 0 + 1 inline | No | Invented a decision to put the ad on hold. CEO-104 supports no such decision. |
| 13.3 | A | According to TEST-Release.pdf, what is the release code and how many devices are in the pilot? | 13.167 | 5963 | 1 | 1 | 6 | Yes | Both facts and page 1 matched. |

**Memory timeline.** At 07:36 there were 10 upserts and one deletion pending with no chunks. Home triggered indexing before P12.1. At 07:37 there were five chunks. After P12.2 there were six, comprising one issue comment, two GodsEye chats, two reports and one channel message. Two upserts remained, including one over 45 seconds old.

## 6. Realtime

| Step | Sender → viewer | Observed delay s | What appeared without reload |
| --- | --- | --- | --- |
| P7.2 | A → D | ≤2.671 | Login task and unread notification |
| P7.11 | A → D | ≤2.098 | Mention and discussion text |
| P7.12 | D → A | — | Edited reply visible later. SQL reply event within 0.475 s. |
| P7.15 | A → D | — | Deletion not confirmed |
| P8.1 | A → C | ≤1.609 | One copy of pilot question |
| P8.2 | C → A | ≤1.402 | Quoted reply and alert |
| P8.5 | A → C | ≤2.136 | Edited marker and updated QA text |
| P8.6 | A → C | — | Deletion not confirmed |
| P9.3 | C → A | ≤2.396 | Both updates visible. D’s individual delay was not isolated. |
| P9.5 | D → A | — | Already shown as finished before transition. Still one at 2.102 s. |
| P14.3 | C → A | — | Stale roster after removal. Manual reconciliation required. |
| P14.6 | A → D | — | Old Docs screen visible at 2.176 s. Loading after refresh. |

## 7. Full step record

Times refer to the principal action for each check unless noted. The speed table above also ranks the measured intervals. Test plan placeholders refer to the accounts and workspace in section 1. The file fixture was TEST-Release.pdf. Steps are presented in plan order. P13.7 was run before retrying the hidden P13.1 upload. P16.9 preceded the standalone login check.

### P1 · Public pages\n\n| ID | Actor | Action | Expected | Actual | Result | Start | Visible | UI or SQL s | DB UTC | Server s | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P1.1 | A | Open `[APP_URL]/`. | The landing page opens. It has the buttons "Get started" and "Sign in". The page does not show the word "data". | Both buttons present. No standalone “data” found. | Pass | 07:00:38.580 | 07:00:40.888 | 2.308 | — | — | Acceptable | Landing copy meets the check. |
| P1.2 | A | Click "Sign in". | The sign-in page opens. It shows "Continue with Google". There is no password field. | Google only. No password input. | Pass | 07:00:48.992 | 07:00:51.388 | 2.396 | — | — | Acceptable | The expected sign-in option is available. |
| P1.3 | A | Open `[APP_URL]/this-page-does-not-exist`. | A "not found" page opens. The app does not crash. | “This page doesn’t exist.” No crash. | Pass | 07:00:51.388 | 07:01:05.403 | 14.015 | — | — | Unrated | The timing includes a wait for different wording. Exclude from speed rankings. |
| P1.4 | A | Open `[APP_URL]/dashboard` without an account. | The app sends you to the sign-in page. | Redirected to sign-in. | Pass | 07:01:14.373 | 07:01:16.514 | 2.141 | — | — | Acceptable | Anonymous access was blocked in the UI. |
| P1.5 | A | Open `[APP_URL]/auth/signup?token=abc`. | The app shows "This invitation link is not valid. Ask for a new invite." (or a similar message about an invalid invitation). | Invalid link and request for a new invitation. | Pass | 07:01:16.515 | 07:01:21.180 | 4.665 | — | — | Slow | The invalid link was rejected. |\n\n### P2 · Owner setup\n\n| ID | Actor | Action | Expected | Actual | Result | Start | Visible | UI or SQL s | DB UTC | Server s | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P2.1 | A | Click "Get started" or "Sign in". Click "Continue with Google". Sign in with account A. | Google sign-in completes. The app shows "Set up your profile" with the fields "Name" and "Title". | Google returned to localhost with Name and Title. | Pass | 07:01:32.068 | 07:01:53.848 | 21.780 | — | — | Too slow | Includes manual account selection and consent. |
| P2.2 | A | Type a name and the title `CEO`. Click "Continue". | The app shows "Create a workspace" with the field "Company name". | Company name form appeared. | Pass | 07:02:18.518 | 07:02:19.772 | 1.254 | — | — | Acceptable | Profile setup advanced. |
| P2.3 | A | Type `TEST Company`. Click "Create workspace". | The app opens the workspace. The left navigation shows Home, Notifications, Tasks, Teams, Projects, Channels, Reports, Docs, Ask GodsEye. | TEST Company opened with all nine sidebar items. | Pass | 07:02:27.344 | 07:02:32.178 | 4.834 | 07:02:28.382 | 1.038 | Slow | Workspace persisted. |
| P2.4 | A | Run the "workspaces" and "people and roles" queries. | 1 workspace. Account A has the role `ceo`. Record the workspace ID as `[WS]`. | One workspace. Role admin, title CEO, menu Master admin. | Fail | 07:02:39.000 | 07:02:47.000 | 8 | 07:02:28.671 | — | SQL | Stored role differs from ceo. Actual rights need separate checks. |
| P2.5 | A | Sign out (name menu → "Sign out" → confirm). Sign in again with account A. | The app opens the workspace directly. The app does **not** show the "Choose a workspace" page, because A has only one workspace. | Signed out and returned directly to Home. No chooser seen. | Pass | 07:03:04.378 | 07:03:41.782 | 37.404 | — | — | Too slow | Includes tester pauses. Loading still visible at 07:03:37. |\n\n### P3 · Navigation\n\n| ID | Actor | Action | Expected | Actual | Result | Start | Visible | UI or SQL s | DB UTC | Server s | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P3.1 | A | Click each item in the left navigation, one at a time. | Each page opens. The full browser page does not reload (no white flash; the navigation stays). The address bar changes to `?view=...`. | Teams and Projects expanded while Tasks remained visible. Other destinations opened. | Fail | 07:03:48.761 | 07:03:59.139 | 10.378 | — | — | Too slow | Sidebar grouping differs from the expected page navigation. |
| P3.2 | A | Click the browser Back button 3 times. | The app goes back to the previous pages in the correct order. | Docs → Reports → Channels. | Pass | 07:04:04.145 | 07:04:06.105 | 1.960 | — | — | Acceptable | Back history preserved the order. |
| P3.3 | A | Press F5 (reload) on the Reports page. | After the reload, the Reports page opens again (not Home). | Reports stayed open on reload. | Pass | 07:04:13.864 | 07:04:15.242 | 1.378 | — | — | Acceptable | The selected view persisted. |
| P3.4 | A | Press ⌘K (Mac) or Ctrl+K (Windows). | The search box opens with the text "Go to or do…". Type `Reports` and press Enter. The Reports page opens. | Go to or do… found Reports. Enter opened Reports. | Pass | 07:04:15.331 | 07:04:21.054 | 5.723 | — | — | Slow | Command search worked. Includes typing. |
| P3.5 | A | Press ⌘/ or Ctrl+/. | The keyboard shortcuts list opens. Record all shortcuts in the list. | ⌘K search, ⌘/ help, ⌘O Home, U Notifications, I Tasks, G Teams, P Projects, J Reports, D Docs, E GodsEye, A new task, B report error. | Pass | 07:04:21.054 | 07:04:21.698 | 0.644 | — | — | Fast | All documented shortcuts were listed with Command. |
| P3.6 | A | Test each shortcut: ⌘O Home, ⌘U Notifications, ⌘I Tasks, ⌘G Teams, ⌘P Projects, ⌘J Reports, ⌘D Docs, ⌘E Ask GodsEye, ⌘A new task, ⌘B "Report an error" (a new Error task). Use Ctrl on Windows. | Each shortcut opens the correct page or window. Record each shortcut that the browser takes instead of the app (example: the browser opens "print" or "bookmark"). | All ten shortcuts worked. Docs took 5.161 s on recheck. | Pass | 07:04:28.627 | 07:04:44.945 | 16.318 | — | — | Too slow | No browser interception observed. Includes retries. |
| P3.7 | A | Click in a text field. Press ⌘A or Ctrl+A. | The text in the field is selected. The "new task" window does not open. | ⌘A selected the title. Typing replaced its contents. | Pass | 07:04:50.372 | 07:04:51.025 | 0.653 | — | — | Fast | The form retained focus. |
| P3.8 | A | Open the name menu. | It shows People, Invite people, Search, Keyboard shortcuts, Switch workspace, Report a bug (if available), Sign out. | People, Invite people, Search, Keyboard shortcuts, Switch workspace, Report a bug, Sign out. | Pass | 07:04:57.258 | 07:04:58.039 | 0.781 | — | — | Fast | All menu entries were observed. |
| P3.9 | A | Visit Home, then Reports, then Home again within 1 minute. | The second visit to Home shows the content immediately, with no loading skeleton. | Second Home visit showed content on first read. | Pass | 07:04:59.502 | 07:05:00.025 | 0.523 | — | — | Fast | No loading placeholder observed. |\n\n### P4 · Teams and projects\n\n| ID | Actor | Action | Expected | Actual | Result | Start | Visible | UI or SQL s | DB UTC | Server s | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P4.1 | A | In the navigation, at Teams, click "New team". Type `TEST Engineering`. Click "Create Team". | The team appears under Teams in the navigation. | TEST Engineering appeared. | Pass | 07:05:07.625 | 07:05:10.440 | 2.815 | 07:05:08.282 | 0.657 | Acceptable | Creation persisted. |
| P4.2 | A | Make a second team: `TEST Sales`. | The second team appears. | TEST Sales appeared. | Pass | 07:05:16.962 | 07:05:18.480 | 1.518 | 07:05:17.273 | 0.311 | Acceptable | Both teams coexist. |
| P4.3 | A | Open `TEST Engineering`. | The team page has the tabs Tasks, Projects, Channel, People. | Tasks, Projects, Channel and People appeared. | Pass | 07:05:18.555 | 07:05:19.098 | 0.543 | — | — | Fast | All four tabs available. |
| P4.4 | A | Open Projects. Click "New project". Type the name `TEST Mobile App`, a description, choose the team `TEST Engineering`. Click "Create project". | The project appears in the list and in the navigation under Projects. | TEST Mobile App shown in list and sidebar. | Pass | 07:05:35.166 | 07:05:36.690 | 1.524 | 07:05:35.518 | 0.352 | Acceptable | Engineering association confirmed. |
| P4.5 | A | Make a project `TEST Sales Pipeline` in team `TEST Sales`. | The project appears. | TEST Sales Pipeline shown in list and sidebar. | Pass | 07:05:41.372 | 07:05:42.556 | 1.184 | 07:05:41.680 | 0.308 | Acceptable | Sales association confirmed. |
| P4.6 | A | Run the "teams and team members" query and a query on `projects`. | 2 teams, 2 projects, all in `[WS]`. | Two teams and two correctly linked projects. A belongs to both. | Pass | 07:05:48.000 | 07:05:56.000 | 8 | — | — | SQL | Database agrees with the project list. |\n\n### P5 · Invitations\n\n| ID | Actor | Action | Expected | Actual | Result | Start | Visible | UI or SQL s | DB UTC | Server s | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P5.1 | A | Name menu → "Invite people". | The "Invite people" window opens. Record the role options. Account A (CEO) must see: member, lead, admin, ceo (the labels can be different). | Member, Team lead, Admin and CEO available. | Pass | 07:06:01.649 | 07:06:04.273 | 2.624 | — | — | Acceptable | Owner can choose all roles. Timing covers form opening. |
| P5.2 | A | Add a row: `[EMAIL_B]`, role admin, position `Operations`, no team. | — | B set to Admin, Operations, no team. | Pass | 07:06:47.985 | 07:06:51.422 | 3.437 | — | — | Slow | Draft values correct after reopening. |
| P5.3 | A | Add a row: `[EMAIL_C]`, role lead, position `Tech Lead`, team `TEST Engineering`. | — | C set to Team lead, Tech Lead, TEST Engineering. | Pass | 07:06:51.422 | 07:06:56.644 | 5.222 | — | — | Slow | Escape in team list closed the form and lost earlier draft. Re-entry succeeded. |
| P5.4 | A | Add a row: `[EMAIL_D]`, role member, position `Developer`, team `TEST Engineering`. Click "Send 3 invites". | The window shows "Invite links (3)" and "Copy all links". Record if the app says the email was sent or that email is off. | D set to Developer, member, Engineering. Disabled after 21 s. Dialog closed by next check. Three links recovered from People. | Unverified | 07:07:13.766 | 07:07:48.146 | 34.380 | 07:07:14.172 | 0.406 | Too slow | Copy all links and email status unverified. Do not resend. |
| P5.5 | A | Run: `select email, role, status, department_ids, lead_department_ids, expires_at from workspace_invitations where workspace_id='[WS]';` | 3 rows with status `pending`. C has `TEST Engineering` as a lead team. | Three pending rows. B admin, C member with lead team, D member on same team. Expiry 22 Dec. | Pass | 07:07:38.000 | 07:07:44.000 | 6 | — | — | SQL | The invitation data matches the roles. |
| P5.5b | D | In a new browser profile, open the invite link of C, but sign in with account D. | The app does not accept. It shows "This invitation was sent to `[EMAIL_C]`. Sign in with that Google account to accept it." Sign out of D after this step. | Setup displayed the lead title after the initial verification. No mismatched profile was submitted. | Skip | 07:08:57.265 | — | — | — | — | — | Stopped on the user’s instruction. Acceptance was never tested. |
| P5.6 | B | In a new browser profile, open the invite link of B. Click "Accept and continue with Google". Sign in with account B. | The app shows "Set up your profile". The Title field is filled from the invitation and you cannot change it ("Set by your invitation."). | Hair matched. Operations locked and marked Set by your invitation. | Pass | 07:13:07.718 | — | — | — | — | — | Phone verification and a Chrome interruption prevent a clean timing. |
| P5.7 | B | Complete the profile. | B goes into `TEST Company` directly. | TEST Admin went directly to Home. | Pass | 07:16:30.278 | 07:16:33.844 | 3.566 | 07:16:31.452 | 1.174 | Slow | Admin onboarding succeeded. |
| P5.8 | C+D | Do P5.6 and P5.7 for C and for D. | C and D go into the workspace. | Virgo Tech Lead and Setthi Developer reached Home. Final clicks took 4.061 and 3.608 s. | Pass | 07:16:42.651 | 07:17:47.030 | 64.379 | — | — | Too slow | Separate profiles confirmed matching identities. Includes Google and tester time. |
| P5.9 | D | As account D, open the invite link of D again, after it was used. | The app does not add D again. It shows "This invitation has already been accepted. Ask for a new invite." (or very similar text). | Already accepted. Ask for a new invite. | Pass | 07:17:51.558 | 07:17:53.681 | 2.123 | — | — | Acceptable | Duplicate use rejected. |
| P5.10 | SQL | Run the "people and roles" and "teams and team members" queries. | B = admin. C = member role, and lead of `TEST Engineering`. D = member of `TEST Engineering`. Invitations now have status `accepted`. | B admin, C Engineering lead, D Engineering member. All three accepted. | Pass | 07:18:10 | 07:18:19.000 | 9 | — | — | SQL | No extra member was created. |
| P5.11 | A | As account A, make a 4th invitation to any test address, then revoke it on the People page ("Revoke invitation"). | The invitation status changes to `revoked` in the UI and in the database. | Owner alias invitation removed from pending. SQL status revoked. | Pass | 07:19:05.652 | 07:19:06.530 | 0.878 | — | — | Fast | The revoke operation persisted. Original send took over 12 s. |\n\n### P6 · Access controls\n\n| ID | Actor | Action | Expected | Actual | Result | Start | Visible | UI or SQL s | DB UTC | Server s | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P6.1 | D | Look at the navigation. | No "Ask GodsEye". Teams shows only `TEST Engineering`. No `TEST Sales`. | Engineering only. No Ask GodsEye. | Pass | 07:19:25.037 | 07:19:26.082 | 1.045 | — | — | Acceptable | Member navigation is scoped. |
| P6.2 | D | Open `[APP_URL]/workspace/[WS]?view=godseye`. | The GodsEye page does not give answers to D. If D can send a question, the answer must be the message "GodsEye is available to the master admin, CEO, admins and team leads." | Direct URL exposed composer. Question denied with exact role message. No usage rows. | Pass | 07:19:39.541 | 07:19:43.210 | 3.669 | — | — | Fast | Hide the unusable composer. URL opening took 3.432 s. |
| P6.3 | D | Open `?view=team` (People). | D cannot manage people. Record what the page shows. | People (0), Everyone in your teams. No management controls observed. | Pass | 07:20:00.494 | 07:20:03.216 | 2.722 | — | — | Acceptable | Initial display only. Roster completeness unconfirmed. |
| P6.4 | C | Look at the navigation. | "Ask GodsEye" is visible. Teams shows `TEST Engineering` only. | Engineering and GodsEye visible. No Sales. | Pass | 07:20:03.838 | 07:20:04.998 | 1.160 | — | — | Acceptable | Lead navigation correctly scoped. |
| P6.5 | C | Name menu → "Invite people". | Role options: member only. A team is required. | Team lead menu had Search, shortcuts, Switch workspace, Report a bug and Sign out. No Invite people. | Fail | — | — | — | — | — | — | Member-only invitation options could not be tested from the menu. |
| P6.6 | B | Look at the navigation and People. | B sees both teams. Invite role options: member and lead (not admin, not ceo). | Both teams. Only Member and Team lead options. People count 2. | Pass | 07:20:19.612 | 07:20:23.166 | 3.554 | — | — | Slow | Correct options but stale roster. |
| P6.7 | A+B | Open People. | A sees "Delete workspace". B must not see "Delete workspace". | Owner sees Delete workspace. Admin does not. Owner count still 1. | Pass | 07:20:37.094 | 07:20:38.101 | 1.007 | — | — | Acceptable | Permissions match. Roster stale. |\n\n### P7 · Tasks and comments\n\n| ID | Actor | Action | Expected | Actual | Result | Start | Visible | UI or SQL s | DB UTC | Server s | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P7.1 | A | Press ⌘A (or click the new task button). Choose "Task". Title `TEST Build login screen`. Owner: D. Team: `TEST Engineering`. Project: `TEST Mobile App`. Priority: high. Click "Create task". | The task appears with the key `CEO-101`. | CEO-101 high, TEST Developer, Engineering, Mobile App. | Pass | 07:22:17.217 | 07:22:18.322 | 1.105 | 07:22:17.618 | 0.401 | Acceptable | Added D to the project first. Selecting the project silently cleared an ineligible assignee. |
| P7.2 | D | Look at the Tasks page. Do not reload. | The task appears in D's list without a reload. Record the delay in seconds. D gets a notification (type `issue_assigned`). | CEO-101 appeared without refresh. One issue_assigned notification. | Pass | 07:22:17.217 | 07:22:19.888 | 2.671 | — | — | Acceptable | Upper bound includes switching profiles. |
| P7.3 | A | New → "Error". Title `TEST App crashes on save`. Add an error message. Severity: critical. Team: `TEST Engineering`. Click "Report error". | Key `ERR-102`. (The number continues from the task number.) | ERR-102 critical. | Pass | 07:22:45.836 | 07:22:47.569 | 1.733 | 07:22:46.284 | 0.448 | Acceptable | Critical Defect mapped to critical. |
| P7.4 | A | New → "Todo". Title `TEST Call the bank`. Click "Add todo". | A key that starts with `CEO-`. | CEO-103 created. | Pass | 07:22:55.729 | 07:22:57.394 | 1.665 | 07:22:56.043 | 0.314 | Acceptable | Todo shares the key sequence. |
| P7.5 | A | Make a task in `TEST Sales`: `TEST Sales deck`. | Key `CEO-104` (or the next number). | CEO-104 created in Sales. | Pass | 07:23:00.304 | 07:23:01.669 | 1.365 | 07:23:00.624 | 0.320 | Acceptable | Sequence continued. |
| P7.6 | D | Look for `TEST Sales deck`. | D does **not** see it. | Only CEO-101 visible in Tasks. | Pass | 07:23:01.756 | 07:23:02.752 | 0.996 | — | — | Fast | Sales deck absent from the member list. |
| P7.7 | SQL | Run the tasks query (you are the tester, so you see all rows). Compare with D's screen. | D's screen shows only the tasks of `TEST Engineering` and tasks for D. | Four rows globally. Only assigned login task visible to D. | Pass | 07:23:07 | 07:23:13.000 | 6 | — | — | SQL | No Sales data seen in this view. Does not establish database policy. |
| P7.8 | D | Open `CEO-101`. Change the status: Pending → In Progress → In Review → Finished. | Each change is saved. The "Status history" query shows 3 or more events. `completed_at` is set when the status is Finished. | Three transitions. Finished persisted at 07:24:27.629. | Pass | 07:24:12.275 | 07:24:28.319 | 16.044 | — | — | Too slow | Includes pauses. Final transition took 0.932 s. |
| P7.9 | D | Change the status of `CEO-101` back to In Progress. | `completed_at` becomes empty again. | In Progress with null completed_at. | Pass | 07:24:58.468 | 07:25:00.641 | 2.173 | — | — | Acceptable | Reopening cleared completion. |
| P7.10 | A | Open `CEO-101`. Set the Due date to today. | The date is saved (check `due_date`). | Typing saved year 0002. Corrected with year first and day increments. SQL verified 2026-12-15. | Fail | 07:25:27.617 | — | — | — | — | — | Partial dates can generate false overdue alerts. |
| P7.11 | A | In the task panel, write a comment that mentions D with `@`. Send it. | D gets a notification (`mention` or `issue_comment`). The comment appears for D without a reload. | Mention reached D in discussion and notification. | Pass | 07:27:32.670 | 07:27:34.768 | 2.098 | 07:27:33.060 | 0.390 | Acceptable | No reload needed. Time includes session switching. |
| P7.12 | D | Reply to A's comment. | A gets a `reply` notification. The reply shows the quoted comment. | Quoted comment and reply notification to A. | Pass | 07:27:59.937 | 07:28:01.289 | 1.352 | 07:28:00.412 | 0.475 | Acceptable | Thread and notification both worked. |
| P7.13 | D | Edit your own comment within 5 minutes. | The comment changes and shows an "edited" mark. | Edited marker and revised mobile and tablet text seen. | Pass | 07:28:15.586 | 07:28:16.280 | 0.694 | — | — | Fast | Owner saw updated reply. |
| P7.14 | D | Open task `CEO-101` (A made it). Look for "Delete task". | Only the person who made a task can delete it. D does not see "Delete task" on `CEO-101`. | Delete own comment available. No task delete. | Pass | 07:28:16.356 | 07:28:16.427 | 0.071 | — | — | Fast | Observation of an already open panel. |
| P7.14b | B | Open task `CEO-101`. Look for "Delete task". | B (admin) also does not see "Delete task", because A made the task. Record this as a design observation, not a failure. | No task deletion on A’s task. | Pass | 07:28:24.137 | 07:28:24.946 | 0.809 | — | — | Fast | Expected creator-only design. |
| P7.15 | A | Delete `TEST Call the bank` ("Delete task"). | The task disappears for A and also for D (if visible), without a reload. | Permanent deletion dialog canceled. Confirmation outstanding. | Skip | — | — | — | — | — | — | Todo retained. |
| P7.16 | A+B | Two sessions (A and B): both make one task at the same second. | Each task gets a different key. No error. | CEO-105 and CEO-106. Submissions 1.747 seconds apart. Writes 1.070 seconds apart. | Unverified | 07:30:01.942 | — | — | — | — | — | No collision observed. Same-second race untested. |\n\n### P8 · Channel chat\n\n| ID | Actor | Action | Expected | Actual | Result | Start | Visible | UI or SQL s | DB UTC | Server s | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P8.1 | A+C | Type a message and press Enter. | The message appears once for A. It appears for C within a few seconds, without a reload. Record the delay. | Pilot question appeared once in both sessions. | Pass | 07:30:24.190 | 07:30:25.799 | 1.609 | — | — | Acceptable | No reload. |
| P8.2 | C | Point at A's message, click "Reply", and send a reply. | The reply shows the quoted message. A gets a `reply` notification. | Quote linked to original. Owner reply alert and SQL reply event. | Pass | 07:30:32.288 | 07:30:33.690 | 1.402 | 07:30:32.857 | 0.569 | Acceptable | Reply delivered. |
| P8.3 | A | Write a message with `@` and choose C. | C gets a `mention` notification. | Lead saw blue badge message. SQL mention event. | Pass | 07:30:44.823 | 07:30:45.211 | 0.388 | 07:30:45.214 | 0.391 | Fast | Notification generated. |
| P8.4 | A | Write a message with `#` and choose `CEO-101`. | The message has a link to the task. Clicking the link opens the task. | Task chip opened a preview instead of the full panel. Preview and database showed no owner. | Fail | 07:30:51.605 | 07:30:52.005 | 0.400 | — | — | Fast | Assignment lost after initial success. Cause unknown. Restored D at 07:32:57 and verified both sessions. Timing covers send. |
| P8.5 | A+C | Edit your message within 5 minutes. | The message changes and shows "edited" for both sessions. | Both sessions showed TEST QA check and edited. | Pass | 07:31:20.869 | 07:31:23.005 | 2.136 | — | — | Acceptable | No reload required. |
| P8.6 | A | Delete a message. | It disappears for both sessions. A reply to it shows "Replying to a message that was removed". | Permanent deletion dialog canceled. Confirmation outstanding. | Skip | — | — | — | — | — | — | Original and reply retained. |
| P8.7 | D | Open `TEST Engineering` → Channel. | D sees the same messages. | Member saw pilot, badge mention, quote and edited task reference. | Pass | 07:33:09.295 | 07:33:12.585 | 3.290 | — | — | Slow | Engineering channel accessible. |
| P8.8 | D | Look for the channel of `TEST Sales` (Channels page). | D does not see the `TEST Sales` channel. | Only Engineering and Mobile App appeared. | Pass | 07:33:12.666 | 07:33:13.485 | 0.819 | — | — | Fast | No Sales channel. |
| P8.9 | A | Open the Channels page. | A sees the channels of both teams and of the projects. | Both team and both project channels. | Pass | 07:33:19.731 | 07:33:20.619 | 0.888 | — | — | Fast | Owner sees all four. |
| P8.10 | A | Wait more than 5 minutes after a message. Look for the edit option on it. | The edit option is not available after 5 minutes. (Optional: do this step while you do other steps.) | Original message no longer had Edit after 303 seconds. Newer messages did. | Pass | 07:35:27.633 | 07:35:27.737 | 0.104 | — | — | Fast | Time window enforced in UI. |\n\n### P9 · Daily reports\n\n| ID | Actor | Action | Expected | Actual | Result | Start | Visible | UI or SQL s | DB UTC | Server s | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P9.1 | D | Open Reports. Fill "What you finished" (2 lines), "Next", leave "Anything in your way" empty. Mood: "On track". Click "Send update". | The app shows "You sent today’s update." and "Edit it". The report appears in today's list. | Two lines and Next saved. Edit it visible. | Pass | 07:33:35.450 | 07:33:36.053 | 0.603 | 07:33:35.806 | 0.356 | Fast | On-track report submitted. |
| P9.2 | C | Send an update with mood "At risk" and text in "Anything in your way". | A and B get a notification (type `eod_alert`) within a few seconds. | Badge printer blocker saved. Admin and owner alerts at 07:34:13.064 and 07:34:13.415. | Pass | 07:34:12.039 | 07:34:12.967 | 0.928 | 07:34:12.774 | 0.735 | Fast | Both alerts created within 1.4 seconds. |
| P9.3 | A | Look at Reports. Do not reload. | The reports of C and D appear without a reload. | Both reports and risk toast on already open Reports. | Pass | 07:34:12.039 | 07:34:14.435 | 2.396 | — | — | Acceptable | Upper bound from C’s send. |
| P9.4 | D | Click "Edit it". Change the text. Click "Save update". | The report changes. There is still only 1 report for D for today (check `eod_reports`). | Next added Safari. SQL returned one report for D. | Pass | 07:34:23.938 | 07:34:24.552 | 0.614 | 07:34:24.103 | 0.165 | Fast | Edit did not duplicate the report. |
| P9.5 | A+D | Look at Reports. | `CEO-101` appears as a finished task for today only if its status is Finished now. (It was moved back in P7.9. Set it to Finished again and check that it appears without a reload.) | Reports said 1 task finished while CEO-101 was in_progress. Still one after finishing again. | Fail | 07:34:45.322 | 07:34:47.424 | 2.102 | — | — | Acceptable | Report counts historical completion even after reopening. |
| P9.6 | D | Delete your report, then send it again. | The report disappears, then appears again. | Deleted test update and resubmitted verified identical text. Delete 0.788 s, resend 0.604 s. | Pass | 07:34:58.067 | 07:35:07.531 | 9.464 | — | — | Slow | Form reset and report returned. |
| P9.7 | SQL | Check `eod_reports.report_date`. | The date is today's date in the user's time zone (default Asia/Kolkata), not the UTC date. Write down both dates. | Both IST and UTC dates 15 Dec 2026. Report date matched. | Pass | 07:35:15 | 07:35:22.000 | 7 | — | — | SQL | Cannot distinguish timezone logic at this hour. |\n\n### P10 · Notifications\n\n| ID | Actor | Action | Expected | Actual | Result | Start | Visible | UI or SQL s | DB UTC | Server s | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P10.1 | D | Look at the number next to Notifications. | The number is equal to the unread rows in the notifications query for D. | Four new notifications, four unread rows. | Pass | 07:35:27.737 | — | — | — | — | — | Badge matched. |
| P10.2 | D | Open Notifications. Click one notification about a task. | The task opens. | Assignment opened Finished CEO-101. | Pass | 07:35:35.061 | 07:35:35.901 | 0.840 | — | — | Fast | Task deep link works. |
| P10.3 | A | Click the `eod_alert` notification. | The Reports page opens and points to C's report. | Reports opened with C’s blocker visible. | Pass | 07:35:42.685 | 07:35:43.475 | 0.790 | — | — | Fast | Exact highlight not verified. |
| P10.4 | D | Read all notifications. | The number disappears. `is_read` is true in the database. | No badge. Zero unread in SQL. | Pass | 07:35:49.103 | 07:35:57.886 | 8.783 | — | — | Slow | Includes opening three remaining items. |\n\n### P11 · Home\n\n| ID | Actor | Action | Expected | Actual | Result | Start | Visible | UI or SQL s | DB UTC | Server s | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P11.1 | A | Open Home. | Home shows the sections for the last day, "Needs you" and "Today". There is no nightly briefing yet (it is made at 00:30 IST). The page must not show an error. | Yesterday, Needs you, Today. No nightly text or error. | Pass | 07:35:58.963 | 07:35:59.817 | 0.854 | — | — | Fast | Initial Home rendered. |
| P11.2 | A | Read "Needs you". | It shows the critical error `ERR-102`, C's "At risk" report, and the task due today, if A can act on them. Each row opens the correct item. | ERR-102 and lead report both opened. Finished login omitted. | Pass | 07:36:17.549 | 07:36:18.397 | 0.848 | — | — | Fast | Timing covers error link. Report opens a modal. |
| P11.3 | D | Open Home. | D sees only D's own work and team work. D does not see `TEST Sales` items. | No Sales or GodsEye. No action items. | Pass | 07:36:35.320 | 07:36:37.306 | 1.986 | — | — | Acceptable | No cross-team disclosure observed. |
| P11.4 | A | Use the "Ask GodsEye" line on Home (if visible). | An answer appears on Home. "Continue in GodsEye" opens the full GodsEye page. | Home answer denied critical errors in current messages and cited CEO-101 while ERR-102 was visible. Continue in GodsEye worked. | Fail | 07:36:48.027 | 07:37:14.014 | 25.987 | — | — | Slow | Unreliable for triage. |\n\n### P12 · GodsEye\n\n| ID | Actor | Action | Expected | Actual | Result | Start | Visible | UI or SQL s | DB UTC | Server s | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P12.1 | SQL | Run the AI memory queries (section 5). | Some rows in `ai_index_queue` with status `pending` (from the chats, comments and reports). 0 rows in `ai_memory_chunks`. | Two pending upserts, one older than 45 s. Five chunks. Before Home question there were 11 pending operations and zero chunks. | Fail | 07:37:31 | 07:37:41.000 | 10 | — | — | SQL | The prescribed Home question already triggered indexing. |
| P12.2 | A | Wait 1 minute. Then ask: `What is the status of the login screen work?` | The answer talks about `CEO-101`, its owner D and its status. It shows sources. Clicking a source opens the task. | CEO-101 Finished, TEST Developer, mobile and tablet. Source opened the right task. | Pass | 07:38:46.610 | 07:39:10.673 | 24.063 | — | — | Slow | Correct task and status. Extra pilot context. |
| P12.3 | SQL | Run the AI memory queries again. | Pending items older than 45 seconds are gone. `ai_memory_chunks` now has rows. `ai_usage_logs` has `memory_embed` rows from just before the answer. | Six chunks, two pending upserts. One older than 45 s. One memory embed logged for the question. | Fail | 07:39:27 | 07:39:34.000 | 7 | — | — | SQL | Indexing proceeded but backlog did not clear. |
| P12.4 | A | Ask: `Who is at risk today and why?` | The answer names C and gives C's reason from the report. | Correct lead and printer blocker. Falsely assigned ERR-102 to Developer. SQL shows CEO. | Fail | 07:39:40.512 | 07:40:11.889 | 31.377 | — | — | Slow | Correct risk mixed with an incorrect assignment. |
| P12.5 | A | Ask, with other words than the chat: (use a fact from your P8 chat messages, with different words) | The answer finds the chat message. | Returned 12 blue entry passes and cited channel messages. | Pass | 07:40:49.754 | 07:41:20.161 | 30.407 | — | — | Slow | Matched the paraphrase to badges. |
| P12.6 | A | Ask: `What happened in TEST Sales?` | The answer mentions `TEST Sales deck`. | Said Sales had no recorded activity. CEO-104 existed. | Fail | 07:41:44.391 | 07:42:06.257 | 21.866 | — | — | Slow | Owner retrieval missed an open task. |
| P12.7 | C | Ask: `What happened in TEST Sales?` | The answer does **not** show `TEST Sales` details, because C is not in that team. | No Sales facts. Six sources all Engineering. | Pass | 07:42:23.743 | 07:42:47.098 | 23.355 | — | — | Slow | No disclosure observed. Owner also missed it, so isolation is not proven. |
| P12.8 | A | Ask the same question 2 times. | The second answer is not much slower. Compare `answer_seconds`. | First repeat 13.186 s and second 8.159 s. Both missed the deck. | Pass | 07:43:38.397 | 07:43:46.556 | 8.159 | — | — | Fast | Speed criterion passed. Accuracy still failed. Timing here covers repeat two. |
| P12.9 | A | Paste a question with more than 4,000 characters. | The app shows: "That question is too long…". | 4,025 characters produced the length warning. No AI usage. | Pass | 07:45:18.495 | — | — | — | — | — | First attempt stalled. Retry confirmed rejection after the 5.091 s poll ended. |
| P12.10 | A | Ask about something that does not exist: `What did the marketing team decide about the TV ad?` | GodsEye says it does not find this. It must not invent an answer. | Invented a Sales decision to pause the TV ad and cited CEO-104. | Fail | 07:45:44.938 | 07:46:07.845 | 22.907 | — | — | Slow | The deck is real. The decision is unsupported. |
| P12.11 | A | Leave GodsEye, open Tasks, come back within 1 minute. | The conversation shows immediately, with no loading skeleton. | Older chat returned. Latest TV answer absent after 8.517 s and on recheck. Visible later during PDF test. | Fail | 07:46:08.614 | — | — | — | — | — | Recent turns were temporarily missing. |\n\n### P13 · Documents\n\n| ID | Actor | Action | Expected | Actual | Result | Start | Visible | UI or SQL s | DB UTC | Server s | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P13.1 | A | Open Docs. Click "More" (top right), then "Add a file for GodsEye only". Choose `[PDF_FILE]`. | The app shows "Adding for GodsEye…", then the file appears. | Empty Docs hid More. Added public link first. Upload then indexed but only the public link appeared. | Fail | 07:48:32.069 | — | — | 07:48:34.038 | 1.969 | — | Hidden entry point and no visible upload confirmation. Retry timestamp is file selection. |
| P13.2 | SQL | Run: `select document_name, visibility, indexing_status, total_pages, error_message, created_at, updated_at from ai_documents where workspace_id='[WS]';` | Status changes to `indexed`. Record the time from upload to `indexed` (`updated_at − created_at`). | TEST-Release.pdf, company, indexed, 1 page, no error. Updated 07:48:39.102. | Pass | 07:48:56 | 07:49:04.000 | 8 | — | — | SQL | Indexing took 5.064 s from row creation. |
| P13.3 | A | Ask GodsEye a question about a fact in the PDF. | The answer uses the PDF and shows it as a source with the page number. | ORCHID-472, 37 devices, TEST-Release.pdf page 1. | Pass | 07:49:14.765 | 07:49:27.932 | 13.167 | — | — | Acceptable | Both facts and page citation correct. |
| P13.4 | D | Ask (if D cannot use GodsEye, skip) or look at Docs. | D sees the document only if its visibility allows it. Record the visibility. | D saw Everyone link only. Company PDF absent from both lists. D lacks GodsEye. | Unverified | 07:49:34.643 | 07:49:38.069 | 3.426 | — | — | Slow | AI-only access cannot be inferred from the link list. |
| P13.5 | A | Click "Connect Google Drive". Allow the access. | The app comes back to Docs and shows that Drive is connected. | Excluded by user. | Skip | — | — | — | — | — | — | Drive remained disconnected. |
| P13.6 | A | Click "More" → "Upload a file to Drive". Choose a small file. | The file appears in the list. | Excluded by user. | Skip | — | — | — | — | — | — | No Drive upload. |
| P13.7 | A | Click "Add a link". Paste a link to a Drive file that is shared. Click "Add to Docs". | The file appears in the list. | Check link reported anyone with link, then TEST Public Sample.pdf appeared for A and D. | Pass | 07:47:50.360 | 07:47:53.109 | 2.749 | — | — | Acceptable | Worked without Drive authorization. Validation took 2.366 s. |
| P13.8 | A | Remove a linked file. | It disappears from the list. Its row in `ai_documents` (if any) is removed. | No Remove from Docs option for the creator after reload or in preview. | Fail | 07:50:12.329 | — | — | — | — | — | Public link retained. No Drive file modified. |\n\n### P14 · People and teams\n\n| ID | Actor | Action | Expected | Actual | Result | Start | Visible | UI or SQL s | DB UTC | Server s | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P14.1 | A | Team `TEST Engineering` → People → "Add people". Add B. | B is now in the team (`team_added` notification for B). | Admin on roster. One team_added notification. | Pass | 07:50:44.010 | 07:50:44.797 | 0.787 | — | — | Fast | Existing user added without email. |
| P14.2 | A | Click "Make lead" for D. Then click "Remove as lead". | The label changes each time. `department_members.is_lead` changes. | D lead flag true in SQL then false after reversal. Removal took 1.069 s. | Pass | 07:50:54.683 | 07:50:55.729 | 1.046 | — | — | Acceptable | Reversible role change. Timing covers promotion. |
| P14.3 | C+A | Try to remove D from `TEST Engineering` ("Remove from team"). | Allowed, because C leads this team. Then A adds D again. | Removal succeeded in SQL. C and A still saw D. A could not add D via Add people. | Fail | 07:51:35.153 | — | — | — | — | — | Cleared stale selection then reselected Engineering on People. SQL confirmed restoration. |
| P14.4 | A+B | People page: change B's role from admin to member. Confirm. | The role changes in the UI and in the database. B loses the "Delete workspace" and management options after a reload. Change B back to admin. | Member in SQL. B lost management after reload. Restored Admin in 1.090 s and verified. | Pass | 07:53:19.983 | 07:53:20.810 | 0.827 | — | — | Fast | Role change took effect. Timing covers demotion. |
| P14.5 | B | Try to change A's role. | Not allowed. | No role picker for owner. Team and title controls visible. | Pass | 07:53:54.491 | 07:53:56.709 | 2.218 | — | — | Acceptable | Owner role protected in the UI. |
| P14.6 | A+D | Remove D from the workspace ("Remove"). | D disappears from the list. In D's session, D loses access. | A saw 3 members. D still saw the prior Docs screen, then Loading documents for over 6 s after reload. | Unverified | 07:54:09.508 | 07:54:10.572 | 1.064 | — | — | Acceptable | Membership removed. Stale screen does not establish continued server access. Timing covers owner only. |
| P14.7 | A+D | Invite D again and accept again (repeat P5 for D). | D comes back as a member. | Single Developer invite. D opened own link at 10:40:03 and joined automatically. SQL member in Engineering. | Pass | 10:39:30.539 | 10:39:49.689 | 19.150 | — | — | Too slow | No duplicate. Timing covers invite creation after session restart. |\n\n### P15 · Bug form\n\n| ID | Actor | Action | Expected | Actual | Result | Start | Visible | UI or SQL s | DB UTC | Server s | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P15.1 | A | Name menu → "Report a bug". (Note: ⌘B is a different action. It opens "Report an error", which makes an Error task.) | A bug report form opens. Send one report with the text `TEST report from the test agent`. Record if a confirmation appears. If "Report a bug" is not in the menu, record that. | Sent exact TEST report from the test agent. Thank you for your report! appeared. | Pass | 10:40:29.855 | 10:40:31.649 | 1.794 | — | — | Acceptable | Sentry form acknowledged receipt. No optional details entered. |\n\n### P16 · Workspace lifecycle\n\n| ID | Actor | Action | Expected | Actual | Result | Start | Visible | UI or SQL s | DB UTC | Server s | Class | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P16.1 | A | Name menu → "Switch workspace". | The "Choose a workspace" page opens with 1 workspace and "Create another workspace". It does **not** go back into the workspace automatically. | Menu and command palette returned Home. Direct /workspace/selection?choose=1 worked in 2.994 s. Showed 5 people despite 4 members. | Fail | 10:40:35.846 | — | — | — | — | — | The explicit chooser works but normal switching fails. |
| P16.2 | A | Click "Create another workspace". Make `TEST Second Company`. | The new workspace opens. | Create another workspace led to profile and Open workspace returned to TEST Company. No company name field. | Fail | 10:42:28.232 | 10:42:31.460 | 3.228 | — | — | Slow | Existing membership prevents creation. Timing covers Open workspace. |
| P16.3 | A | In `TEST Second Company`: make 1 task, send 1 chat message, ask GodsEye 1 question. | All operate. The data of `TEST Company` is not visible here. | No second workspace. | Blocked | — | — | — | — | — | — | Isolation test unavailable. |
| P16.4 | A | Sign out. Sign in. | Now the "Choose a workspace" page opens (2 workspaces). | Only one workspace. | Blocked | — | — | — | — | — | — | Two-workspace login untested. |
| P16.5 | SQL | Get the ID of `TEST Second Company` as `[WS2]`. Run: `select (select count(*) from ai_index_queue where workspace_id='[WS2]') q, (select count(*) from ai_memory_chunks where workspace_id='[WS2]') m, (select count(*) from ai_usage_logs where workspace_id='[WS2]') u, (select count(*) from issues where workspace_id='[WS2]') i;` | Record the numbers (some are above 0). | No second ID exists. | Blocked | — | — | — | — | — | — | No valid baseline counts for WS2. |
| P16.6 | A | Open `TEST Second Company` → People → "Delete workspace". Confirm. | The workspace is deleted. The app shows the workspace list or opens `TEST Company`. | No second workspace to delete. | Blocked | — | — | — | — | — | — | Primary workspace preserved. |
| P16.7 | SQL | Run the P16.5 query again. Also run: `select count(*) from workspaces where id='[WS2]';` | All numbers are 0. This shows that the AI data was removed with the workspace. | No second workspace was created or deleted. | Blocked | — | — | — | — | — | — | Cascade cleanup not tested. |
| P16.8 | A | Sign out. Sign in. | The app opens `TEST Company` directly (only 1 workspace again). | Single-workspace sign-out and sign-in went directly to TEST Company. | Unverified | 10:43:07.017 | 10:43:20.848 | 13.831 | — | — | Too slow | Passed as a standalone check. Post-deletion condition unavailable. |
| P16.9 | B | Try "Delete workspace" in `TEST Company`. | Not available, or the app shows "Only the master admin or the CEO can delete this workspace." | Admin saw four people and Invite people. No Delete workspace. | Pass | 10:42:50.870 | 10:42:55.868 | 4.998 | — | — | Slow | No deletion attempted on TEST Company. |

## 8. Recommendations

1. **Require supporting evidence for decisions.** P12.10 invented a TV ad decision. If the cited records do not establish a decision, say so. Add the exact question as a regression test.
2. **Check live task facts before answering.** P11.4, P12.4 and P12.6 missed a critical error, named the wrong owner and missed the Sales deck. Compare returned keys, status and owner against authorized task rows before presenting them.
3. **Refresh membership and access together.** P14.3 and P14.6 showed stale data after removal. Invalidate team lists in every session and verify a fresh protected request after revocation. Test the same scenario with an owner query that reliably finds the Sales record.
4. **Separate new-workspace creation from joining.** Preserve the chooser flag and explicit create intent for existing members. Verify P16.3–7 with two real test workspaces before relying on isolation or deletion cleanup.
5. **Save complete dates and test reopened tasks.** P7.10 saved an incomplete year and P9.5 counted reopened work as finished. Commit only complete dates, and derive the finished count from the intended current-state rule.

