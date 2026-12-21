# CEODesk retest 36 — Escape and status alignment

## 1. Summary

Monday, 21 December 2026 in India · TEST Company · **6 Pass / 0 Fail / 0 Unverified**, including S0.  
E1–E4 passed. The first Escape closed only the menu in all four places. Later presses closed one layer each.  
L1 passed at the 2 px limit. No text was clipped or overlapped. No app data was saved or created.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| E1 · Task panel | Works | E1 | The arrow changed from up to down. CEO-106 stayed open and Pending. The next Escape returned to Tasks. |
| E2 · New project | Works | E4 | The Team menu closed first. The project window closed next. The sidebar was unchanged. |
| E3 · Task windows | Works | E2, E3 | New task took two presses. The nested assignment window and task panel took three. |
| L1 · Status words | Works | L1 | Plain labels ended at x = 1260.5 and editable labels at x = 1262.5. The spread was 2.0 px. |

## 3. Screen text

### E1–E4 · One key press per check

| Step and place | Open menu | After first Escape | After second Escape | After third Escape |
|---|---|---|---|---|
| E1 · “CEO-106” / “RT20 Check sign-in on iPhone” | “Status” with “Pending” selected and arrow up | Menu closed. Arrow down. Panel open. “Pending” unchanged. | Panel closed. “Tasks” showed CEO-106 as “Pending”. | — |
| E2 · “New task” | “Team” with “TEST Engineering” selected | Menu closed. “New task” stayed open with “TEST Engineering”. | Window closed. “Tasks” returned. No draft prompt or new task. | — |
| E3 · “Owner, team and project” from “Assigned to” | “Team” with “TEST Engineering” selected | Menu closed. The window still showed “TEST Developer (you)”, “TEST Engineering” and “Mobile App Launch”. | Window closed. CEO-106 stayed open. “Assigned to” showed “TEST Developer”, “Team” showed “TEST Engineering” and “Project” showed “Mobile App Launch”. | Panel closed. “Tasks” returned. |
| E4 · “New project” | “Team” offered “TEST Engineering” and “TEST Sales”. | Menu closed. Window stayed open. “Team” still showed “Choose a team”. | Window closed. “Projects” still showed “RT23 Pilot demo” and “New project”. | — |

The E1 menu showed “Backlog”, “Pending”, “In Progress”, “Blocked”, “In Review”, “Finished” and “Canceled”. I repeated E1 with the full menu in view to verify the arrow. The same two presses closed the same two layers.

### L1 · “Tasks” → “Everyone”

“Everyone” was already selected. I compared all four rows in one screenshot. Both Chrome windows measured **1440 × 847** logical pixels, 13 px shorter than requested. The Developer capture measured 2880 × 1694 image pixels. I divided image coordinates by two to report logical pixels from the left edge of the window.

| Task | Title | Status | Arrow | Last visible column of “g” |
|---|---|---|---|---:|
| CEO-101 | Prepare launch readiness checklist | Pending | No | 1260.5 px |
| CEO-107 | RT20 Check sign-out on Android | Pending | Yes | 1262.5 px |
| CEO-106 | RT20 Check sign-in on iPhone | Pending | Yes | 1262.5 px |
| CEO-108 | RT27 Check the demo script | Pending | No | 1260.5 px |

The largest difference was **2.0 px**. I measured the last column containing at least three bright pixels in the final letter. Three brightness thresholds gave the same result. Both arrows sat to the right of the word and extended to x = 1277 px. No overlap or clipping was visible.

## 4. User actions

**S0** was the only request. The reply was “yes”. The exact message times were unavailable. I observed approval by 03:48:49.412 UTC.

> Action needed: S0. For the thirty-sixth retest in TEST Company, as TEST Developer and TEST CEO, I open menus and windows (the task panel, New task, “Owner, team and project”, New project) and close them with Escape, without choosing any value.
>
> I do not save, create or change anything, write a comment, delete anything, send a question to GodsEye, or sign in to Google Drive.
>
> Do you approve?

## 5. New problems

**E1 setup · The original tab continued to display “Notifications”.** I clicked “Tasks” at 03:49:19.591 UTC. The address changed to the task view, but “Notifications” remained visible after 8.518 s. A hard reload also left that screen visible after 8.517 s. Opening the same address in a fresh Developer tab showed “Tasks” in 5.342 s. I used that tab for the checks. The cause is unknown. This setup issue is separate from the Escape and alignment results.

## 6. Full step record

All times are UTC on 21 December 2026. I hard-reloaded five open CEODesk tabs and used separate Chrome profiles for TEST Developer and TEST CEO. The account menus showed “TEST Company”. The dashboard addresses did not display a workspace ID. I made no database queries.

For E1–E4, the main table times the first Escape. I waited one second after each press before checking the screen. Times include that wait and the screen read, so they are upper bounds on the app response. L1 times the scroll that brought all four labels into view.

| ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---:|---|
| S0 | User | Approve test | Explicit approval | “yes” | Pass | Unknown | By 03:48:49.412 | — | Approved |
| E1 | B | Escape in Status | Only menu closes | Panel open, Pending, arrow down | Pass | 03:50:34.496 | 03:50:35.946 | 1.450 | Acceptable |
| E2 | B | Escape in Team | New task stays open | Menu closed alone | Pass | 03:51:23.999 | 03:51:25.414 | 1.415 | Acceptable |
| E3 | B | Escape in Team | Assignment window stays open | Menu closed alone, values unchanged | Pass | 03:51:52.144 | 03:51:53.553 | 1.409 | Acceptable |
| E4 | A | Escape in Team | New project stays open | Menu closed alone, team unset | Pass | 03:52:18.939 | 03:52:20.347 | 1.408 | Acceptable |
| L1 | B | Compare four rows | Within 2 px | 2.0 px | Pass | 03:52:31.532 | 03:52:32.986 | 1.454 | Acceptable |

### Other Escape readings

| Check | Start UTC | Visible UTC | Seconds | Class |
|---|---|---|---:|---|
| E1 · Second | 03:50:43.742 | 03:50:45.178 | 1.436 | Acceptable |
| E1 · Repeat first | 03:51:05.154 | 03:51:06.564 | 1.410 | Acceptable |
| E1 · Repeat second | 03:51:06.564 | 03:51:07.992 | 1.428 | Acceptable |
| E2 · Second | 03:51:25.415 | 03:51:26.836 | 1.421 | Acceptable |
| E3 · Second | 03:51:53.553 | 03:51:54.967 | 1.414 | Acceptable |
| E3 · Third | 03:52:01.625 | 03:52:03.061 | 1.436 | Acceptable |
| E4 · Second | 03:52:20.347 | 03:52:21.748 | 1.401 | Acceptable |

