# CEODesk retest 37 · Overdue tasks on Home

## 1. Summary

Monday, 21 December 2026 in India. Only TEST Developer’s own overdue row showed “New date” and “Done” in the views checked.  
TEST Lead received 3 date notices and 1 completion notice. Move saved the date but missed the 3-second limit.  
**11 Pass / 1 Fail / 1 Unverified** across 13 steps including approval.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| N1 · Owner actions | Works | H1, H2 | Underlined actions beside the overdue task. Its title opened the panel. |
| N2 · Date editor | Partly works | H2–H5, H6 | Tomorrow was selected. Both cancel paths worked. Earlier dates could not be verified. The row remained after 6.103 s. |
| N3 · Creator notices | Works | H4, H5, C1, A1 | Exactly three moves reached the creator. Canceling sent no extra notice. No date notice reached the CEO. |
| N4 · One move per edit | Works | P1, P2, C1 | The first notice went directly from 24 Dec to 20 Dec. Neither intermediate day produced a notice. |
| N5 · Done | Works | H7, C1 | Finished in Tasks. The creator received one notice. The person who clicked received none. |
| N6 · Other rows | Works | H1, C2, A1 | No actions appeared on the reports, the blocked task or the task due today. No other person’s overdue row was available for direct comparison. |

## 3. Screen text

TEST Company on localhost:3000 in separate Chrome profiles. The observed Chrome window was 1440 × 847, 13 px shorter than requested. Hard reloads were attempted across the open app windows. The Developer profile needed a fresh local tab after a blank reload. I verified each account in the app.

### Needs you

Rows appear in screen order for each account. Task keys in parentheses identify the records. A dash means no right-hand label was exposed.

| Account | Task or report | Words under the title | Words or choices on the right |
|---|---|---|---|
| H1 · TEST Developer | RT20 Check sign-in on iPhone (CEO-106) | Overdue · You · TEST Engineering | New date · Done |
| H1 · TEST Developer | RT34 waiting for the staging inbox | Blocked · You · TEST Engineering | From report |
| C2 · TEST Lead | Prepare launch readiness checklist (CEO-101) | Due today · You · TEST Engineering | Due today |
| C2 · TEST Lead | RT34 waiting for the staging inbox | Blocked · TEST Developer · TEST Engineering | From report |
| A1 · TEST CEO | Draft a five-minute mobile demo script for pilot customers (CEO-103) | Blocked · TEST Admin · TEST Sales · “CEO-103 Draft a five-minute mobile demo script for pilot customers: RT20 waiting for the pilot customer list” | — |
| A1 · TEST CEO | RT34 waiting for the staging inbox | Blocked · TEST Developer · TEST Engineering | From report |

### Date field and messages

- **P1** used dd/mm/yyyy. The field showed 24/12/2026, then 19/12/2026 for over 2 s. A keyboard increment briefly showed 02/12/2026. I corrected it to 20/12/2026 before leaving the field. I saw no empty date or error. The outside click closed the panel. I reopened it and verified 20/12/2026.
- **H3** showed “22/12/2026” and “Move”. Focus started on the day. Chrome listed 19, 20 and 21 December without a clear disabled indicator. I did not select them. One Escape dismissed the calendar. One Escape from the inline field restored the outlined “New date” button and “Done”. “Overdue” remained.
- **H4** Two outside clicks also opened a report and a shortcut overlay. I dismissed both. Clicking the noninteractive “Needs you” heading closed the editor alone.
- **H5** I could not capture the bottom message. The row was still present at 6.103 s. It was absent on the next inspection, before 04:52:57.117 UTC. Tasks showed “Due 22 Dec” and “In Review”.
- **H6** No message appeared. Tab moved through “RT20 Check sign-in on iPhone” → “New date” → “Done” → “RT34 waiting for the staging inbox”. I did not press Enter.
- **H7** “CEO-106 finished.” appeared at 1.464 s. The row was gone at 1.603 s. Tasks showed “Total 4 Finished 3 Canceled 1”. The only CEO-106 notice visible to TEST Developer was the old “TEST Lead assigned you a task: CEO-106” with “RT20 Check sign-in on iPhone” dated “19 Dec”.

### C1 · TEST Lead notifications

The “New” list contained five entries at 04:53:52.851 UTC. Four concerned this run. The fifth was older and concerned CEO-105.

| Time shown | Title | Body |
|---|---|---|
| Just now | TEST Developer marked CEO-106 as Finished | RT20 Check sign-in on iPhone |
| Just now | TEST Developer moved CEO-106 from 22 Dec to 20 Dec | RT20 Check sign-in on iPhone |
| 1 min ago | TEST Developer moved CEO-106 from 20 Dec to 22 Dec | RT20 Check sign-in on iPhone |
| 2 min ago | TEST Developer moved CEO-106 from 24 Dec to 20 Dec | RT20 Check sign-in on iPhone |
| 57 min ago | TEST Developer marked CEO-105 as Finished | Verify password reset email on staging |

The 20 Dec to 22 Dec notice opened CEO-106 in 0.955 s. Its panel showed the current “Finished” status and 20/12/2026. TEST CEO had no CEO-106 date notice.

## 4. User actions

S0 was the only request. Approximate request time was 04:43:05 UTC. I observed “yes” by 04:48:13.725 UTC. Exact chat timestamps were unavailable.

> Action needed: S0. For the thirty-seventh retest in TEST Company, I will change only **CEO-106** as TEST Developer.
> 1. Move its due date to 19 December, then 20 December.
> 2. On Home, use “New date” to move it to 22 December.
> 3. Move it back to 20 December.
> 4. On Home, mark it as Finished using “Done”.
>
> **CEO-106 will remain Finished at the end.**  
> As TEST Lead and TEST CEO, I will only inspect Home and Notifications. I will not create anything, write comments, delete anything, send GodsEye questions, or sign in to Google Drive.  
> **Do you approve?**

## 5. New problems

**H5 · The overdue row stayed for more than twice the limit.** After Move, the Home row still showed the iPhone task, “Overdue” and the 22 December date field at 3.007 s and 6.103 s. It should have disappeared within 3 s. The next check showed only the blocked report. The task panel and creator notice confirm the date saved. The exact removal time and message are unknown.

**Briefing observation outside the scored checks.** The Developer and Lead greetings still described the staging reset task as blocked. The Developer task list had no blocked task and the lead had a Finished notice for CEO-105. The separate RT34 report still showed “Blocked”. The briefing’s refresh time was not tested.

## 6. Full step record

All times are UTC on 21 December 2026. A = TEST CEO, B = TEST Developer, C = TEST Lead. Times cover the indicated interaction and include observation overhead. Bounds identify missed transitions. H1 used a text match that missed the accessible button name. C2 loaded after the first observation period. Neither interval is a precise rendering time.

| ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---|---|
| S0 | User | Request approval | Yes before changes | yes | Pass | ~04:43:05 | by 04:48:13.725 | — | Human response |
| P1 | B | Leave Due after editing | 20 Dec, no error | Panel closed. Reopened with 20 Dec | Pass | 04:50:57.424 | 04:50:58.732 | 1.308 | Acceptable for dismissal. Recheck took 0.773 s |
| H1 | B | Open Home | Owner actions only | One overdue task with both links, one report without | Pass | 04:51:11.914 | by 04:51:20.530 | ≤8.616 | Speed unknown |
| H2 | B | Click title | CEO-106 panel | Opened. Escape returned to Home | Pass | 04:51:27.027 | 04:51:28.200 | 1.173 | Acceptable |
| H3 | B | Escape from date field | Restore focus, restrict earlier days | Focus restored. Earlier date restriction unclear | Unverified | 04:51:43.943 | 04:51:45.411 | 1.468 | Acceptable including 1 s wait |
| H4 | B | Click outside editor | Cancel | Overdue and both links restored | Pass | 04:52:30.197 | 04:52:30.747 | 0.550 | Fast |
| H5 | B | Move | Message and removal within 3 s | Still present at 6.103 s. Saved 22 Dec | Fail | 04:52:38.549 | before 04:52:57.117 | >6.103 | Too slow |
| P2 | B | Open Home after restoring 20 Dec | Overdue and links | Both links returned | Pass | 04:53:06.850 | 04:53:07.409 | 0.559 | Fast |
| H6 | B | Tab through row | Logical sequence | Title, New date, Done, report | Pass | 04:53:12.733 | 04:53:14.500 | 1.767 | Four Fast presses, 0.412–0.467 s each |
| H7 | B | Done | Remove within 3 s, Finished, no self-notice | Confirmed all three | Pass | 04:53:21.616 | 04:53:23.219 | 1.603 | Acceptable |
| C1 | C | Open Notifications | Three moves and one completion | All four. Second move opened CEO-106 | Pass | 04:53:52.249 | 04:53:52.851 | 0.602 | Fast |
| C2 | C | Open Home | No CEO-108 or CEO-106 | CEO-101 due today and RT34 report only | Pass | 04:54:01.130 | before 04:54:25.385 | >8.540 | Too slow in observed view |
| A1 | A | Home, then Notifications | No choices or date notice | Blocked task and report only. No date notice | Pass | 04:54:25.385 | 04:54:26.017 | 0.632 | Fast. Notifications took 1.122 s |

## 7. Task changed

**CEO-106 · RT20 Check sign-in on iPhone** remained assigned to TEST Developer. Its due date changed from 24 December to **20 December 2026**. Its status changed from In Review to **Finished**. I verified both final values in the Developer and Lead panels.
