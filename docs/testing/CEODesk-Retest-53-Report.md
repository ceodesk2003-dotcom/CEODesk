# CEODesk retest 53 · Search sections

## 1. Summary

Thursday, 24 December 2026 · India time · Drishti Labs  
CEO search returned the expected Stuck (4), Needs you (4) and Ahead (7) rows.  
Stuck respected each role. Search matched CEO and Member Home. The lead’s five visible rows and total matched, but one Home title was hidden.  
**16 Pass / 0 Fail / 1 Unverified** including S0 and D1. “my day” also returned an unrelated message.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| F1 Stuck | Works | C2, L2, M2 | 4, 2 and 1 rows. Each blocked task showed one reason. No duplicate reports. |
| F2 Needs you | Partly works | C1, C3, L1, L3, M1, M3 | Two full matches. All visible lead items matched. The sixth title on Home could not be checked. No confirmed mismatch. |
| F3 Ahead | Works | C4, L4 | CEO saw two active projects and five tasks. Lead saw one project and four tasks. No finished project, bug or blocked task. |
| F4 Today and Yesterday | Works | C5 | Correct task, no private to-dos. Four completed tasks and four reports visible yesterday. Extra message noted below. |
| F5 Reworded questions | Works | C6 | Both sections appeared. The priority question also returned Tasks, allowed in C6. |
| F6 Plain searches | Works | C7 | Three blocked tasks, one filtered report and one task by key. |
| F7 No loose matches under the three questions | Works | C2–C4 | Only the expected section, its controls and the GodsEye line. |
| F8 Role scope | Works | L2, M2, M4 | Vision AI only for the lead’s Stuck list. Member saw one personal report, one listed project and one personal upcoming task. |
| F9 Rows open | Works | C2, C4 | Two full-height right panels and one project page. |

## 3. Screen text

W1 was one Chrome Incognito window, **1436 × 860** after resizing (2872 × 1720 capture). The requested width was 1440. I used the visible rows and Chrome’s accessibility text for long lines and rows below the fold. The separators below divide fields. Avatar names are omitted when the same name appears next to the avatar. The last field gives the right-hand label where present. No “and N more” line appeared unless recorded.

### C1 · Hi Meera,

**Today** · 4 rows

1. Read Priya's re-ID speed results · Today
2. Call Meera about the second city agreement · Today
3. Decide on the GPU budget · Today · CEO-117 Approve the GPU budget for January–March 2027
4. Approve the GPU budget for January–March 2027 · You · Due today

**Needs you** · 3 rows

1. Make car re-ID 2× faster on the edge box · Waiting for your review · Priya Nair · Platform · Approve · Send back
2. Two cars close together get each other's plate numbers · Critical bug · Rohan Das · Vision AI
3. Hire 2 ML engineers · Urgent · No owner · Vision AI · No owner

“3 blocked tasks are with their team leads” opened “which team is stuck, and on what?” with Stuck. Escape returned to Home.

### C2 · which team is stuck, and on what?

**Stuck** · 4 rows

**Field & Partnerships**

1. Sign the data agreement with the second city · Blocked · Meera Pillai · “Their legal team wants changes to the data storage part. Waiting for their draft.” · Task

**Platform**

2. Silk Board camera sends no images after 9 pm · Blocked · Ananya Bose · “The camera's power box needs a city electrician. Farhan has asked the control room; no date yet.” · Task

**Vision AI**

3. Get more GPU hours from the cloud provider · Blocked · Imran Shaikh · “Our GPU limit is 2 cards. The request for 8 is with the cloud provider's support team.” · Task
4. Need about 800 more Hindi plate examples. · At risk · Rohan Das · Report

Ask GodsEye: which team is stuck, and on what?

Each person appeared once. Team names appeared only as headings. Row 3 opened “CEO-130 Task” · “Close” · “Get more GPU hours from the cloud provider” · “Status” · “Blocked” on the right. Close restored the results. Row 4 opened “Rohan Das’s report” on the right with “At risk”, “Vision AI” and “Show in Reports”. Escape closed the report, then Escape closed search.

### C3 · What needs you today?

**Needs you** · 4 rows

1. Approve the GPU budget for January–March 2027 · Due today · You · Due today
2. Make car re-ID 2× faster on the edge box · Waiting for your review · Priya Nair · Platform · To review
3. Two cars close together get each other's plate numbers · Critical bug · Rohan Das · Vision AI
4. Hire 2 ML engineers · Urgent · No owner · Vision AI · No owner

3 blocked tasks are with their team leads  
Ask GodsEye: What needs you today?

All four matched C1. Search replaced the review action buttons with “To review”. Private to-dos stayed on Home.

### C4 · What is the company betting on next?

**Ahead** · 7 rows

**Active projects** · 2

1. Face clean-up v2 · Kavya Iyer · Vision AI · “A better model for cleaning up blurry faces in night and low-light camera images, trained on the hackathon face photos.” · 4 open
2. Signal Pilot (Phase 2) · Priya Nair · Platform · “Run TrafficEye on 40 live signals, keep it fast and correct at night and in rain, and get ready for a second city.” · 9 open

**Important work coming up** · 5

1. Hire 2 ML engineers · Urgent · No owner · Vision AI · Due 7 Jan
2. Read Hindi and Kannada number plates · Rohan Das · Vision AI · Overdue
3. Plan the 2027 roadmap for Vision AI · Kavya Iyer · Vision AI · Overdue
4. Approve the GPU budget for January–March 2027 · You · Due today
5. Train face clean-up v2 on the hackathon photos · Sneha Kulkarni · Vision AI · Due 2 Jan

Ask GodsEye: What is the company betting on next?

The first project ended search and opened the full page “Face clean-up v2” on “Tasks”. I used “Home” to return.

### C5 · my day

**Today** · 1 row

1. Approve the GPU budget for January–March 2027 · You · Due today

**Messages** · 1 row

1. Arjun Rao · help the traffic police find a car in minutes, not days · Company, 5 Aug

Ask GodsEye about “my day”

### C5 · what happened yesterday

**Yesterday** · 8 visible, “and 6 more” (14 total)

1. Test the pilot on 5 new signals · Divya Menon · Platform · Task done
2. Add rain images to the plate finder's test set · Imran Shaikh · Vision AI · Task done
3. Dashboard search fails for plates typed with spaces · Vikram Singh · Platform · Task done
4. Send the November pilot report to the control room · Farhan Qureshi · Field & Partnerships · Task done
5. Fixed the dashboard search for plates typed with spaces. The route map is half done. · Vikram Singh · Platform · Reported
6. Car re-ID is now 2× faster on the edge box. Sent it for Arjun's review. · Priya Nair · Platform · Reported
7. Added rain images to the plate finder's test set. Asked the cloud provider for 8 GPUs. · Imran Shaikh · Vision AI · Reported
8. Finished the GFPGAN vs CodeFormer test on 500 night faces and sent it for review. · Sneha Kulkarni · Vision AI · Reported

and 6 more  
Ask GodsEye: what happened yesterday

### C6 · what should I deal with first?

Ask GodsEye: what should I deal with first?

**Needs you** · 4 rows

1. Approve the GPU budget for January–March 2027 · Due today · You · Due today
2. Make car re-ID 2× faster on the edge box · Waiting for your review · Priya Nair · Platform · To review
3. Two cars close together get each other's plate numbers · Critical bug · Rohan Das · Vision AI
4. Hire 2 ML engineers · Urgent · No owner · Vision AI · No owner

3 blocked tasks are with their team leads

**Tasks** · Open × · Urgent, High × · **Pending 1** · 1 row

1. CEO-117 · Approve the GPU budget for January–March 2027 · Arjun Rao, assigned by Nikhil Jain · Due today · Pending

### C6 · where is the company heading?

Ask GodsEye: where is the company heading?

**Ahead** · 7 rows

**Active projects** · 2

1. Face clean-up v2 · Kavya Iyer · Vision AI · “A better model for cleaning up blurry faces in night and low-light camera images, trained on the hackathon face photos.” · 4 open
2. Signal Pilot (Phase 2) · Priya Nair · Platform · “Run TrafficEye on 40 live signals, keep it fast and correct at night and in rain, and get ready for a second city.” · 9 open

**Important work coming up** · 5

1. Hire 2 ML engineers · Urgent · No owner · Vision AI · Due 7 Jan
2. Read Hindi and Kannada number plates · Rohan Das · Vision AI · Overdue
3. Plan the 2027 roadmap for Vision AI · Kavya Iyer · Vision AI · Overdue
4. Approve the GPU budget for January–March 2027 · You · Due today
5. Train face clean-up v2 on the hackathon photos · Sneha Kulkarni · Vision AI · Due 2 Jan

### C7 · blocked tasks

**Tasks** · Blocked × · **Blocked 3** · 3 rows

1. ERR-112 · Silk Board camera sends no images after 9 pm · Error · Ananya Bose, assigned by Farhan Qureshi · Signal Pilot (Phase 2) · Due 25 Dec · Blocked
2. CEO-130 · Get more GPU hours from the cloud provider · Imran Shaikh, assigned by Kavya Iyer · Face clean-up v2 · Due 26 Dec · Blocked
3. CEO-118 · Sign the data agreement with the second city · Meera Pillai, assigned by Arjun Rao · Signal Pilot (Phase 2) · Due 27 Dec · Blocked

Ask GodsEye about “blocked tasks”

### C7 · Vikram plans

**Reports** · Last 7 days · Vikram Singh × · **Yesterday** · 1 row

1. Fixed the dashboard search for plates typed with spaces. The route map is half done. · Vikram Singh · Platform

Ask GodsEye about “Vikram plans”

### C7 · CEO-130

**Tasks** · 1 row

1. Get more GPU hours from the cloud provider · CEO-130, Blocked, Face clean-up v2, Imran Shaikh

Ask GodsEye about “CEO-130”

### L1 · Hi Kiran,

**Today** · 3 rows

1. Look at Sneha's night unblur results · Today
2. Write the first page of the 2027 roadmap · Today · CEO-129 Plan the 2027 roadmap for Vision AI
3. Review Sneha's night unblur results. Start the 2027 roadmap. · You · Vision AI · Planned

**Needs you** · 5 visible, “and 1 more” (6 total)

1. Plan the 2027 roadmap for Vision AI · Overdue · You · Vision AI · New date · Done
2. Night unblur: test GFPGAN and CodeFormer on 500 night faces · Waiting for your review · Sneha Kulkarni · Vision AI · Approve · Send back
3. Get more GPU hours from the cloud provider · Blocked · Imran Shaikh · Vision AI · “Our GPU limit is 2 cards. The request for 8 is with the cloud provider's support team.”
4. Need about 800 more Hindi plate examples. · At risk · Rohan Das · Vision AI · Report, Yesterday
5. Two cars close together get each other's plate numbers · Critical bug · Rohan Das · Vision AI

and 1 more

Imran appeared once in the visible list. No separate GPU report appeared in the six search rows.

### L2 · which team is stuck, and on what?

**Stuck** · **Vision AI** · 2 rows

1. Get more GPU hours from the cloud provider · Blocked · Imran Shaikh · “Our GPU limit is 2 cards. The request for 8 is with the cloud provider's support team.” · Task
2. Need about 800 more Hindi plate examples. · At risk · Rohan Das · Report

Ask GodsEye: which team is stuck, and on what?

### L3 · What needs you today?

**Needs you** · 6 rows

1. Plan the 2027 roadmap for Vision AI · Overdue · You · Vision AI · Overdue
2. Night unblur: test GFPGAN and CodeFormer on 500 night faces · Waiting for your review · Sneha Kulkarni · Vision AI · To review
3. Get more GPU hours from the cloud provider · Blocked · Imran Shaikh · Vision AI · “Our GPU limit is 2 cards. The request for 8 is with the cloud provider's support team.”
4. Need about 800 more Hindi plate examples. · At risk · Rohan Das · Vision AI · Report, Yesterday
5. Two cars close together get each other's plate numbers · Critical bug · Rohan Das · Vision AI
6. Hire 2 ML engineers · Urgent · No owner · Vision AI · No owner

Ask GodsEye: What needs you today?

Rows 1–5 matched L1. Home did not expose the sixth title. I left “and 1 more” closed as instructed. Today contained two private to-dos and a plan. There was no separate due-today task.

### L4 · What is the company betting on next?

**Ahead** · 5 rows

**Active projects** · 1

1. Face clean-up v2 · You · Vision AI · “A better model for cleaning up blurry faces in night and low-light camera images, trained on the hackathon face photos.” · 4 open

**Important work coming up** · 4

1. Hire 2 ML engineers · Urgent · No owner · Vision AI · Due 7 Jan
2. Read Hindi and Kannada number plates · Rohan Das · Vision AI · Overdue
3. Plan the 2027 roadmap for Vision AI · You · Vision AI · Overdue
4. Train face clean-up v2 on the hackathon photos · Sneha Kulkarni · Vision AI · Due 2 Jan

Ask GodsEye: What is the company betting on next?

### M1 · Hi Asha,

**Today** · 4 rows

1. Ask Imran for the Hindi plate images · Today
2. Add night and rain numbers to the model card · Today · CEO-115 Write the model card for the plate reader
3. Label 3,000 rainy night plates · You · Vision AI · Due today
4. Fix the model card. Look at the close-cars plate mix-up. · You · Vision AI · Planned

**Needs you** · 4 rows

1. Read Hindi and Kannada number plates · Overdue · You · Vision AI · New date · Done
2. Two cars close together get each other's plate numbers · Critical bug · You · Vision AI · Yours
3. Write the model card for the plate reader · Changes asked · You · Vision AI · “Add the night and rain numbers separately, and list which signals the test images came from.” · Yours
4. Need about 800 more Hindi plate examples. · At risk · You · Vision AI · Report, Yesterday

### M2 · which team is stuck, and on what?

**Stuck** · **Vision AI** · 1 row

1. Need about 800 more Hindi plate examples. · At risk · You · Report

### M3 · What needs you today?

**Needs you** · 5 rows

1. Read Hindi and Kannada number plates · Overdue · You · Vision AI · Overdue
2. Label 3,000 rainy night plates · Due today · You · Vision AI · Due today
3. Two cars close together get each other's plate numbers · Critical bug · You · Vision AI · Yours
4. Write the model card for the plate reader · Changes asked · You · Vision AI · “Add the night and rain numbers separately, and list which signals the test images came from.” · Yours
5. Need about 800 more Hindi plate examples. · At risk · You · Vision AI · Report, Yesterday

The four Needs you rows and the due-today task matched M1. Search put the overdue item first. The plan and private to-dos stayed on Home.

### M4 · What is the company betting on next?

**Ahead** · 2 rows

**Active projects** · 1

1. Signal Pilot (Phase 2) · Priya Nair · Platform · “Run TrafficEye on 40 live signals, keep it fast and correct at night and in rain, and get ready for a second city.” · 9 open

**Important work coming up** · 1

1. Read Hindi and Kannada number plates · You · Vision AI · Overdue

Signal Pilot (Phase 2) also appeared in the Member’s Projects sidebar. No Member search showed an Ask GodsEye line or any further result.

### Input methods

| Steps | Method |
|---|---|
| S0 | Chat |
| D1, L1, M1 | Chrome private window. CEO already selected. Accessibility clicks for role and demo form controls. Pasted credential and visitor name. Enter, Space, Enter. |
| C1, L1, M1 | Mouse wheel scroll. Mouse click on the blocked-task link in C1, then Escape. |
| C2–C7, L2–L4, M2–M4 | Mouse click in search, paste the exact query, Enter, observe for at least 4 seconds. Escape between searches. |
| C2, C4 | Mouse clicks on the task, Close, report, project and Home. Two Escapes after the report. Opening the project ended search. |
| C7, L4, M4 | Mouse click on “Leave demo”, accessibility click on “Leave without rating”. “Send and leave” was disabled. |

## 4. User actions

| Step | Message | Asked UTC | Answered UTC |
|---|---|---|---|
| S0 | Action needed: S0. For Retest 53, I’ll use the existing demo URL and password to test search sections in Drishti Labs as CEO, Team Lead and Member in one private Chrome window.<br><br>I’ll only search and open or close tasks, reports and projects. I’ll make no changes, submit no ratings, avoid GodsEye and Google sign-in, and leave TEST Company untouched.<br><br>Do you approve? | After 07:09:54 | “yes” received by 07:10:41 |

These are clock readings immediately before the request and after the reply. Exact chat timestamps were unavailable.

## 5. New problems

**C5 — Unrelated message below Today.** After four seconds, “my day” showed the correct due-today task. Directly below, “Messages” contained “help the traffic police find a car in minutes, not days” from “Company, 5 Aug”. The row did not describe the CEO’s day. C5 passed its stated checks for Today and private to-dos. The three questions covered by F7 showed no such extra match.

**L3 — Verification limit.** The total matched, but the Home screen hid one title. No observed mismatch. The test instructions excluded opening “and 1 more”.

## 6. Full step record

UTC, 24 December 2026. Times are first observations of the final result after Enter, click or scroll, including browser control latency. Search results were checked again after four seconds. For multi-search steps, times below follow query order. D1, L1 and M1 use the final Enter to Home. C1 uses the blocked-task link. No exact chat duration was available.

| ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---|---|---|
| S0 | Chat | User | Approve scope | Approval first | yes | Pass | — | — | — | Approved |
| D1 | W1 | Meera | Enter demo | CEO Home | Hi Meera, | Pass | 07:12:02.954 | 07:12:03.902 | 0.948 | Fast |
| C1 | W1 | Meera | Home link | Stuck | 4 Today, 3 Needs you. Link opened Stuck | Pass | 07:12:28.840 | 07:12:31.336 | 2.496 | Slow |
| C2 | W1 | Meera | Stuck | 4 rows and two panels | 4 distinct rows, both panels opened | Pass | 07:12:51.436 | 07:12:52.106 | 0.670 | Fast |
| C3 | W1 | Meera | Needs you | 4 Home items | 4 matched | Pass | 07:13:28.881 | 07:13:29.586 | 0.705 | Fast |
| C4 | W1 | Meera | Ahead | 2 projects and important work | 2 projects, 5 tasks. Project opened | Pass | 07:13:39.213 | 07:13:39.905 | 0.692 | Fast |
| C5 | W1 | Meera | Today and Yesterday | Due task, no to-dos, completed and reported work | 1 task, extra message, 8 yesterday rows visible | Pass | 07:14:02.854<br>07:14:14.650 | 07:14:03.535<br>07:14:15.325 | 0.681<br>0.675 | Fast<br>Fast |
| C6 | W1 | Meera | Reworded questions | Needs you and Ahead | Both appeared | Pass | 07:14:27.719<br>07:14:38.911 | 07:14:30.670<br>07:14:40.109 | 2.951<br>1.198 | Slow<br>Acceptable |
| C7 | W1 | Meera | Plain searches | Tasks, Reports, task by key | 3, 1 and 1 rows | Pass | 07:14:50.870<br>07:15:03.253<br>07:15:13.491 | 07:14:51.585<br>07:15:03.953<br>07:15:14.158 | 0.715<br>0.700<br>0.667 | Fast<br>Fast<br>Fast |
| L1 | W1 | Kiran | Team lead Home | One GPU blocker | One visible with reason | Pass | 07:15:51.535 | 07:15:52.477 | 0.942 | Fast |
| L2 | W1 | Kiran | Stuck | Vision AI only | 2 Vision AI rows | Pass | 07:16:00.921 | 07:16:01.576 | 0.655 | Fast |
| L3 | W1 | Kiran | Needs you | All titles match Home | 5 matched, 1 hidden on Home | Unverified | 07:16:17.572 | 07:16:18.252 | 0.680 | Fast |
| L4 | W1 | Kiran | Ahead | Lead scope | 1 project and 4 tasks | Pass | 07:16:34.336 | 07:16:35.020 | 0.684 | Fast |
| M1 | W1 | Asha | Member Home | Today and Needs you | 4 rows each | Pass | 07:17:06.168 | 07:17:06.857 | 0.689 | Fast |
| M2 | W1 | Asha | Stuck | Own report only | 1 row | Pass | 07:17:16.699 | 07:17:17.379 | 0.680 | Fast |
| M3 | W1 | Asha | Needs you | 5 items, no GodsEye | All 5 matched, no GodsEye | Pass | 07:17:28.365 | 07:17:29.039 | 0.674 | Fast |
| M4 | W1 | Asha | Ahead | Member project and own work | 1 project and 1 personal task | Pass | 07:17:39.538 | 07:17:40.220 | 0.682 | Fast |

Additional checks in UTC

| Action | Start | Visible | Seconds | Class |
|---|---|---|---|---|
| C1 scroll | 07:12:14.418 | 07:12:15.489 | 1.071 | Acceptable |
| C2 task | 07:13:01.886 | 07:13:03.205 | 1.319 | Acceptable |
| C2 report | 07:13:13.336 | 07:13:14.701 | 1.365 | Acceptable |
| C4 project | 07:13:47.882 | 07:13:49.186 | 1.304 | Acceptable |
| L1 scroll | 07:15:52.477 | 07:15:53.586 | 1.109 | Acceptable |
| M1 scroll | 07:17:06.857 | 07:17:07.969 | 1.112 | Acceptable |

## 7. What changed

No records were changed in Drishti Labs or TEST Company. No rating, task change, report, comment, to-do completion or GodsEye question was submitted. I did not mark anything read. All three visits ended with “Leave without rating”. The final screen showed “Try the demo”.

