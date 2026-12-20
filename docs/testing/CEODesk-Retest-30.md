# CEODesk · Retest 30 · Private to-dos

## 1. Summary

- Sunday, 20 December 2026 in India · TEST Company · **10 Pass / 1 Fail / 1 Unverified / 1 Not applicable**. S0 is separate.
- Home showed the late to-do first, then both due today and two report plans. The future row stayed off Home.
- The date was required. O1 failed on the validation text and styling. O3 submission inside CEO-106 was blocked by automatic approval review.
- The three newest finished rows appeared in order. The fourth expanded and folded correctly. TEST CEO saw no RT30 rows.
- All four test rows were deleted. A fresh tab confirmed the empty private list. Two report plans remained on Home.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| M1 · Home and privacy | Works | H1–H3, O7, P1 | The overdue row had a red date. Both links opened the right place. The bank row left in 0.908 s. No RT30 entry appeared for TEST CEO. |
| M2 · Empty Today | Unverified | Z2 | Not applicable. Two report plans remained, so the empty message and button could not be tested. |
| M3 · Required date | Partly works | O1–O3, O5 | The page blocked an undated submission. Chrome showed a different prompt. The room date stayed set. The task-level validation remains unverified. |
| M4 · Finished rows | Works | O4, O6 | One finished row was immediately visible. With four done, the three newest showed and the button exposed the fourth. |

## 3. Screen text

All lists run from top to bottom. ○ represents an open round mark. ✓ represents a checked, struck-through row. Separators distinguish fields. Dates are in India time.

### O1 and O3 · Forms

**O1** showed “To-do”, “Only you can see this list.”, “Add a to-do”, “dd/mm/yyyy”, “No task”, “Add” and “Nothing to do yet.” The Add button was initially disabled.

With “RT30 Call the bank” entered and the date blank, Enter and “Add” both showed **“Please fill in this field.”** in a Chrome popup with a warning icon. The day segment was selected. The title stayed in place and “Nothing to do yet.” remained below. No red date field or “Choose a date.” line appeared. The popup cleared after date entry.

The task picker showed these choices in order.

1. No task
2. CEO-105 Verify password reset email on staging
3. CEO-106 RT20 Check sign-in on iPhone
4. CEO-107 RT20 Check sign-out on Android

**O3** opened “CEO-106 Task” and “RT20 Check sign-in on iPhone”. The panel showed “Your to-dos”, “Only you can see these.”, “Add a step for this task” and “RT30 Send the travel bill”. The full form and validation text were not verified. No “RT30 Test only” row was added.

### O2, O4 and O6 · To-do

The common header was “To-do” → “Only you can see this list.” The add row was “Add a to-do” → “dd/mm/yyyy” → “No task” → “Add”. All three inputs reset after each of the four additions. Each saved row had a “Delete” control.

| State | Rows and controls below the form |
|---|---|
| O2 · Four open | ○ RT30 Send the travel bill · 19/12/2026<br>CEO-106 RT20 Check sign-in on iPhone<br>○ RT30 Call the bank · 20/12/2026<br>○ RT30 Water the plants · 20/12/2026<br>○ RT30 Book the review room · 21/12/2026 |
| O4 · One finished | ○ RT30 Send the travel bill · 19/12/2026<br>CEO-106 RT20 Check sign-in on iPhone<br>○ RT30 Water the plants · 20/12/2026<br>○ RT30 Book the review room · 21/12/2026<br>✓ RT30 Call the bank · 20/12/2026 |
| O6 · Three shown | ✓ RT30 Send the travel bill · 19/12/2026<br>CEO-106 RT20 Check sign-in on iPhone<br>✓ RT30 Water the plants · 20/12/2026<br>✓ RT30 Book the review room · 21/12/2026<br>Show 1 more done |
| O6 · Expanded | ✓ RT30 Send the travel bill · 19/12/2026<br>CEO-106 RT20 Check sign-in on iPhone<br>✓ RT30 Water the plants · 20/12/2026<br>✓ RT30 Book the review room · 21/12/2026<br>✓ RT30 Call the bank · 20/12/2026<br>Hide older done |
| O6 · Folded again | ✓ RT30 Send the travel bill · 19/12/2026<br>CEO-106 RT20 Check sign-in on iPhone<br>✓ RT30 Water the plants · 20/12/2026<br>✓ RT30 Book the review room · 21/12/2026<br>Show 1 more done |

The open travel bill showed “19/12/2026” in red. O4 had no button for older finished rows. O5 sent Backspace to each date segment. The first reading already showed “21/12/2026”. It stayed after clicking outside and reloading. I did not observe an intermediate blank date. The O6 ticks were 6.109 s and 3.020 s apart.

### Home · Today

| Step | Whole list under “Today” |
|---|---|
| H1 · TEST Developer | ○ RT30 Send the travel bill<br>Due 19 Dec · CEO-106 RT20 Check sign-in on iPhone<br>○ RT30 Call the bank<br>Today<br>○ RT30 Water the plants<br>Today<br>Verify the reset email. · You · TEST Engineering · Planned<br>Review Android results and finish the readiness checklist. · TEST Lead · TEST Engineering · Planned |
| H2 · After completion and after reload | ○ RT30 Send the travel bill<br>Due 19 Dec · CEO-106 RT20 Check sign-in on iPhone<br>○ RT30 Water the plants<br>Today<br>Verify the reset email. · You · TEST Engineering · Planned<br>Review Android results and finish the readiness checklist. · TEST Lead · TEST Engineering · Planned |
| O7 · All finished | Verify the reset email. · You · TEST Engineering · Planned<br>Review Android results and finish the readiness checklist. · TEST Lead · TEST Engineering · Planned |
| P1 · TEST CEO | RT20 Send the demo script draft · TEST Admin · TEST Sales · Planned<br>Verify the reset email. · TEST Developer · TEST Engineering · Planned<br>Review Android results and finish the readiness checklist. · TEST Lead · TEST Engineering · Planned |
| Z2 · After cleanup | Verify the reset email. · You · TEST Engineering · Planned<br>Review Android results and finish the readiness checklist. · TEST Lead · TEST Engineering · Planned |

H1 showed “Due 19 Dec” in red. “RT30 Book the review room” was absent. No RT30 item appeared under “Yesterday” or “Needs you”. H3 opened “To-do” from “RT30 Water the plants” and CEO-106 from the linked task title.

P1 showed no RT30 text anywhere on the CEO’s Home or To-do page. The CEO’s existing row was “call the Admin” dated 22/12/2026. It was left unchanged. The privacy check took place after completion and before deletion as instructed.

Z1 showed “Nothing to do yet.” after cleanup. Z2 was **Not applicable** because the two plans remained.

## 4. User actions

Approximate UTC observation times are shown. Exact chat delivery times were unavailable.

| Step | Message | Asked | Answer observed |
|---|---|---|---|
| S0 | Action needed: S0. For the thirtieth retest in TEST Company, as TEST Developer, I add four to-dos that start with “RT30” (one linked to CEO-106), tick them done on Home and on the To-do page, change one date, and at the end delete these four to-dos. As TEST CEO, I only look at Home and the To-do page. I do not create or change any task, delete anything else, send a question to GodsEye, or sign in to Google Drive. Do you approve? | 05:22:24 | 05:23:15 · yes |
| Z1 | Action needed: Z1. Browser controls require confirmation before permanent deletion. May I delete only TEST Developer’s four RT30 test to-dos? Call the bank, Send the travel bill, Book the review room, Water the plants. The CEO’s existing to-do and all tasks will remain untouched. O3 remains unverified because automatic approval review blocked the undated test submission inside CEO-106. | 05:28:10 | 05:29:01 · yes |

## 5. New problems

| Step | Observed | Expected | Screen description |
|---|---|---|---|
| O1 · Fail | Missing date prevented creation, but the requested validation did not appear. | Red date field and “Choose a date.” under the form | A browser popup reading “Please fill in this field.” appeared below the focused day segment on both attempts. The input retained the title. |
| O3 · Test limit | Automatic approval review rejected typing and submitting “RT30 Test only” because it classified the step as a possible change to CEO-106. | No new row and “Choose a date.” | The linked travel row was visible. The undated task-panel submission could not be checked. This is not a confirmed app defect. |

The Developer window measured 1440 × 859. The resize attempt failed. The CEO window measured 1440 × 860. I used separate signed-in profiles and issued hard reloads for the five identified app tabs. Chrome showed stale content in the Developer tab at setup and after cleanup. I used fresh tabs in the same profile to verify the visible form and the final empty list. The first Z2 attempt had no reliable Home reading after 12.019 s. The retry is recorded below. No task was changed and no database or Drive access was used.

## 6. Full step record

Times are UTC on 20 December 2026. D is TEST Developer and A is TEST CEO. Multiple readings follow action order. Times include screen-reading delay. Fast is below 1 s, Acceptable 1–2 s, Slow over 2–5 s and Too slow above 5 s.

| ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---|---|
| S0 | User | Approve scope | Wait for yes | yes | Approved | ≈05:22:24 | ≈05:23:15 | ≈51 | User wait |
| O1 | D | Enter without date, set today, repeat via Add, set today | Red date and “Choose a date.”, title stays | Native prompt, no row, title kept | Fail | 05:24:51.006<br>05:24:53.794<br>05:25:04.036<br>05:25:06.840 | 05:24:51.911<br>05:24:54.182<br>05:25:05.000<br>05:25:07.224 | 0.905<br>0.388<br>0.964<br>0.384 | Fast<br>Fast<br>Fast<br>Fast |
| O2 | D | Add bank, travel, room, plants | Reset each time, sort by date | All four matched | Pass | 05:25:16.967<br>05:25:30.091<br>05:25:35.184<br>05:25:40.804 | 05:25:18.328<br>05:25:30.546<br>05:25:36.084<br>05:25:41.283 | 1.361<br>0.455<br>0.900<br>0.479 | Acceptable<br>Fast<br>Fast<br>Fast |
| O3 | D | Open linked task and check undated draft | Private row and “Choose a date.” | Row present. Submission blocked. Time covers opening only. | Unverified | 05:25:48.959 | 05:25:49.944 | 0.985 | Fast |
| H1 | D | Open Home | Late first, then today, then plans | Matched, no tomorrow row | Pass | 05:26:24.439 | 05:26:25.636 | 1.197 | Acceptable |
| H2 | D | Tick bank, hard reload | Leaves in under 1 s and stays gone | Gone in 0.908 s, two to-dos remained | Pass | 05:26:43.345<br>05:26:44.409 | 05:26:44.253<br>05:26:47.003 | 0.908<br>2.594 | Fast<br>Slow |
| H3 | D | Open plants title, then task link | To-do then CEO-106 | Both correct | Pass | 05:26:55.879<br>05:26:57.622 | 05:26:56.643<br>05:26:58.609 | 0.764<br>0.987 | Fast<br>Fast |
| O4 | D | Open To-do | Bank visible as done | Checked, struck through, no fold control | Pass | 05:26:59.524 | 05:27:00.492 | 0.968 | Fast |
| O5 | D | Try to clear room date, click outside, reload | Keep 21 December | Already restored before blur and retained after reload | Pass | 05:27:11.276<br>05:27:12.277 | 05:27:12.276<br>05:27:14.918 | 1.000<br>2.641 | Acceptable<br>Slow |
| O6 | D | Tick room, plants, travel, expand, fold | Newest three, four, three | Order and controls matched | Pass | 05:27:14.919<br>05:27:21.028<br>05:27:24.048<br>05:27:31.858<br>05:27:32.835 | 05:27:15.893<br>05:27:22.007<br>05:27:25.012<br>05:27:32.835<br>05:27:33.810 | 0.974<br>0.979<br>0.964<br>0.977<br>0.975 | Fast<br>Fast<br>Fast<br>Fast<br>Fast |
| O7 | D | Open Home | No RT30 rows | Two plans only | Pass | 05:27:33.810 | 05:27:34.777 | 0.967 | Fast |
| P1 | A | Read Home and To-do | No Developer to-dos | Three plans and one existing CEO to-do | Pass | 05:27:44.721<br>05:27:54.336 | 05:27:45.695<br>05:27:55.306 | 0.974<br>0.970 | Fast<br>Fast |
| Z1 | D | Expand, delete travel, plants, room, bank, reload, fresh check | Each row leaves and stays gone | Empty list confirmed | Pass | 05:28:01.478<br>05:29:15.182<br>05:29:15.852<br>05:29:16.245<br>05:29:16.631<br>05:29:22.712<br>05:29:49.045 | 05:28:02.443<br>05:29:15.852<br>05:29:16.245<br>05:29:16.631<br>05:29:17.003<br>05:29:23.090<br>05:29:53.439 | 0.965<br>0.670<br>0.393<br>0.386<br>0.372<br>0.378<br>4.394 | Fast<br>Fast<br>Fast<br>Fast<br>Fast<br>Fast<br>Slow |
| Z2 | D | Reopen Home | Check empty state only if no plans | Two plans still visible | Not applicable | 05:30:00.315 | 05:30:01.289 | 0.974 | Fast |
