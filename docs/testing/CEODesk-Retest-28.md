# CEODesk · Retest 28 · Home search and task panel

## 1. Summary

- Sunday, 20 December 2026 in India · TEST Company · **14 Pass / 1 Fail / 0 Unverified** across 15 test steps. S0 is separate.
- Median baseline 2.183 s. Raw / net seconds were H1 2.151 / −0.032, H2 2.313 / 0.130, H3 2.702 / 0.519 and H4 3.052 / 0.869.
- H2 failed. The title was correct, but the owner stayed TEST CEO and the team was empty.
- R1–R5 passed. The cleared draft stayed empty after return and reload. A fresh search refilled it.
- CEO-108 ended with TEST Lead, TEST Engineering, Mobile App Launch and 31/12/2026. “Assigned on” changed to “Today, 9:53”. CEO-103 still had no project.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| R1 | Works | E1–E3 | Three entry points opened the same editor. Escape and Cancel preserved the values. Saved owner and project changes appeared in the panel. |
| R2 | Works | E4 | Red “Choose a project” and “Fill in Project.” No project saved. |
| R3 | Works | E3 | The warning appeared before adding a non-member. I clicked Cancel. |
| R4 | Works | E5 | Clearing reverted on blur. Hard reloads confirmed 31, 30 and 31 December. |
| R5 | Works | E6 | All three fields were plain text for TEST Developer. |
| K3 | Partly works | H2 | Button and title passed. Owner and team failed. |
| N5 | Works | H5, H6 | Cleared draft stayed away. A new query filled the box again. |
| T | Works | B1, H1–H6 | Command menu took 3.401, 1.707 and 2.183 s. All four timed search targets passed after subtraction. |
| Assignment notification | Works | E7 | “TEST CEO assigned you CEO-108” appeared for TEST Developer. |

## 3. Screen text

### Home searches

| Step | Search text | Result from top to bottom |
|---|---|---|
| H1 | add task: update the pilot customer list | New task |
| H2 | add task: check the reset email for TEST Developer | New task |
| H3 | report a bug: checkout freezes on iPhone | New error |
| H4 | docs about pricing | Docs<br>Nothing found |
| H5 | new to-do call the bank | New to-do |
| H6 | new to-do call the bank | New to-do |

No extra sentence appeared under the search box. H1 and H3 were left unopened.

**H2 · “New task”** opened from 04:18:20.979 to 04:18:22.087 UTC, 1.108 s raw and −1.075 s net.

| Field or control | Screen value |
|---|---|
| Kind | Task selected, Error available |
| Close | Close |
| Title | Check the reset email |
| Description | Empty, “Add details” |
| Assign to | TEST CEO (you) |
| Due | dd/mm/yyyy |
| Team | Choose a team |
| Project | Choose a project |
| Priority | Medium |
| Footer | Cmd Enter to save · Cancel · Create task |

The second reading still showed the same owner and team. I clicked “Cancel”.

**H5 and H6 · “To-do”**. The add box first showed “Call the bank”. The first clear attempt left “Call the ban”. I repeated H5 and confirmed “Add a to-do” as the empty placeholder before leaving. It showed “Add a to-do” after Home → To-do and after hard reload. H6 showed “Call the bank” again, then “Add a to-do” after clearing. No to-do was added.

### Panel readings

| Step and state | Assigned to | Team | Project | Due |
|---|---|---|---|---|
| E1, CEO-108 | TEST Lead | TEST Engineering | Mobile App Launch | 31/12/2026 |
| E2, first save | TEST Developer | TEST Engineering | Mobile App Launch | 31/12/2026 |
| E2, second save | TEST Lead | TEST Engineering | Mobile App Launch | 31/12/2026 |
| E3, beta save and after Cancel | TEST Lead | TEST Engineering | RT23 Android beta | 31/12/2026 |
| E3, restored | TEST Lead | TEST Engineering | Mobile App Launch | 31/12/2026 |
| E4, CEO-103 before and after | TEST Admin | TEST Sales | Choose a project (red) | 23/12/2026 |
| E5, CEO-108 | TEST Lead | TEST Engineering | Mobile App Launch | dd/mm/yyyy while cleared → 31/12/2026 on blur → 31/12/2026 after reload → 30/12/2026 after reload → 31/12/2026 after reload |
| E6, CEO-105 | TEST Developer | TEST Engineering | Mobile App Launch | 2026-12-22 |

CEO-108 showed “Pending”. “Assigned on” changed from “Yesterday, 17:42” to “Today, 9:53”. It still showed “Today, 9:53” after restoration. CEO-103 and CEO-105 showed “Blocked”. CEO-105 showed “Yesterday, 11:02” under “Assigned on”.

### Editor and dropdowns

The window title was “Owner, team and project”. Its second line was “CEO-108 RT27 Check the demo script” or “CEO-103 Draft a five-minute mobile demo script for pilot customers”. The fields were “Assign to”, “Team” and “Project”, followed by “Cancel” and “Save”. The table above gives the field values at each saved state. E5 used the date field directly. E6 opened no editor.

| Step | Dropdown | Entries from top to bottom, with group headings in bold |
|---|---|---|
| E1, E2, Mobile App Launch | Assign to | TEST Lead<br>TEST Developer<br>**Not on this project yet**<br>TEST CEO (you)<br>TEST Admin |
| E1 | Team | TEST Engineering |
| E1, E3, both directions | Project | RT23 Android beta<br>Mobile App Launch |
| E3, RT23 Android beta | Assign to | TEST Lead<br>**Not on this project yet**<br>TEST Developer<br>TEST CEO (you)<br>TEST Admin |
| E4 | Project | RT23 Pilot demo |

E1 and E2 showed no warning. E3 initially showed TEST Lead, TEST Engineering and RT23 Android beta without an extra line. With TEST Developer selected instead, the first “Save” showed the following line.

> TEST Developer isn’t on RT23 Android beta. Saving adds them to the project, so they can see its other tasks too.

The buttons were “Cancel” and “Add and save”. I chose “Cancel”. The panel retained TEST Lead. No project membership changed.

E4 showed TEST Admin, TEST Sales and “Choose a project”. The label “Project” turned red and the line read “Fill in Project.” I left “RT23 Pilot demo” unselected and clicked “Cancel”.

**E7 · Notifications** at 04:28:02.805 UTC. Sender “TEST CEO”, text “TEST CEO assigned you CEO-108”, task “RT27 Check the demo script”, time “4 min ago”.

## 4. Changes after first show

No search result change was observed. These are sampled readings. The first H1 follow-up text capture was incomplete, so I repeated it with a corrected reader. The first and later direct readings both showed “New task”.

| Search | First result UTC | End of observation UTC | Observed seconds |
|---|---|---|---:|
| H1 repeat | 04:18:10.226 | 04:18:13.843 | 3.617 |
| H2 | 04:18:17.337 | 04:18:20.979 | 3.642 |
| H3 | 04:18:40.444 | 04:18:44.131 | 3.687 |
| H4 | 04:18:48.645 | 04:18:52.744 | 4.099 |
| H5 | 04:18:55.920 | 04:19:00.178 | 4.258 |
| H5 repeat | 04:19:53.316 | 04:19:57.045 | 3.729 |
| H6 | 04:20:55.872 | 04:21:00.098 | 4.226 |

## 5. User actions

S0 was the only request. Approximate UTC observations were 04:14:27 for the request and 04:15:43 for the answer “yes.” Exact chat delivery times were unavailable.

> Action needed: S0. For the twenty-eighth retest in TEST Company:
>
> 1. I reload the app and type searches on Home as TEST CEO. I open the "New task" window and close it without creating.
> 2. On CEO-108, I change the owner to TEST Developer and back to TEST Lead (each gets a notification), change the project to RT23 Android beta and back to Mobile App Launch, and change the due date to 30 December and back to 31 December.
> 3. I open "Owner, team and project" on CEO-103 and close it without saving.
> 4. As TEST Developer, I open tasks and notifications.
>
> I do not create, add or delete anything, click "Add and save", send questions to GodsEye, or sign in to Google Drive.
>
> **Do you approve?**

## 6. New problems

| Step | What I saw | Expected | Screen description |
|---|---|---|---|
| H2 · confirmed failure | The person’s name left the title, but the task would still go to the CEO. | TEST Developer and TEST Engineering | The title read “Check the reset email”. “Assign to” showed “TEST CEO (you)” and “Team” showed “Choose a team”. |
| E2 · transient observation | The previous owner was briefly visible after each editor closed. | Panel shows the saved owner | The first save initially showed TEST Lead. The second initially showed TEST Developer. Both settled correctly. No instant-update limit was specified. |

**Test limitations.** The CEO window measured 1440 × 860 at baseline. During E1 it measured 1470 × 860 at a later check. I used a verified 1440 × 860 CEO window for the saved changes and a separate 1440 × 860 Developer window. One E1 transition returned to the list. A controlled Escape repeat left the panel open. An initial E6 coordinate attempt closed the panel. I reopened it and verified all three clicks at the correct screen scale. No database or Drive access was used.

## 7. Full step record

All times are UTC on 20 December 2026. A is TEST CEO and D is TEST Developer. Multiple measurements in a row follow action order. H rows begin with search time. Other rows use the named clicks and confirmation readings. Net equals raw seconds minus 2.183 s. A negative value means the observation was faster than the median baseline. It does not mean negative app latency. Class limits in seconds are Fast below 1, Acceptable 1–2, Slow over 2 through 5, Too slow above 5.

Readings are upper bounds. E2 and E3 include time between visual checks. E4 includes a wait because the accessibility text had extra spaces. The exact appearance time was earlier or equal to the recorded time. H5’s navigation reading was delayed by the field matcher. The empty state was confirmed separately before reloading.

| ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | net | Inference |
|---|---|---|---|---|---|---|---|---|---|---|
| S0 | User | Approve test | Approval first | yes. | Approved | 04:14:27 | 04:15:43 | 76.000 | — | Approximate wait |
| B1 | A | Open ⌘K three times | Menu each time | Median 2.183 s | Pass | 04:17:24.566<br>04:17:30.917<br>04:17:35.085 | 04:17:27.967<br>04:17:32.624<br>04:17:37.268 | 3.401<br>1.707<br>2.183 | 1.218<br>-0.476<br>0.000 | Acceptable<br>Fast<br>Fast |
| H1 | A | Search for unnamed task, repeat for stability | New task under 1 s net | Correct both times | Pass | 04:17:40.633<br>04:18:07.842 | 04:17:42.784<br>04:18:10.226 | 2.151<br>2.384 | -0.032<br>0.201 | Fast<br>Fast |
| H2 | A | Search for named task | Under 1 s, Developer and Engineering | Fast, TEST CEO selected and team unset | Fail | 04:18:15.024 | 04:18:17.337 | 2.313 | 0.130 | Fast |
| H3 | A | Search for error | New error under 1 s | Matched | Pass | 04:18:37.742 | 04:18:40.444 | 2.702 | 0.519 | Fast |
| H4 | A | Search pricing docs | Docs under 2 s | Nothing found | Pass | 04:18:45.593 | 04:18:48.645 | 3.052 | 0.869 | Fast |
| H5 | A | Draft, repeat with verified clear, reload | Empty after return and reload | Empty on both checks | Pass | 04:18:53.716<br>04:19:51.507<br>04:20:44.162 | 04:18:55.920<br>04:19:53.316<br>04:20:49.476 | 2.204<br>1.809<br>5.314 | 0.021<br>-0.374<br>3.131 | Fast<br>Fast<br>Slow |
| H6 | A | Search again, open draft | Refill once | Call the bank | Pass | 04:20:53.650<br>04:21:00.099 | 04:20:55.872<br>04:21:02.197 | 2.222<br>2.098 | 0.039<br>-0.085 | Fast<br>Fast |
| E1 | A | Open task, Team, Project, Escape | Same editor, panel stays | Lists matched, panel stayed open on controlled repeat | Pass | 04:21:19.315<br>04:22:35.188<br>04:22:46.401<br>04:22:56.278 | 04:21:20.472<br>04:22:37.703<br>04:22:49.302<br>04:22:57.251 | 1.157<br>2.515<br>2.901<br>0.973 | -1.026<br>0.332<br>0.718<br>-1.210 | Fast<br>Fast<br>Fast<br>Fast |
| E2 | A | Save Developer, restore Lead | New owner and today, then Lead | Both confirmed visually | Pass | 04:23:40.726<br>04:23:58.688 | 04:23:49.918<br>04:24:08.034 | 9.192<br>9.346 | 7.009<br>7.163 | Too slow<br>Too slow |
| E3 | A | Save beta, test warning, cancel, restore | Warning before membership change | Lead retained, project restored | Pass | 04:24:11.893<br>04:24:28.099<br>04:24:36.928<br>04:24:44.063 | 04:24:23.145<br>04:24:29.905<br>04:24:38.771<br>04:24:46.825 | 11.252<br>1.806<br>1.843<br>2.762 | 9.069<br>-0.377<br>-0.340<br>0.579 | Too slow<br>Fast<br>Fast<br>Fast |
| E4 | A | Open CEO-103, test incomplete Save | Red gap, validation, no save | Red label and message, canceled | Pass | 04:24:54.575<br>04:24:59.321 | 04:24:56.895<br>04:25:10.538 | 2.320<br>11.217 | 0.137<br>9.034 | Fast<br>Too slow |
| E5 | A | Blur cleared date, reload, reload after 30 then 31 | 31, 31, 30, 31 Dec | All matched | Pass | 04:26:14.612<br>04:26:15.287<br>04:26:32.949<br>04:26:54.719 | 04:26:15.286<br>04:26:20.644<br>04:26:39.111<br>04:27:04.147 | 0.674<br>5.357<br>6.162<br>9.428 | -1.509<br>3.174<br>3.979<br>7.245 | Fast<br>Slow<br>Slow<br>Too slow |
| E6 | D | Open CEO-105, click owner, team, project | Plain text only | No editor | Pass | 04:27:19.321<br>04:27:45.412<br>04:27:47.265<br>04:27:48.746 | 04:27:20.612<br>04:27:47.265<br>04:27:48.746<br>04:27:50.362 | 1.291<br>1.853<br>1.481<br>1.616 | -0.892<br>-0.330<br>-0.702<br>-0.567 | Fast<br>Fast<br>Fast<br>Fast |
| E7 | D | Open Notifications | Assignment to CEO-108 | TEST CEO assigned you CEO-108, 4 min ago | Pass | 04:28:01.557 | 04:28:02.805 | 1.248 | -0.935 | Fast |
| Z1 | A | Reopen CEO-108 then CEO-103 | Original four fields on both | Confirmed visually | Pass | 04:28:12.501<br>04:28:16.759 | 04:28:15.477<br>04:28:18.770 | 2.976<br>2.011 | 0.793<br>-0.172 | Fast<br>Fast |

For E5, the cleared segments showed empty at 04:25:59.067. Changing the day to 30 took 1.161 s before blur and changing it back to 31 took 0.911 s. The table records the reload checks that established persistence.

