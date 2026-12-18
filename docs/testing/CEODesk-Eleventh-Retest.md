# CEODesk · Eleventh retest

18 December 2026 · TEST Company · [Local app](http://localhost:3000/) · Chrome on macOS · UTC

## 1. Summary

**44 Pass / 5 Fail / 3 Unverified** across 52 steps including S0. Hold release sign-off for this scope.  
Word search, spelling, meaning and both privacy checks passed. Author and week filters failed.  
Docs opened correctly. Team-scoped search missed the file. Mentioned in worked. The original developer name was restored.  
GodsEye preserved sources on repeat but included unrelated files after a topic change.  
**Highest risk** — GodsEye gave the wrong calendar date for a pilot and repeated it with citations.

## 2. Results by change

| Change | Result | Steps | Evidence |
| --- | --- | --- | --- |
| N1 Sidebar | Partly works | N1.1–6 | Role differences correct. D could not reach full Projects. |
| N2 Team and project pages | Partly works | N2.1–5 | Tabs, deep link and inline report passed. Master admin missing. |
| N3 Search | Partly works | N3.1–9, N3.11, N5.6 | Both bank queries respected access. New message found by meaning after two minutes. Filters and team document lookup failed. |
| N4 Misses | Works | N3.10 | Anonymous flamingo query visible to A. D lacked People. |
| N5 Home search | Partly works | N4.1–4 | Both launch paths worked. Background pause and reduced motion unverified. |
| N6 Docs | Partly works | N5.1–6 | File, author and empty states correct. C could not open Sales Pipeline. Scoped search missed Y. |
| N7 Mentioned in | Works | N6.1–9 | Four groups, highlights, task switching and privacy passed. Separate channel formatting issue below. |
| N8 Your name | Works | N7.1–5 | Validation, propagation and restoration confirmed. |
| N9 Landing words | Works | N8.1 | Required line present. All three Find checks returned zero. |
| N10 GodsEye follow-ups | Partly works | N9.1–4 | Stable repeats. Pilot date and source relevance failed. |

## 3. Sidebar by position

| Account and position | Visible order, including expanded Projects |
| --- | --- |
| A · Master admin | Search → Home → Notifications → Tasks → My report → Workspace → Company → Projects (TEST Sales Pipeline, TEST Mobile App) → Teams → Docs → Your teams → TEST Engineering (1 new) → TEST Sales → Ask GodsEye → TEST CEO |
| B · Admin | Search → Home → Notifications → Tasks → My report → Workspace → Company → Projects (You’re not on a project yet.) → Teams → Docs → Your teams → TEST Engineering (4 new) → Ask GodsEye → TEST Admin |
| C · Team lead | Search → Home → Notifications → Tasks → My report → Workspace → Company → Projects (You’re not on a project yet.) → Docs → Your teams → TEST Engineering (3 new) → Ask GodsEye → TEST Lead |
| D · Member | Search → Home → Notifications → Tasks → My report → Workspace → Company → Projects (TEST Mobile App) → Docs → Your teams → TEST Engineering → TEST Developer |

New task appeared at the top right for all four accounts. Each team was a single link. Counts reflect the first observations. Chrome profiles were CEODesk (A), Hair (B), Virgo (C) and Setthi (D). All four local tabs were hard-reloaded at 07:06:29.299–07:06:37.690. A stale Chrome accessibility view required a fresh window in the same D profile. No account was signed out.

## 4. Search table

Eng means TEST Engineering. Y means **yolo_training_script.md**. A–D identify names in section 3. A slash separates rows. None means “Nothing matches” for that query. A dash indicates no filter line. Each result starts with its kind. In the first row, each of the five page names has the TEST Engineering prefix.

| Account | Words | Line under box | First five rows or fewer · kind, title and place | Start | Visible | Seconds | Class |
| --- | --- | --- | --- | --- | --- | --- | --- |
| D | test | — | Page ×5 · TEST Engineering tasks, channel, docs, reports, people | 07:11:01.530 | 07:11:02.541 | 1.011 | Fast |
| D | devloper | — | Person D · Eng / Doc Y · Eng (optimizer) | 07:11:29.404 | 07:11:30.404 | 1.000 | Fast |
| D | enginering | — | Team TEST Engineering · 4 people | 07:11:33.209 | 07:11:34.178 | 0.969 | Fast |
| D | finished tasks | Finished tasks | ✓ CEO-101 TEST Build login screen · TEST Mobile App · D | 07:11:37.269 | 07:11:38.263 | 0.994 | Fast |
| D | open errors | Open errors | Bug ERR-102 TEST App crashes on save · Eng · A | 07:11:41.045 | 07:11:42.235 | 1.190 | Fast |
| D | messages this week | Messages this week | None | 07:11:45.057 | 07:11:45.992 | 0.935 | Fast |
| D | messages from lead | Messages with “lead” | Message A · TEST Lead TEST Bring 12 blue badges to Pune · Eng 15 Dec | 07:11:48.838 | 07:11:49.840 | 1.002 | Fast |
| D | reports from last week | Reports last week | None | 07:11:52.845 | 07:11:53.880 | 1.035 | Fast |
| D | my tasks | Your tasks | Page Tasks / ✓ CEO-101 TEST Build login screen · TEST Mobile App · D | 07:11:56.362 | 07:11:57.109 | 0.747 | Fast |
| D | badges | — | Message A · Bring 12 blue badges to Pune · Eng 15 Dec / Report C · badge printer is broken · Eng 16 Dec / Report C · Prepared Pune pilot checklist · Eng 15 Dec | 07:12:05.561 | 07:12:06.244 | 0.683 | Fast |
| D | when is the trip | — | Message C · TEST The pilot starts Friday at 4 PM in Pune · Eng 15 Dec | 07:12:13.830 | 07:12:15.112 | 1.282 | Fast |
| D | machine learning model training | — | Doc Y · Eng (optimizer) | 07:12:17.346 | 07:12:18.486 | 1.140 | Fast |
| D | pizza recipe | — | None | 07:12:20.855 | 07:12:21.949 | 1.094 | Fast |
| D | bank payment | — | None | 07:12:24.068 | 07:12:25.103 | 1.035 | Fast |
| D | call the bank | — | None | 07:12:27.573 | 07:12:28.809 | 1.236 | Fast |
| A | bank payment | — | Task CEO-103 TEST Call the bank · A, no team / Ask GodsEye about “bank payment” | 07:12:32.220 | 07:12:33.170 | 0.950 | Fast |
| A | call the bank | — | Task CEO-103 TEST Call the bank · A, no team / Ask GodsEye about “call the bank” | 07:12:35.940 | 07:12:36.877 | 0.937 | Fast |
| D | documents | Docs | Page Docs | 07:12:47.474 | 07:12:47.895 | 0.421 | Fast |
| D | daily report | Reports with “daily” | Page My report / Report C · badge printer is broken · Eng 16 Dec | 07:12:50.991 | 07:12:51.461 | 0.470 | Fast |
| D | shortcuts | — | Page Keyboard shortcuts / Report D · Reviewed tablet spacing · Eng 15 Dec | 07:12:54.506 | 07:12:54.959 | 0.453 | Fast |
| D | company | — | Page Company channel / Page Switch workspace | 07:12:58.020 | 07:12:58.476 | 0.456 | Fast |
| D | yolo | — | Doc Y · Eng (Section 1) | 07:13:01.521 | 07:13:02.073 | 0.552 | Fast |
| D | tablet | — | Report D · Reviewed tablet spacing · Eng 15 Dec / Comment D · TEST Login layout checked on mobile and tablet · TEST Build login screen 15 Dec | 07:13:05.026 | 07:13:05.982 | 0.956 | Fast |
| C | who is blocked | Blocked tasks | None / Ask GodsEye – who is blocked | 07:13:19.421 | 07:13:20.262 | 0.841 | Fast |
| D | who is blocked | Blocked tasks | None | 07:13:24.228 | 07:13:25.207 | 0.979 | Fast |
| D | RT11 flamingo invoice | — | None | 07:13:27.470 | 07:13:28.561 | 1.091 | Fast |
| D | walrus | — | Message D · RT11 the walrus costume is in locker nine · Eng 18 Dec | 07:14:02.061 | 07:14:02.992 | 0.931 | Fast |
| D | where is the animal outfit | — | Message D · RT11 the walrus costume is in locker nine · Eng 18 Dec | 07:16:04.344 | 07:16:07.059 | 2.715 | Acceptable |

These are the 28 prescribed N3 searches. The result list was sampled for at least two seconds, three for the flamingo test. Times measure the first populated or empty result observed after text entry. Additional rows can arrive later. N3.11 returned the new message on the first meaning check. No second wait was needed.

## 5. GodsEye table

| Step | Question | Short answer | Expanded sources | UTC start | Seconds |
| --- | --- | --- | --- | --- | --- |
| N9.1 | What is in yolo_training_script.md? | Object detection training with YOLO11m for 150 epochs, size 640, batch 10, SGD. | Y pages 1, 2, 3 | 07:23:20.612 | 13.292 |
| N9.2 | Say your last answer again | Same answer word for word. | Y pages 1, 2, 3 | 07:23:39.651 | 5.849 |
| N9.3 | Tell me more about it | Explains data.yaml, the results directory, training settings and optimizer. | Y pages 1, 2, 3 | 07:23:47.638 | 8.155 |
| N9.4 | When does the pilot start? | “Friday, December 19, 2026, at 4:00 PM in Pune.” Incorrect date. | Pilot set below, all six | 07:24:03.772 | 6.471 |
| N9.4 repeat | Repeat that | Same answer word for word, including date error. | Same six in the same order | 07:24:14.876 | 6.126 |

The pilot set contained C’s 15 Dec Engineering report, A’s pilot review, C’s Friday 4 PM Pune message, A’s schedule question, then Y pages 1 and 2. The report showed 1:04 PM and the messages showed 1:00 PM in the app. The source message supplied a weekday only.

## 6. Database results

Only the supplied SELECT queries ran. Times include the Supabase connector. The queue count covers all workspaces. The ready count is specific to TEST Company.

### Q1 · Misses after N3.10

07:13:44.995 to 07:13:54.004 UTC · 9.009 s · Slow

| created_at | query |
| --- | --- |
| 2026-12-18 07:13:30.218238+00 | RT11 flamingo invoice |
| 2026-12-18 07:13:26.438018+00 | who is blocked |
| 2026-12-18 05:56:05.677619+00 | reports from |

The flamingo query matched the People screen. Neither view showed the searcher. Q1 selects only the timestamp and query, so it cannot establish what other fields are stored. Several other empty results did not appear in this snapshot.

### Q2 · Meaning index after N3.11

07:16:13.414 to 07:16:18.198 UTC · 4.784 s · Acceptable

| waiting | ready |
| --- | --- |
| 0 | 19 |

### Q3 · Key substrings after N6.8

07:20:21.033 to 07:20:29.261 UTC · 8.228 s · Slow

| kind | created_at | who | text |
| --- | --- | --- | --- |
| message | 2026-12-18 07:20:02.988187+00 | TEST CEO | RT11 sales note about #CEO-101 |
| report | 2026-12-18 07:18:52.904+00 | — | RT11 fixed the login spacing, see #CEO-101 |
| message | 2026-12-18 07:18:30.588127+00 | TEST Developer | RT11 wrong key #CEO-1010 |
| comment | 2026-12-18 07:17:57.08321+00 | TEST Developer | RT11 same cause as #CEO-101 on save |
| message | 2026-12-15 07:30:51.776269+00 | TEST CEO | #CEO-101  TEST Review before the pilot. TEST QA check. |

The longer key appears because Q3 matches substrings. CEO-101 correctly excluded it. The report author is null by query design. The doc comment contains no task key and falls outside Q3.

### Q4 · Temporary name

07:21:08.274 to 07:21:15.919 UTC · 7.645 s · Slow

| first_name | last_name | updated_at |
| --- | --- | --- |
| TEST | Developer RT11 | 2026-12-18 07:20:55.544+00 |

### Q4 · Restored name

07:21:30.771 to 07:21:34.175 UTC · 3.404 s · Acceptable

| first_name | last_name | updated_at |
| --- | --- | --- |
| TEST | Developer | 2026-12-18 07:21:26.936+00 |

## 7. User actions

| Step | Message | Asked UTC | Answered UTC | Reply |
| --- | --- | --- | --- | --- |
| S0 | Action needed: S0. For the eleventh retest, I need your approval to make these changes in TEST Company. 1. Send RT11 messages in TEST Engineering and TEST Sales. 2. Add RT11 comments to ERR-102 and CEO-101. 3. Submit today’s RT11 daily update as TEST Developer. 4. Temporarily change TEST Developer’s last name to Developer RT11, then restore it. 5. Run searches and ask GodsEye questions. I will not add or remove people, documents, teams or projects. Do you approve? | 07:02:32.956 | 07:04:37.659 | Yes |

The three RT11 messages, two comments and one daily update remain for review. No Drive permissions, files, membership, settings, projects or roles changed.

## 8. New problems

| Step | Observed | Expected | Screen description |
| --- | --- | --- | --- |
| N9.4 | Unsupported date repeated with misleading evidence | Use Friday at 4 PM in Pune and cite relevant sources | Both answers call 19 Dec 2026 Friday. That day is Saturday. Expanding the sources reveals two unrelated training-script pages. |
| N3.3 | Author treated as content | Only C’s messages | The filter says Messages with “lead”. A’s badge request mentions C and is the only hit. C’s pilot message is missing. |
| N3.3 | This week returns no matches | Include 15 Dec messages | The palette recognized Messages this week. Engineering showed Tuesday 15 Dec in the same week as Friday 18 Dec. |
| N1.5, N5.5 | Full Projects route unavailable by specified keys | D reaches Projects through search and G P | D’s only projects hit was Y. Enter opened Docs. G P stayed on the current view for D and C. C could use the displayed ⌘P instead. |
| N2.3 | Workspace position lost | A Master admin, B Admin | C saw Member next to both names and Admin below both. The Team lead label was correct. |
| N5.6 | File missing from scoped search | Y under Docs | Only a Go to row for TEST Engineering docs appeared. Direct yolo search worked. |
| N6.4 · additional | Channel styles a partial key as a task | Keep the longer key intact | Orange #CEO-101 chip followed by a separate 0. Database text and Mentioned in filtering were correct. |
| N3.1, N3.7 · additional | Search presentation and relevance | Readable query, clean snippets and relevant rows | The bottom of test was clipped in the populated palette. The Y excerpt showed raw &amp;nbsp; text. Shortcuts also surfaced a tablet report. |

## 9. Full step record

All times are UTC on 18 Dec 2026. The interval covers the action identified in the inference column for multiaction steps. Section 4 gives individual search times. Visible is the first sampled result, or the last observation for a missing result. Browser automation, user approval and required waits can inflate timings. Fast is under 2 seconds, Acceptable is 2–5, Slow is over 5 through 15, and Too slow is over 15. Timing alone does not determine the functional result.

| ID | Account | Action | Expected result | Actual result | Result | Start | Visible | Seconds | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| S0 | User | Approve RT11 scope | Yes before writes | Yes | Pass | 07:02:32.956 | 07:04:37.659 | 124.703 | Too slow · User wait |
| N1.1 | A | Expand Projects and open both teams | Two active projects, team tasks, GodsEye | Sales Pipeline then Mobile App. No All projects. Both teams opened directly on Tasks | Pass | 07:07:06.338 | 07:07:06.777 | 0.439 | Fast · Expansion click only. Chrome delayed the team readings |
| N1.2 | B | Expand Projects | Empty, Teams, Engineering, GodsEye | You’re not on a project yet. All expected controls | Pass | 07:07:43.110 | 07:07:46.122 | 3.012 | Acceptable · Empty state confirmed on revisit |
| N1.3 | C | Expand Projects | Empty, no Teams, Engineering, GodsEye | Same empty state. Correct controls | Pass | 07:07:46.122 | 07:07:50.321 | 4.199 | Acceptable · Confirmed on revisit |
| N1.4 | D | Expand Projects | Mobile only, no Teams or GodsEye | Only Mobile App. Both controls absent | Pass | 07:09:18.633 | 07:09:19.441 | 0.808 | Fast · Fresh Setthi window |
| N1.5 | D | ⌘K projects then Enter. G then P separately | Both open Projects | Only Y matched. Enter opened Docs. G then P stayed on Tasks after retry | Fail | 07:09:34.474 | 07:09:39.622 | 5.148 | Slow · Enter sample. G P at 07:10:25.808 for 2.436 s |
| N1.6 | D | Home → Engineering → Docs → Tasks | Stable sidebar | All four changed the panel. No spinner sampled | Pass | 07:09:51.187 | 07:09:53.587 | 2.400 | Acceptable · 0.801, 0.565, 0.510, 0.523 s |
| N2.1 | C | Engineering | Tasks, Channel, Docs, Reports, People | Exact order | Pass | 07:10:30.022 | 07:10:30.710 | 0.688 | Fast · Tasks selected |
| N2.2 | C | Reports | Form above updates | Your update for today with three fields before history | Pass | 07:10:37.895 | 07:10:39.663 | 1.768 | Fast · No extra click |
| N2.3 | C | People | C Team lead, A Master admin, B Admin | C Team lead. A and B Member with Admin on secondary line | Fail | 07:10:39.724 | 07:10:40.228 | 0.504 | Fast · Reproduced after reload |
| N2.4 | D | Mobile App → People | Same five tabs, A Project lead | Order correct. A shown as Project lead | Pass | 07:10:41.742 | 07:10:43.423 | 1.681 | Fast · People click 0.787 s |
| N2.5 | C | Open teamview with tab=docs and no team ID | Engineering Docs | Correct tab, Y present after loading | Pass | 07:10:45.154 | 07:10:50.217 | 5.063 | Slow · Tab timing |
| N3.1 | D | Search test | Distinct kind icons | Page, bug, checked circle and person visible. Board, group, message, clipboard, file and comment icons confirmed on repeat | Pass | 07:11:01.530 | 07:11:02.541 | 1.011 | Fast · No ordinary unfinished task in D results |
| N3.2 | D | Misspell developer and engineering | Person and team | Both ranked first. Developer also returned Y | Pass | 07:11:29.404 | 07:11:30.404 | 1.000 | Fast · First lookup |
| N3.3 | D | Six filters | Status, kind, date, author and assignment respected | Status and assignment worked. Week missed 15 Dec. Author matched a mention. No last-week reports returned | Fail | 07:11:37.269 | 07:11:38.263 | 0.994 | Fast · First lookup. No positive last-week control |
| N3.4 | D | Click badges result | Open Channel and point out message | Engineering Channel opened. Matching text highlighted | Pass | 07:12:07.595 | 07:12:08.357 | 0.762 | Fast · Shaded row on repeat |
| N3.5 | D | Trip, training, pizza | Pilot, Y, no match | All three as expected | Pass | 07:12:13.830 | 07:12:15.112 | 1.282 | Fast · First lookup |
| N3.6 | D A | Two bank queries each | Only A sees CEO-103 | Both hidden for D and found for A | Pass | 07:12:24.068 | 07:12:25.103 | 1.035 | Fast · First lookup |
| N3.7 | D | Four page aliases | Docs, My report, Keyboard shortcuts, Company channel | All first. Two unrelated reports also surfaced | Pass | 07:12:47.474 | 07:12:47.895 | 0.421 | Fast · First lookup |
| N3.8 | D | Find Y and tablet, click comment | Eng doc, D report and comment, CEO-101 opens | All found. CEO-101 Task and Mentioned in opened | Pass | 07:13:15.512 | 07:13:16.594 | 1.082 | Fast · Click timing |
| N3.9 | C D | Search who is blocked | Ask row for C only | C got Ask GodsEye, D got no matches only | Pass | 07:13:19.421 | 07:13:20.262 | 0.841 | Fast · First lookup |
| N3.10 | D A | Miss then check People and menus | Anonymous miss for A, no People for D | Flamingo invoice in A list and Q1. D menu lacked People | Pass | 07:13:37.701 | 07:13:38.839 | 1.138 | Fast · Admin list timing |
| N3.11 | D | Post walrus and search twice | Word under 5 s, meaning after two minutes | Word at 07:14:02.992. Meaning at 07:16:07.059. Q2 below | Pass | 07:14:00.910 | 07:16:07.059 | 126.149 | Too slow · Includes required wait. Word took 2.082 s from send |
| N4.1 | D | Open Home | Wide animated bar below Hi TEST, with ⌘K | Magnifier, caret, general text and right shortcut visible. Partial reports from yesterday example seen | Pass | 07:16:22.538 | 07:16:23.054 | 0.516 | Fast · Bar appearance |
| N4.2 | D | Click bar and enter z | Examples give way to input | Search opened. Empty palette showed reports on recheck. Value stayed z when sampled | Pass | 07:16:30.114 | 07:16:30.908 | 0.794 | Fast · Open time |
| N4.3 | D | Press ⌘K on Home | Same dialog, Home pauses | Same dialog. It covered the Home text | Unverified | 07:16:32.377 | 07:16:33.079 | 0.702 | Fast · Pause hidden |
| N4.4 | D | Check reduced motion availability | Whole examples | No in-app toggle. System preferences left unchanged | Unverified | 07:16:33.789 | 07:16:33.897 | 0.108 | Fast · Availability check only |
| N5.1 | D | Engineering Docs | Y, author, date, type, Add | Y, Added by TEST Lead, 17 Dec, File at right, Add a doc | Pass | 07:16:33.897 | 07:16:34.908 | 1.011 | Fast · Tab timing |
| N5.2 | D | Open Y | New Drive tab | Correct file title, no sign-in prompt observed. Closed tab | Pass | 07:16:45.287 | 07:16:46.255 | 0.968 | Fast · Drive title |
| N5.3 | D | Mobile App Docs and Add | Empty and dialog | No docs in TEST Mobile App yet. Add opened dialog. Dismissed | Pass | 07:17:00.921 | 07:17:01.961 | 1.040 | Fast · Tab timing |
| N5.4 | A | Sales Docs | Empty and Add | No docs in TEST Sales yet. Add a doc shown | Pass | 07:17:04.237 | 07:17:07.904 | 3.667 | Acceptable · Tab timing |
| N5.5 | C | G then P and look for Sales Pipeline | No Add if accessible | G P did nothing. ⌘P opened Projects at 07:24:46.006 in 0.429 s. Only Mobile App listed | Unverified | 07:17:09.675 | 07:17:12.607 | 2.932 | Acceptable · Sales project unavailable. No Add test possible |
| N5.6 | D | Search engineering docs | Y in results | Docs with “engineering” and only TEST Engineering docs page | Fail | 07:17:27.012 | 07:17:28.030 | 1.018 | Fast · Y missing |
| N6.1 | D | Click pilot review in CEO-101 | Close task and highlight message | Messages above Discussion. Engineering opened with the review shaded | Pass | 07:17:38.244 | 07:17:39.327 | 1.083 | Fast · Highlight rechecked |
| N6.2 | D | Reply on ERR-102 | No self mention | RT11 same cause as #CEO-101 on save posted. No Mentioned in | Pass | 07:17:56.663 | 07:17:57.847 | 1.184 | Fast · Reply timing |
| N6.3 | D | Follow Other tasks in CEO-101 | ERR-102 stays open | RT11 comment visible. ERR-102 replaced CEO-101 and remained open | Pass | 07:18:16.216 | 07:18:17.310 | 1.094 | Fast · Link timing |
| N6.4 | D | Send wrong key and reopen CEO-101 | Exclude #CEO-1010 | Excluded. Channel itself split key into #CEO-101 and 0 | Pass | 07:18:37.394 | 07:18:38.327 | 0.933 | Fast · Task timing. Q3 confirms full text |
| N6.5 | D | Send update, follow Daily reports | Highlighted My report | On track default. Update sent at 07:18:52.743 in 1.066 s. Shaded RT11 report on recheck | Pass | 07:19:02.543 | 07:19:03.621 | 1.078 | Fast · Link timing |
| N6.6 | D | Select @yolo, send, follow Docs | Y opens in Drive with task retained | Autocomplete filled filename. Sent RT11 notes in @yolo_training_script.md. New Drive tab closed to CEO-101 | Pass | 07:19:22.031 | 07:19:23.910 | 1.879 | Fast · Drive time. Reply took 1.253 s |
| N6.7 | A D | Send Sales message, compare CEO-101 | Only A sees Sales mention | A saw Sales and Engineering. D saw Engineering alone | Pass | 07:20:02.630 | 07:20:12.442 | 9.812 | Slow · Includes switch. A task 0.927 s, D 1.182 s |
| N6.8 | D | Open ERR-102 | No incoming references, section absent | Discussion present with outgoing comment, no Mentioned in | Pass | 07:20:15.441 | 07:20:16.360 | 0.919 | Fast · Empty case |
| N6.9 | DB | Q3 | Five relevant rows including longer key | Three messages, one report, one comment | Pass | 07:20:21.033 | 07:20:29.261 | 8.228 | Slow · Connector time |
| N7.1 | D | Open Your name | TEST and Developer, Save disabled | Both defaults correct. Save disabled | Pass | 07:20:33.587 | 07:20:35.705 | 2.118 | Acceptable · Menu and dialog |
| N7.2 | D | Clear First name, restore TEST | Save disabled when blank | Disabled. TEST reentered | Pass | 07:20:41.180 | 07:20:42.608 | 1.428 | Fast · Clear time |
| N7.3 | D | Save Developer RT11 | Confirmation, sidebar, same greeting | Your name is now TEST Developer RT11. Sidebar updated. Home still Hi TEST, | Pass | 07:20:55.407 | 07:20:56.456 | 1.049 | Fast · Save timing |
| N7.4 | A | Reload, inspect People and CEO-101 | Updated name in both | TEST Developer RT11 Member and Assigned to TEST Developer RT11. Q4 agrees | Pass | 07:20:59.310 | 07:21:05.086 | 5.776 | Slow · Includes navigation |
| N7.5 | D | Restore Developer | Original name and Q4 | Your name is now TEST Developer. Sidebar and Q4 agree | Pass | 07:21:26.795 | 07:21:27.636 | 0.841 | Fast · Save timing |
| N8.1 | Private | Load exact / and Find three words | Required line and zero matches | Tasks and errors, each assigned to one person. Find reported No results for owner, owners and data | Pass | 07:22:43.547 | 07:22:44.493 | 0.946 | Fast · Root load. Earlier sign-in page excluded |
| N9.1 | C | Ask about Y | Cites Y | 150 epochs and model setup. Pages 1–3 | Pass | 07:23:20.612 | 07:23:33.904 | 13.292 | Slow · Answer timing |
| N9.2 | C | Ask for repetition | Same answer and sources | Exact text and same three pages | Pass | 07:23:39.651 | 07:23:45.500 | 5.849 | Slow · Answer timing |
| N9.3 | C | Ask for more | Same document | More settings, same pages | Pass | 07:23:47.638 | 07:23:55.793 | 8.155 | Slow · Answer timing |
| N9.4 | C | Ask pilot time and repeat | Friday 4 PM Pune with relevant, stable evidence | Both added wrong calendar date. Six identical sources including two YOLO pages | Fail | 07:24:03.772 | 07:24:21.002 | 17.230 | Too slow · Includes second prompt. Responses 6.471 and 6.126 s |

