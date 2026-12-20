# CEODesk · Retest 27 · Home search, task assignment and private to-dos

## 1. Summary

- Saturday, 19 December 2026 in India · TEST Company · **19 Pass / 6 Fail / 0 Unverified** across 25 functional steps. S0 is separate.
- F1 took 1.858 s and 2.793 s. H1 took 2.676 s, H2 4.763 s, H3 3.725 s and H4 4.310 s. Browser reading delays limit timing accuracy.
- Required fields and manual owner, team and project changes worked. H2 left TEST CEO as owner and the team empty when the request named TEST Developer.
- The Developer could add, complete, restore, edit, date, link and delete private to-dos. Neither the CEO nor the Lead saw them in the screens checked.
- CEO-108 remains assigned to TEST Lead. All three RT27 to-dos were gone after reload.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| K1 | Partly works | F1, H4 | Correct rows and empty state. First search met 2 s. Repeat and Docs missed their observed time limits. |
| K2 | Partly works | H1, H3 | Correct buttons, kinds and titles. Both readings exceeded 1 s. |
| K3 | Does not work | H2 | “TEST CEO (you)” and “Choose a team” despite the named owner. |
| N1 | Works | T1 | Red Due, Team and Project labels. Save stopped. |
| N2 | Works | T2–T6 | Lists followed owner and project. Reopened CEO-108 with matching values. |
| N3 | Works | T1, T7 | Task and Error only. No Todo kind or Todos filter. |
| N4 | Works | O1–O7, P1, P2, Z1 | Correct task scope and private rows. No exposure in tested views. Cleanup persisted. |
| N5 | Partly works | H5, H6 | Both routes worked. H5 exceeded 1 s. A cleared draft appeared again at P1. |

## 3. Screen text

### Home

The lines in each cell run from top to bottom. Repeated text is shown once for identical results.

| Step | Typed | Under the search box |
|---|---|---|
| F1 both | why is CEO-105 blocked? | Tasks<br>Blocked ×<br>Blocked 1<br>CEO-105 Verify password reset email on staging<br>TEST Developer, assigned by TEST Lead Mobile App Launch Due 22 Dec Blocked |
| D1 | blocked tasks | Tasks<br>Blocked ×<br>Blocked 1<br>CEO-105 Verify password reset email on staging<br>TEST Developer, assigned by TEST Lead Mobile App Launch Due 22 Dec Blocked |
| H1 | add task: update the pilot customer list | New task |
| H2 | add task: check the reset email for TEST Developer | New task |
| H3 | report a bug: checkout freezes on iPhone | New error |
| H4 | docs about pricing | Docs<br>Nothing found |
| H5 | new to-do call the bank | New to-do |
| H6 | my to-dos | Open To-do |
| O7 | RT27 Renew | Tasks<br>“rt27 renew” ×<br>No tasks |

H5 opened “To-do” with “Call the bank” in the add box. I cleared it without adding it. H6 opened “To-do” with “Nothing to do yet.” No GodsEye question was sent.

### Windows and menus

The common task form applies to H1, H2 and T1–T6. The visible field order was “New task”, close control, “Kind” with “Task” selected and “Error”, “Title” (“Task title”), “Description” (“Add details”, empty), “Assign to”, “Due”, “Team”, “Project”, “Priority” (“Medium”), “Cmd Enter to save”, “Cancel”, “Create task”.

| Step | Title | Assign to | Due | Team | Project |
|---|---|---|---|---|---|
| H1 | Update the pilot customer list | TEST CEO (you) | dd/mm/yyyy | Choose a team | Choose a project |
| H2 | Check the reset email for TEST Developer | TEST CEO (you) | dd/mm/yyyy | Choose a team | Choose a project |
| T1 | RT27 Check the demo script | TEST CEO (you) | dd/mm/yyyy | Choose a team | Choose a project |
| T2 | RT27 Check the demo script | TEST Admin | dd/mm/yyyy | TEST Sales | Choose a project |
| T3 | RT27 Check the demo script | TEST Developer | dd/mm/yyyy | TEST Engineering | Choose a project |
| T4 | RT27 Check the demo script | TEST CEO (you) | dd/mm/yyyy | TEST Engineering → TEST Sales | Choose a project |
| T5 | RT27 Check the demo script | TEST Lead | dd/mm/yyyy | TEST Engineering | Mobile App Launch |
| T6 | RT27 Check the demo script | TEST Lead | 31/12/2026 | TEST Engineering | Mobile App Launch |

H3 showed “Report an error”, close control, “Kind” with “Task” and “Error” (selected), “Title” (“What broke?”) filled with “Checkout freezes on iPhone”, “Description” (“Steps to reproduce, what you expected”), “Error message or log (optional)” empty, “Assign to” · “TEST CEO (you)”, “Due” · “dd/mm/yyyy”, “Team” · “Choose a team”, “Project” · “Choose a project”, “Priority” · “High”, “Severity” · “High Severity”, “Cmd Enter to save”, “Cancel”, “Report error”.

T1 showed “Fill in Due, Team and Project.” T2–T5 used the same draft. I canceled it. T6 showed “CEO-108 created.” The task opened as “Pending”.

Menus below list the options observed in order. Bold text marks a group heading. Closed menus show only their selected value in the form record above. I did not capture every unopened dropdown’s options.

| Step | Menu | Top to bottom |
|---|---|---|
| T2, T6 | Assign to | TEST Lead<br>TEST Developer<br>TEST CEO (you)<br>TEST Admin |
| T2 | Team | TEST Sales |
| T2, T4 | Project in TEST Sales | RT23 Pilot demo |
| T3 | Assign to | TEST CEO (you)<br>TEST Admin<br>**In other teams**<br>TEST Lead<br>TEST Developer |
| T3, T5, T6 | Project in TEST Engineering | RT23 Android beta<br>Mobile App Launch |
| T4 | Assign to | TEST Lead<br>TEST Developer<br>TEST CEO (you)<br>**In other teams**<br>TEST Admin |
| T4, T5 | Team | TEST Engineering<br>TEST Sales |
| T5 | Assign to | TEST Lead<br>TEST Developer<br>**Not on this project yet**<br>TEST CEO (you)<br>TEST Admin |
| T7 | Filter | Every kind<br>Tasks<br>Errors<br>Every team<br>TEST Engineering<br>TEST Sales<br>Every project<br>RT23 Android beta<br>RT23 Pilot demo<br>Mobile App Launch |

### To-do and privacy

Page header and add row for O1–O5, P1 and Z1, except where the input value is specified below, read “To-do” → “Only you can see this list.” → “Add a to-do” → “dd/mm/yyyy” → “No task” → “Add”. Each saved row had a round mark, a title, a date field and a “Delete” control. The link appeared under the title when assigned.

O1 and O3 task picker, in order

1. No task
2. CEO-105 Verify password reset email on staging
3. CEO-106 RT20 Check sign-in on iPhone
4. CEO-107 RT20 Check sign-out on Android

| Step | Page or section, in reading order |
|---|---|
| O1 | “My report” then “To-do” in the menu. Page header and add row, then “Nothing to do yet.” |
| O2 | “Adding” during save. “RT27 Ask TEST Lead for staging inbox access” · “20/12/2026”<br>“CEO-105 Verify password reset email on staging” |
| O3 | O2 row and link, then “RT27 Renew my laptop warranty” · “dd/mm/yyyy”. No link. Picker reset to “No task”. |
| O4 | O2 row and link, “Show 1 done”, then “Hide done” with “RT27 Renew my laptop warranty” checked and struck through. After restore and edit, “RT27 Renew the laptop warranty” · “18/12/2026” in red, then the O2 row and link. |
| O5 | “Your to-dos”<br>“Only you can see these.”<br>“Add a step for this task” · “dd/mm/yyyy” · “Add”<br>“RT27 Ask TEST Lead for staging inbox access” · “20/12/2026”<br>“RT27 Check the spam folder” · “dd/mm/yyyy”<br>Back on To-do, the two O4 rows came first, then “RT27 Check the spam folder” with “CEO-105 Verify password reset email on staging” below it. |
| O6 | “CEO-101 Task” · “Prepare launch readiness checklist”. No “Your to-dos” section. |
| O7 | Home showed “Tasks” → “rt27 renew” × → “No tasks”. |
| P1 | “To-do” → “Only you can see this list.” → “Call the bank” → “dd/mm/yyyy” → “No task” → “Add” → “Nothing to do yet.” CEO-105 had no “Your to-dos”. See section 4 for ⌘K. |
| P2 | CEO-105 had no “Your to-dos”. CEO-108 showed “Your to-dos” → “Only you can see these.” → “Add a step for this task” → “dd/mm/yyyy” → “Add” → “No steps yet.” |
| Z1 | “Nothing to do yet.” before and after reload. |

## 4. Changes after first show

No change was observed in the Home results. Observation periods after first reading, in seconds, were F1 3.131 and 5.057, D1 4.674, H1 5.810, H2 3.627, H3 6.018, H4 3.190, H5 3.526, H6 4.901 and O7 3.914. Slow sampling could miss a brief state between readings.

P1 used ⌘K. At 12:19:08.302 UTC it showed “Ask GodsEye about “RT27 Ask””. By 12:19:12.077 it showed “Tasks” → “RT27 Check the demo script” → “CEO-108, Pending, Mobile App Launch, TEST Lead” → “Ask GodsEye about “RT27 Ask””. The exact change time within the 3.775 s gap is unknown. The three-second stability check for this search is unverified. The privacy check passed. The returned task was shared work.

## 5. User actions

Times are approximate UTC observations. The exact message delivery times were unavailable.

| Step | Message | Asked | Answer observed |
|---|---|---|---|
| S0 | Action needed: S0. For the twenty-seventh retest in TEST Company: (1) I reload the app and type searches on Home as TEST CEO and TEST Developer; (2) as TEST CEO I open the "New task" window several times and close it without creating, and I create **one** task, "RT27 Check the demo script", for TEST Lead in TEST Engineering / Mobile App Launch, due 31 December 2026 (TEST Lead gets a notification); (3) as TEST Developer I add three to-dos that start with "RT27", tick, edit and change them, and at the end I delete these three to-dos; (4) as TEST CEO and TEST Lead I check that they cannot see TEST Developer's to-dos. I do not delete anything else, I do not send a question to GodsEye, and I do not sign in to Google Drive. Do you approve? | 12:01:06 | 12:02:00 · yes |
| Z1 | Action needed: Z1. Browser controls require confirmation before permanent deletion. May I delete only TEST Developer’s three RT27 test to-dos for staging inbox access, laptop warranty and the spam folder? CEO-108 will stay. I could not bring ChatGPT to the foreground automatically. | 12:20:13 | 12:21:26 · ok |

## 6. New problems

| Step | Observed | Expected | Screen description |
|---|---|---|---|
| H2 | Named person stayed in the title. The owner remained TEST CEO and no team was selected. | TEST Developer and TEST Engineering | The “New task” window showed “TEST CEO (you)” and “Choose a team”. I canceled it. |
| H5, P1 | Cleared text returned on a later visit. | Empty add box after clearing | “Call the bank” appeared above “Nothing to do yet.” It was never saved. |
| F1 repeat, H1–H5 | First readings exceeded the targets in the table below. | Under 1 s for repeat, H1, H3 and H5, about 2 s for H2, under 2 s for H4 | The expected buttons or records were visible at the first completed reading. Browser overhead prevents a reliable estimate of the app’s own delay. |

## 7. Full step record

Saturday, 19 December 2026 · UTC · Chrome, separate profiles · 1440 × 860 · TEST Company. A = TEST CEO, C = TEST Lead, D = TEST Developer. I issued hard reloads for 16 app tabs. Some tabs showed blank loading labels. The Developer page needed a retry. Home was visible by 12:04:40.324 and the additional wait ended at 12:04:45.517.

Search time runs from the end of text entry to the first observed final state. A browser read alone took 5.120 s in one idle check. A missed time limit is scored as an observed failure, with app-only speed unresolved. Other durations measure the stated action and include observation overhead. Multiple timings in a row follow the action order. Fast is under 1 s, Acceptable 1–2 s, Slow over 2–5 s and Too slow over 5 s. S0 is approval time only.

| ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---|---|
| S0 | User | Request approval | Wait for yes | Approved | Approved | ≈12:01:06 | ≈12:02:00 | ≈54 | User wait |
| F1 | D | Search CEO-105 twice | One blocked task, no GodsEye, under 2 then 1 s | Correct results, repeat late | Fail | 12:04:50.584 / 12:04:59.870 | 12:04:52.442 / 12:05:02.663 | 1.858 / 2.793 | Acceptable / Slow |
| D1 | D | Search blocked tasks | Blocked only, no To-dos | CEO-105 only | Pass | 12:05:22.296 | 12:05:25.783 | 3.487 | Slow |
| H1 | A | Draft pilot task | New task under 1 s, CEO | Correct draft, late reading | Fail | 12:06:26.113 | 12:06:28.789 | 2.676 | Slow |
| H2 | A | Draft for Developer | Developer, Engineering, about 2 s | CEO, team empty | Fail | 12:07:18.470 | 12:07:23.233 | 4.763 | Slow, wrong owner |
| H3 | A | Draft checkout error | New error under 1 s | Correct title and kind, late reading | Fail | 12:07:46.625 | 12:07:50.350 | 3.725 | Slow |
| H4 | A | Search pricing docs | Docs under 2 s | Nothing found, late reading | Fail | 12:08:20.458 | 12:08:24.768 | 4.310 | Slow |
| H5 | A | Draft bank to-do | New to-do under 1 s | Prefilled correctly, late reading | Fail | 12:08:36.304 | 12:08:39.927 | 3.623 | Slow |
| H6 | A | Search my to-dos, press Enter | Open To-do | Opened empty list | Pass | 12:09:12.945 | 12:09:14.263 | 1.318 | Acceptable |
| T1 | A | Submit title alone | Three red labels, no creation | Validation matched | Pass | 12:10:00.762 | 12:10:04.455 | 3.693 | Slow |
| T2 | A | Choose Admin | Sales and Pilot only | Matched | Pass | 12:10:29.765 | 12:10:32.979 | 3.214 | Slow |
| T3 | A | Choose Developer | Engineering, project cleared | Two Engineering projects | Pass | 12:10:50.415 | 12:10:54.476 | 4.061 | Slow |
| T4 | A | Choose CEO then Sales | Keep Engineering then keep CEO | Both retained as expected | Pass | 12:11:03.630 / 12:11:11.346 | 12:11:07.485 / 12:11:14.942 | 3.855 / 3.596 | Slow / Slow |
| T5 | A | Select Lead on Mobile App Launch | Members first, Engineering | Correct grouping and team | Pass | 12:11:43.335 | 12:11:47.554 | 4.219 | Slow |
| T6 | A | Create and reopen | One task, Lead, Engineering, Mobile App Launch, 31 Dec | CEO-108 matched | Pass | 12:12:45.288 / 12:13:02.699 | 12:12:48.989 / 12:13:07.163 | 3.701 / 4.464 | Slow / Slow |
| T7 | A | Open Filter | No Todos | Every kind, Tasks, Errors | Pass | 12:13:11.232 | 12:13:14.710 | 3.478 | Slow |
| O1 | D | Open To-do and picker | Empty, own open tasks only | CEO-105, CEO-106, CEO-107 | Pass | 12:13:38.598 | 12:13:42.334 | 3.736 | Slow |
| O2 | D | Add staging step | 20 Dec, CEO-105 link | Both shown | Pass | 12:14:13.478 | 12:14:20.609 | 7.131 | Too slow, Adding at 12:14:16.826 |
| O3 | D | Add warranty | No date or link | No task reset | Pass | 12:14:30.071 | 12:14:40.153 | 10.082 | Too slow |
| O4 | D | Tick, restore, rename, reload, date | Done fold, saved edit, red date | All matched | Pass | 12:14:43.899 / 12:15:02.702 / 12:15:08.317 / 12:15:22.169 / 12:15:26.844 | 12:14:45.015 / 12:15:03.534 / 12:15:14.670 / 12:15:26.844 / 12:15:30.869 | 1.116 / 0.832 / 6.353 / 4.675 / 4.025 | Acceptable / Fast / Too slow / Slow / Slow |
| O5 | D | Open CEO-105, add step, close | Private list and linked row | Spam folder in both views | Pass | 12:17:26.588 / 12:17:44.110 / 12:17:47.360 | 12:17:30.469 / 12:17:47.360 / 12:17:50.351 | 3.881 / 3.250 / 2.991 | Slow throughout |
| O6 | D | Open CEO-101 | No private section | Absent | Pass | 12:17:57.480 | 12:18:00.826 | 3.346 | Slow |
| O7 | D | Search RT27 Renew | No private result | No tasks | Pass | 12:18:26.050 | 12:18:28.208 | 2.158 | Slow |
| P1 | A | Open list, CEO-105, search RT27 Ask | No Developer to-dos | Empty list, no section, shared task only | Pass | 12:18:41.993 / 12:18:51.810 / 12:19:05.741 | 12:18:45.189 / 12:18:54.933 / 12:19:12.077 | 3.196 / 3.123 / 6.336 | Slow / Slow / Too slow. Privacy passed, change time unknown |
| P2 | C | Open CEO-105 and CEO-108 | Absent then empty section | No Developer rows, No steps yet. | Pass | 12:19:38.126 / 12:19:42.047 | 12:19:40.621 / 12:19:44.537 | 2.495 / 2.490 | Slow / Slow |
| Z1 | D | Delete warranty, staging and spam rows, reload | Three removals persist | Nothing to do yet. | Pass | 12:22:22.859 / 12:22:36.188 / 12:22:36.603 / 12:22:37.003 | 12:22:23.298 / 12:22:36.603 / 12:22:37.003 / 12:22:37.434 | 0.439 / 0.415 / 0.400 / 0.431 | Fast throughout |
