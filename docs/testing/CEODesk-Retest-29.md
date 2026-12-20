# CEODesk · Retest 29 · Home assignment and task panel

## 1. Summary

- Sunday, 20 December 2026 in India · TEST CEO · TEST Company · baseline **0.895 s**.
- H1–H4 passed. All owners, teams, titles and Team lists matched. The blank form reset correctly.
- E1 passed. E2 failed the strict visibility rule once. The old project was visible behind the closing editor. The first unobscured panel was correct.
- After reload CEO-108 showed TEST Lead, TEST Engineering, Mobile App Launch and 31/12/2026.
- **8 Pass / 1 Fail / 0 Unverified** including B1 and Z1. S0 is separate.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| K3 · Named owner | Works | H1–H4 | TEST Developer got TEST Engineering. TEST Admin got TEST Sales. TEST CEO had both teams available and neither selected. No previous draft carried over. |
| P1 · Panel after Save | Partly works | E1–E3 | All four saves produced the correct first unobscured panel. On the last save the old project was still readable in one dimmed frame. All four reopened editors were correct. |

## 3. Screen text

### Home and New task

The result under the search box was exactly “New task” in each search. No other sentence appeared.

| Step | Exact search | Title | Assign to | Team | Team list, top to bottom |
|---|---|---|---|---|---|
| H1 | add task: check the reset email for TEST Developer | Check the reset email | TEST Developer | TEST Engineering | TEST Engineering |
| H2 | add task: send the pilot price list to TEST Admin | Send the pilot price list | TEST Admin | TEST Sales | TEST Sales |
| H3 | add task: review the launch plan for TEST CEO | Review the launch plan | TEST CEO (you) | Choose a team | TEST Engineering<br>TEST Sales |
| H4 | add task: update the pilot customer list | Update the pilot customer list | TEST CEO (you) | Choose a team | TEST Engineering<br>TEST Sales |
| H4 toolbar | Top-right “New task” | Empty, “Task title” | TEST CEO (you) | Choose a team | TEST Engineering<br>TEST Sales |

All five windows showed the same remaining fields in this order.

| Field or control | Text and state |
|---|---|
| Heading | New task |
| Kind | Task selected, Error available |
| Title | See table above. Placeholder “Task title”. |
| Description | Empty, “Add details” |
| Assign to | See table above. |
| Due | Empty, dd/mm/yyyy |
| Team | See table above. No group headings. |
| Project | Choose a project |
| Priority | Medium |
| Footer | Cmd Enter to save · Cancel · Create task |

“Create task” was disabled in the empty toolbar form. I clicked “Cancel” in each window. No task was created.

### CEO-108 · RT27 Check the demo script

The initial panel showed “Pending”, “TEST Lead”, “TEST Engineering”, “Mobile App Launch” and “31/12/2026”. The window showed “Owner, team and project”, “CEO-108 RT27 Check the demo script”, “Assign to”, “Team”, “Project”, “Cancel” and “Save”.

| Save | Panel · Assigned to | Team | Project | Reopened editor · Assign to / Team / Project |
|---|---|---|---|---|
| E1 first | TEST Developer | TEST Engineering | Mobile App Launch | TEST Developer / TEST Engineering / Mobile App Launch |
| E1 return | TEST Lead | TEST Engineering | Mobile App Launch | TEST Lead / TEST Engineering / Mobile App Launch |
| E2 first | TEST Lead | TEST Engineering | RT23 Android beta | TEST Lead / TEST Engineering / RT23 Android beta |
| E2 return | TEST Lead | TEST Engineering | Mobile App Launch | TEST Lead / TEST Engineering / Mobile App Launch |

The E1 “Assign to” list was “TEST Lead” → “TEST Developer” → **Not on this project yet** → “TEST CEO (you)” → “TEST Admin”. The E2 “Project” list was “RT23 Android beta” → “Mobile App Launch”. Both lists retained their order when reopened. No “Add and save” action was taken.

“Assigned on” moved from “Today, 9:53” to “Today, 10:25” after reassignment. This timestamp stayed updated after the owner returned to TEST Lead. E3 and Z1 confirmed all four requested fields. No further edit was needed.

## 4. Changes after first show

**E2, return to Mobile App Launch.** Save was clicked at 04:56:09.441 UTC. At 04:56:10.125 the dimmed panel still read “RT23 Android beta” behind the editor. At 04:56:10.206 the editor was gone and the panel read “Mobile App Launch”. The readings were 0.081 s apart. This is the interval between captures, not a measurement of how long the old text remained visible. The restored value stayed through 04:56:13.372.

| Check | First reading UTC | End UTC | Observation |
|---|---|---|---|
| H1 search / form | 04:53:50.370 / 04:53:54.319 | 04:53:53.372 / 04:53:57.337 | Stable |
| H2 search / form | 04:54:07.669 / 04:54:11.397 | 04:54:10.708 / 04:54:14.414 | Stable |
| H3 search / form | 04:54:16.690 / 04:54:20.424 | 04:54:19.727 / 04:54:23.424 | Stable |
| H4 search / form | 04:54:33.151 / 04:54:36.879 | 04:54:36.178 / 04:54:39.911 | Stable |
| H4 toolbar | 04:54:42.191 | 04:54:45.243 | Stable |
| E1 first / return | 04:55:17.285 / 04:55:36.680 | 04:55:20.612 / 04:55:40.020 | 63 and 64 frames. No old owner observed. |
| E2 first / return | 04:55:55.560 / 04:56:10.125 | 04:55:58.803 / 04:56:13.372 | 62 frames each. One dimmed frame on return. |
| E3 | 04:56:29.506 | 04:56:32.734 | 54 frames. Stable. |

I compared the text areas in the captured frames and visually checked the first, last and changed states. Timing begins with the action. The first frame can arrive after the app has already updated. A transition between samples can go unseen.

## 5. User actions

| Step | Message | Asked UTC | Answer UTC |
|---|---|---|---|
| S0 | Action needed: S0. For the twenty-ninth retest in TEST Company, as TEST CEO: (1) I type four “add task” searches on Home, open the “New task” window each time and close it without creating. (2) On CEO-108 “RT27 Check the demo script”, I change the owner to TEST Developer and back to TEST Lead (each gets a notification), and the project to RT23 Android beta and back to Mobile App Launch. At the end, CEO-108 will have its original values. I do not create, add or delete anything, click “Add and save”, send questions to GodsEye, or sign in to Google Drive. Do you approve? | About 04:45:47 | “tes” · time unavailable |
| S0 clarification | Action needed: S0. Did you mean **yes** to approving retest 29? | Exact time unavailable | “yes” observed by 04:51:27 |

The times are observation bounds. I started browser testing after the explicit “yes”.

## 6. New problems

| Step | What I saw | Expected | Screen description |
|---|---|---|---|
| E2 return | The previous project remained readable during the closing transition. | No old value visible after the click, even briefly. | The background was darkened and part of the editor was still visible. The first fully visible panel already showed the correct project. No old value returned after the editor closed. |

The strict rule counts the dimmed frame as a failure. The evidence shows a transition while closing. It does not establish a stale value in the open panel after closure or a persistence error.

## 7. Full step record

All times are UTC on 20 December 2026. A means TEST CEO. The test window was 1440 × 860. I hard-reloaded the four visible CEODesk tabs. The first CEO tab showed inconsistent screen and menu readings. I discarded that preliminary baseline, opened Home in a fresh tab in the same profile and verified that the menu closed between trials. The three valid readings were 0.903, 0.895 and 0.645 s. Their median was 0.895 s.

Net equals measured seconds minus 0.895 s. Negative values mean the reading was faster than the median baseline. Fast is below 1 s, Acceptable 1–2 s, Slow over 2–5 s and Too slow above 5 s. Multiple entries follow action order. H timings cover the search and form separately. E3 measures the row click after the hard reload started at 04:56:25.557 UTC.

| ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | net | Inference |
|---|---|---|---|---|---|---|---|---|---|---|
| S0 | User | Approve scope | Explicit yes | yes | Approved | ≈04:45:47 | By 04:51:27 | ≈340 | — | User wait |
| B1 | A | ⌘K three times | Command menu | Results each time | Pass | 04:53:22.517<br>04:53:27.458<br>04:53:32.417 | 04:53:23.420<br>04:53:28.353<br>04:53:33.062 | 0.903<br>0.895<br>0.645 | 0.008<br>0.000<br>−0.250 | Fast throughout |
| H1 | A | Developer search, open | Under 1 s net, Developer and Engineering | Both correct | Pass | 04:53:49.740<br>04:53:53.372 | 04:53:50.370<br>04:53:54.319 | 0.630<br>0.947 | −0.265<br>0.052 | Fast / Fast |
| H2 | A | Admin search, open | Admin and Sales | Matched | Pass | 04:54:07.060<br>04:54:10.708 | 04:54:07.669<br>04:54:11.397 | 0.609<br>0.689 | −0.286<br>−0.206 | Fast / Fast |
| H3 | A | CEO search, open | CEO, both teams available | Matched | Pass | 04:54:16.328<br>04:54:19.727 | 04:54:16.690<br>04:54:20.424 | 0.362<br>0.697 | −0.533<br>−0.198 | Fast / Fast |
| H4 | A | No owner, open, toolbar | CEO, unset team, blank toolbar title | No carryover | Pass | 04:54:32.778<br>04:54:36.178<br>04:54:41.488 | 04:54:33.151<br>04:54:36.879<br>04:54:42.191 | 0.373<br>0.701<br>0.703 | −0.522<br>−0.194<br>−0.192 | Fast throughout |
| E1 | A | Save Developer, restore Lead | Immediate and stable | Both correct, including reopen | Pass | 04:55:16.329<br>04:55:35.730 | 04:55:17.285<br>04:55:36.680 | 0.956<br>0.950 | 0.061<br>0.055 | Fast / Fast |
| E2 | A | Save beta, restore Mobile | No old project visible | One dimmed frame on return | Fail | 04:55:54.609<br>04:56:09.441 | 04:55:55.560<br>04:56:10.206 | 0.951<br>0.765 | 0.056<br>−0.130 | Fast / Fast |
| E3 | A | Reopen after reload | Four initial values | All matched | Pass | 04:56:28.794 | 04:56:29.506 | 0.712 | −0.183 | Fast |
| Z1 | A | Read final panel | No correction needed | Original owner, team, project and due date | Pass | 04:57:17.271 | 04:57:17.513 | 0.242 | −0.653 | Fast |

