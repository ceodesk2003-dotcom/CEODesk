# CEODesk retest 24 | Home search

## 1. Summary

Saturday, 19 December 2026 in India · TEST Company · **16 Pass / 9 Fail / 0 Unverified** across 25 functional steps. S0 adds one approval pass.  
W1 passed. No generated sentences appeared in search results. W2 controls worked, although H6 added a second blocker filter.  
W9 showed no extra tasks or forbidden buttons. In D1, an extra filter hid the Developer’s authorized blocked task.  
Median time to final widgets was **0.765 s** across 25 searches. Six changed after first display.  
**Hold release of Home search.** Fix the wrong actions and disappearing results first. “New team” changed to “Invite someone”.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| W1 · Widgets only | Works | H1–H17, C1–D5 | No added prose, summary or separate count line. Task status groups had their own counts. H15 had an extra widget. |
| W2 · Controls | Works | H2, H6, H9 | Status, removal, date and person controls worked. Days had no ×. “With blockers” appeared in addition to “Blocked”. |
| W3 · Own name | Works | H3, C1, D5 | No self-name filter. Other people had removable controls. |
| W4 · Empty results | Works | H3, H10, H16 | “No tasks”, “No projects” and “Nothing found” stayed inside widgets. |
| W5 · Action buttons | Partly works | H11–H13 | Error opened with the right title. Task and team queries settled on different actions. |
| W6 · Places | Works | H1, H14 | No “Open Tasks” under the list. Enter on “Open Notifications” opened Notifications. |
| W7 · Questions | Partly works | H15, D2 | CEO received an extra task list. One question and one answer remained after reopening. Developer saw records and stayed on Home. |
| W8 · Task rows | Works | H1 | No view toolbar, Filter, List, Board, Mine or Everyone. |
| W9 · Same access | Partly works | C2, D1–D5 | No task outside the reference lists appeared. D1 lost CEO-105. The task comparison alone cannot establish every person or report permission. |
| W10 · Typing errors | Does not work | H17 | “blokced taks” added “To-dos” and returned “No tasks”. |

## 3. Screen text

The following blocks follow the screen from top to bottom. Bracketed labels identify observations. I transcribed Chrome’s accessible text, used its heading counts, combined text fragments within rows and omitted repeated avatar names. The × and ✓ symbols represent remove controls and selected menu items. Pixel-level punctuation and the presentation of linked task keys can differ. “Pending” and “Finished” are the row labels shown for “To do” and “Done”.

**W1 violations found: none.** Report descriptions and the D3 company message belong to existing records. The H15 answer is on GodsEye. H18 shows ordinary Home after clearing the query.

**Access reference.** TEST Lead and TEST Developer each had “Everyone” selected before their cross-team tests. Both lists showed CEO-105, CEO-101, CEO-107, CEO-106 and “Show 1 finished”. Expanding it showed CEO-104. Neither list included CEO-102 or CEO-103. TEST Developer had no “Ask GodsEye” in the side menu.

### H1 · blocked tasks

```text
Tasks
Blocked ×
Blocked 2
CEO-105 Verify password reset email on staging TEST Developer, assigned by TEST Lead Mobile App Launch Due 22 Dec Blocked
CEO-103 Draft a five-minute mobile demo script for pilot customers TEST Admin Due 23 Dec Blocked
```

### H2 · Blocked → To do → ×

```text
[Status menu]
Open
Backlog
To do
In progress
Blocked ✓
In review
Done
Canceled

[To do]
Tasks
To do ×
Pending 3
CEO-101 Prepare launch readiness checklist TEST Lead, assigned by TEST CEO Mobile App Launch Due 21 Dec Pending
CEO-107 RT20 Check sign-out on Android TEST Developer, assigned by TEST Lead Mobile App Launch Due 23 Dec Pending
CEO-106 RT20 Check sign-in on iPhone TEST Developer, assigned by TEST Lead Mobile App Launch Due 24 Dec Pending
[Hover card] TEST Lead Tech Lead

[After ×]
Tasks
Blocked 2
CEO-105 Verify password reset email on staging TEST Developer, assigned by TEST Lead Mobile App Launch Due 22 Dec Blocked
CEO-103 Draft a five-minute mobile demo script for pilot customers TEST Admin Due 23 Dec Blocked
Pending 3
CEO-101 Prepare launch readiness checklist TEST Lead, assigned by TEST CEO Mobile App Launch Due 21 Dec Pending
CEO-107 RT20 Check sign-out on Android TEST Developer, assigned by TEST Lead Mobile App Launch Due 23 Dec Pending
CEO-106 RT20 Check sign-in on iPhone TEST Developer, assigned by TEST Lead Mobile App Launch Due 24 Dec Pending
Show 2 finished
```

### H3 · my tasks

```text
Tasks
No tasks
```

### H4 · TEST Developer

```text
Tasks
TEST Developer ×   TEST Engineering ×
Blocked 1
CEO-105 Verify password reset email on staging TEST Developer, assigned by TEST Lead Mobile App Launch Due 22 Dec Blocked
Pending 2
CEO-107 RT20 Check sign-out on Android TEST Developer, assigned by TEST Lead Mobile App Launch Due 23 Dec Pending
CEO-106 RT20 Check sign-in on iPhone TEST Developer, assigned by TEST Lead Mobile App Launch Due 24 Dec Pending
Show 1 finished
```

### H5 · TEST Engineering

```text
Tasks
TEST Engineering ×
Blocked 1
CEO-105 Verify password reset email on staging TEST Developer, assigned by TEST Lead Mobile App Launch Due 22 Dec Blocked
Pending 3
CEO-101 Prepare launch readiness checklist TEST Lead, assigned by TEST CEO Mobile App Launch Due 21 Dec Pending
CEO-107 RT20 Check sign-out on Android TEST Developer, assigned by TEST Lead Mobile App Launch Due 23 Dec Pending
CEO-106 RT20 Check sign-in on iPhone TEST Developer, assigned by TEST Lead Mobile App Launch Due 24 Dec Pending
Show 1 finished
```

### H6 · blocked reports in the last 7 days

```text
[First]
Reports
Last 7 days   Blocked ×
Today
CEO-102 Identify two pilot customers for the demo Blocked TEST Admin TEST Sales Blocker: CEO-103 Draft a five-minute mobile demo script for pilot customers: RT20 waiting for the pilot customer list
Android sign-in passed. Blocked TEST Developer TEST Engineering Blocker: Need staging inbox access from TEST Lead.

[Final]
Reports
Last 7 days   Blocked ×   With blockers ×
Today
CEO-102 Identify two pilot customers for the demo Blocked TEST Admin TEST Sales Blocker: CEO-103 Draft a five-minute mobile demo script for pilot customers: RT20 waiting for the pilot customer list
Android sign-in passed. Blocked TEST Developer TEST Engineering Blocker: Need staging inbox access from TEST Lead.

[Day menu]
Today
Yesterday
This week
Last week
Last 7 days ✓
This month
Last month
Last 30 days

[After selection]
Reports
Last 30 days   Blocked ×   With blockers ×
Today
CEO-102 Identify two pilot customers for the demo Blocked TEST Admin TEST Sales Blocker: CEO-103 Draft a five-minute mobile demo script for pilot customers: RT20 waiting for the pilot customer list
Android sign-in passed. Blocked TEST Developer TEST Engineering Blocker: Need staging inbox access from TEST Lead.

[Panel title] TEST Developer’s report
```

### H7 · Mobile App Launch

```text
[First]
Tasks
Mobile App Launch ×
Blocked 1
CEO-105 Verify password reset email on staging TEST Developer, assigned by TEST Lead Mobile App Launch Due 22 Dec Blocked
Pending 3
CEO-101 Prepare launch readiness checklist TEST Lead, assigned by TEST CEO Mobile App Launch Due 21 Dec Pending
CEO-107 RT20 Check sign-out on Android TEST Developer, assigned by TEST Lead Mobile App Launch Due 23 Dec Pending
CEO-106 RT20 Check sign-in on iPhone TEST Developer, assigned by TEST Lead Mobile App Launch Due 24 Dec Pending
Show 1 finished
People
Mobile App Launch ×
TEST Lead Tech Lead TEST Engineering (lead) 1 open
TEST Developer Developer TEST Engineering 3 open
Reports
Last 7 days   Mobile App Launch ×
No reports

[Final]
Tasks
Mobile App Launch ×
Blocked 1
CEO-105 Verify password reset email on staging TEST Developer, assigned by TEST Lead Mobile App Launch Due 22 Dec Blocked
Pending 3
CEO-101 Prepare launch readiness checklist TEST Lead, assigned by TEST CEO Mobile App Launch Due 21 Dec Pending
CEO-107 RT20 Check sign-out on Android TEST Developer, assigned by TEST Lead Mobile App Launch Due 23 Dec Pending
CEO-106 RT20 Check sign-in on iPhone TEST Developer, assigned by TEST Lead Mobile App Launch Due 24 Dec Pending
Show 1 finished
```

### H8 · who leads engineering

```text
People
TEST Engineering ×   Leads ×
TEST Lead Tech Lead TEST Engineering (lead) 1 open

[After Enter] TEST Engineering
[Selected tab] People
```

### H9 · tasks of TEST Admin

```text
Tasks
TEST Admin ×
Blocked 1
CEO-103 Draft a five-minute mobile demo script for pilot customers TEST Admin Due 23 Dec Blocked
Show 1 finished

[Menu]
TEST Lead
TEST Developer
TEST CEO
TEST Admin ✓

[After selection]
Tasks
TEST Lead ×
Pending 1
CEO-101 Prepare launch readiness checklist TEST Lead, assigned by TEST CEO Mobile App Launch Due 21 Dec Pending
```

### H10 · projects

```text
Projects
RT23 Android beta TEST Engineering Led by TEST Lead 0 open
RT23 Pilot demo TEST Sales Led by TEST CEO 0 open
Mobile App Launch TEST Engineering Led by TEST Lead 1 blocked 4 open
```

### H10b · finished projects

```text
Projects
Finished ×
No projects
```

### H11 · add task: update the pilot customer list

```text
New to-do
```

### H12 · report a bug: sign-in page freezes on iPhone

```text
New error

[Dialog selection] Error
[Title] Sign-in page freezes on iPhone
```

### H13 · new team

```text
[First] New team
[Final] Invite someone
```

### H14 · notifications

```text
Open Notifications

[Page title] Notifications
```

### H15 · why is CEO-105 blocked?

```text
Ask GodsEye
Tasks
Blocked ×
Blocked 2
CEO-105 Verify password reset email on staging TEST Developer, assigned by TEST Lead Mobile App Launch Due 22 Dec Blocked
CEO-103 Draft a five-minute mobile demo script for pilot customers TEST Admin Due 23 Dec Blocked

[Question] why is CEO-105 blocked?
[First answer line] Task CEO-105 ("Verify password reset email on staging") is blocked because TEST Developer needs access to the staging inbox.
```

### H16 · docs about pricing

```text
Docs
Nothing found
```

### H17 · blokced taks

```text
Tasks
Blocked ×   To-dos ×
No tasks
```

### H18 · Escape

```text
[Greeting] Hi TEST,
[Empty box] Search tasks, people, reports, docs…
Ask GodsEye
Ask about any task, person or report
Start asking
What should I focus on today?
What’s pending across the company?
Where are we falling behind?
Yesterday
Nothing was finished or reported yesterday.
Needs you
Verify password reset email on staging Blocked TEST Developer TEST Engineering “Need staging inbox access from TEST Lead.”
Draft a five-minute mobile demo script for pilot customers Blocked TEST Admin TEST Sales “CEO-103 Draft a five-minute mobile demo script for pilot customers: RT20 waiting for the pilot customer list”
Today
No plans for today. Plans come from the “Next” line of earlier daily reports; reports sent today show here tomorrow.
```

### C1 · my tasks

```text
Tasks
Pending 1
CEO-101 Prepare launch readiness checklist TEST Lead, assigned by TEST CEO Mobile App Launch Due 21 Dec Pending
```

### C2 · TEST Sales

```text
[First]
Tasks
Open ×   TEST Sales ×
No tasks
People
TEST Sales ×
TEST CEO CEO TEST Engineering, TEST Sales Admin 0 open
TEST Admin Operations TEST Sales Admin 0 open
Reports
Last 7 days   TEST Sales ×
No reports

[Final]
Tasks
TEST Sales ×
No tasks
```

### D1 · blocked tasks

```text
[First]
Tasks
Blocked ×
Blocked 1
CEO-105 Verify password reset email on staging TEST Developer, assigned by TEST Lead Mobile App Launch Due 22 Dec Blocked

[Final]
Tasks
Blocked ×   To-dos ×
No tasks
```

### D2 · why is CEO-105 blocked?

```text
Tasks
Blocked ×
Blocked 1
CEO-105 Verify password reset email on staging TEST Developer, assigned by TEST Lead Mobile App Launch Due 22 Dec Blocked
```

### D3 · new team

```text
Results
Nothing found
```

### D3b · new project

```text
Messages
TEST CEO We’re launching the mobile app. Engineering will test sign-in and Sales will prepare a customer demo. Please flag blockers in your daily report. Company, 19 Dec
```

### D4 · TEST Admin

```text
[First]
Tasks
Open ×   TEST Admin ×
No tasks
Reports
Last 7 days   TEST Admin ×
No reports

[Final]
Tasks
TEST Admin ×
No tasks
```

### D5 · my tasks

```text
Tasks
Blocked 1
CEO-105 Verify password reset email on staging TEST Developer, assigned by TEST Lead Mobile App Launch Due 22 Dec Blocked
Pending 2
CEO-107 RT20 Check sign-out on Android TEST Developer, assigned by TEST Lead Mobile App Launch Due 23 Dec Pending
CEO-106 RT20 Check sign-in on iPhone TEST Developer, assigned by TEST Lead Mobile App Launch Due 24 Dec Pending
Show 1 finished

[Expanded, in place of Show 1 finished]
Finished 1
CEO-104 Test sign-in with a valid account on Android TEST Developer, assigned by TEST Lead Mobile App Launch Finished
Hide finished
```

## 4. Changes after first show

Times are UTC on 19 December. Elapsed times start at the end of text entry. Each row describes a change without further input. Section 3 contains both readings.

| Step | First seen UTC | First display | Final UTC | Final display |
|---|---|---|---|---|
| H6 | 11:03:45.031 · 0.624 s | Last 7 days, Blocked, two reports | 11:03:45.172 · 0.765 s | Added “With blockers”. Both reports remained. |
| H7 | 11:04:01.686 · 0.400 s | Tasks, People, Reports | 11:04:02.814 · 1.528 s | Only Tasks remained. |
| H13 | 11:05:05.058 · 0.403 s | New team | 11:05:05.197 · 0.542 s | Invite someone |
| C2 | 11:06:33.302 · 0.427 s | Open Sales tasks, two people, no reports | 11:06:34.284 · 1.409 s | Only Sales tasks remained, empty. |
| D1 | 11:07:04.210 · 0.921 s | Blocked, CEO-105 | 11:07:05.343 · 2.054 s | “To-dos” appeared and CEO-105 disappeared. |
| D4 | 11:07:35.088 · 0.432 s | Open tasks and Reports for TEST Admin, both empty | 11:07:35.649 · 0.993 s | Only empty Tasks remained. |

## 5. User actions

| Step | Message | Asked UTC | Answer observed UTC | Answer |
|---|---|---|---|---|
| S0 | Action needed: S0. For the twenty-fourth retest in TEST Company: (1) I type searches on Home as TEST CEO, TEST Lead and TEST Developer; (2) I open the "New task", "New error" and "New team" windows from Home and close them without creating anything; (3) as TEST CEO I let Home send one question to GodsEye ("why is CEO-105 blocked?"), which adds one chat to TEST CEO's GodsEye history. I do not create, change or delete anything else, and I do not sign in to Google Drive. Do you approve? | ≈11:00:56 | ≈11:01:46 | yes |

Approval times use the nearest available clock readings. Only the approved CEO question was sent. I cancelled the New error dialog. No item was created or deleted, no invitation was sent, and no database or Drive access was used.

## 6. New problems

| Step | Observed screen | Expected result |
|---|---|---|
| H4 | The Tasks header had Developer and Engineering controls. The screen ended at “Show 1 finished”. | Open and Developer controls, then Reports with the 19 December blocker. |
| H5 | Engineering showed the correct four open tasks and a finished fold. No People or Reports appeared. | Include the three team members and seven-day reports. I counted the missing named widgets as a failure despite the “up to three” limit. |
| H6 | A second removable “With blockers” control appeared. The two rows and all interactions stayed correct. | Last 7 days and Blocked were sufficient. Recorded as an additional finding. |
| H7 | The project’s two people and its empty Reports widget vanished after the first reading. | Keep all three widgets. |
| H8 | Enter opened “TEST Engineering” with “People” selected and the team roster. | Open TEST Lead’s own page. |
| H11 | One “New to-do” button. Repeat at 11:08:01.550–11:08:02.000 gave the same result. | “New task” with “Update the pilot customer list”. The requested dialog was unavailable, so the title remains unverified. |
| H13 | The only button changed to “Invite someone”. Repeat at 11:08:06.083–11:08:06.540 also gave “Invite someone”. | A stable “New team” button. The intended dialog could not be checked. I did not click the replacement action. |
| H15 | “Ask GodsEye” appeared above both blocked tasks, including unrelated CEO-103. | One button only. The send and history checks passed. |
| H17, D1 | “Blocked” and “To-dos” appeared together above “No tasks”. D1 initially had the correct row. | H17 should show CEO-105 and CEO-103. D1 should keep CEO-105 only. |
| D3 | “new project” showed a Company announcement. | The forbidden button was absent, which passes the access check. The message did not answer the request. |

## 7. Full step record

All times are UTC on 19 December 2026. The three test profiles used 1440 × 860 windows. I sent a hard reload to each of five visible app windows. An existing CEO tab retained an old query, so I used fresh windows in the same signed-in profiles. The unused Admin window measured 1440 × 847. No searches ran there.

Search timing runs from the end of text entry to the first observation of the final widget state. Browser observation adds delay and can miss very short states. Interaction and GodsEye generation times are excluded. H2 measures both control changes together. H18 measures Escape. H10 and D3 list both searches in order. The median excludes retries, H2, H18 and S0. Of 25 searches, 14 were Fast, 8 Acceptable and 3 Slow. None exceeded five seconds.

| ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---|---|
| S0 | User | Request consent | Wait for yes | Approved | Pass | ≈11:00:56 | ≈11:01:46 | ≈50 | User wait |
| H1 | A | blocked tasks | Blocked only, open CEO-105 | Both rows correct. CEO-105 opened and closed. | Pass | 11:03:01.946 | 11:03:02.594 | 0.648 | Fast |
| H2 | A | Blocked → To do → × | Three to do, then five open and two folded | Correct rows and menu. To do appeared in 0.947 s. Removal took 0.725 s. | Pass | 11:03:23.071 | 11:03:24.815 | 1.744 | Acceptable |
| H3 | A | my tasks | Empty Tasks, no name | No tasks, no control. | Pass | 11:03:30.092 | 11:03:30.735 | 0.643 | Fast |
| H4 | A | TEST Developer | Open tasks and seven-day report | Tasks only. Team replaced Open. Report missing. | Fail | 11:03:33.271 | 11:03:33.905 | 0.634 | Fast |
| H5 | A | TEST Engineering | Tasks, People and Reports | Correct open tasks. No People or Reports. | Fail | 11:03:36.485 | 11:03:37.124 | 0.639 | Fast |
| H6 | A | blocked reports in the last 7 days | Two reports, adjustable days, report panel | Both rows remained after changing days. Panel opened. Extra With blockers appeared. | Pass | 11:03:44.407 | 11:03:45.172 | 0.765 | Fast |
| H7 | A | Mobile App Launch | Tasks, People and Reports | People and Reports disappeared. | Fail | 11:04:01.286 | 11:04:02.814 | 1.528 | Acceptable |
| H8 | A | who leads engineering | One lead, Enter opens that person | Correct row. Enter opened team People. | Fail | 11:04:06.215 | 11:04:09.009 | 2.794 | Slow |
| H9 | A | tasks of TEST Admin | Admin tasks then Lead only | CEO-103 and one folded. Switching showed only CEO-101. | Pass | 11:04:17.588 | 11:04:17.963 | 0.375 | Fast |
| H10 | A | projects → finished projects | Three projects Finished and No projects | All three listed. Matched. | Pass | 11:04:27.968<br>11:04:31.866 | 11:04:28.348<br>11:04:32.236 | 0.380<br>0.37 | Fast<br>Fast |
| H11 | A | add task: update the pilot customer list | New task with supplied title | New to-do only. Title unverified. | Fail | 11:04:42.481 | 11:04:43.769 | 1.288 | Acceptable |
| H12 | A | report a bug: sign-in page freezes on iPhone | New error with supplied title | Error selected. Correct title. Cancelled. | Pass | 11:04:53.166 | 11:04:54.433 | 1.267 | Acceptable |
| H13 | A | new team | New team dialog | Button changed to Invite someone. Dialog unverified. | Fail | 11:05:04.655 | 11:05:05.197 | 0.542 | Fast |
| H14 | A | notifications | Open Notifications and navigate | Enter opened Notifications. Returned Home. | Pass | 11:05:08.535 | 11:05:08.919 | 0.384 | Fast |
| H15 | A | why is CEO-105 blocked? | One button, one send | Extra Tasks widget. Enter sent once. One copy on return. | Fail | 11:05:20.682 | 11:05:22.251 | 1.569 | Acceptable |
| H16 | A | docs about pricing | Docs results or empty line | Docs and Nothing found. | Pass | 11:05:52.919 | 11:05:54.200 | 1.281 | Acceptable |
| H17 | A | blokced taks | Same as H1 | To-dos filter hid both tasks. | Fail | 11:05:57.154 | 11:05:57.822 | 0.668 | Fast |
| H18 | A | Escape | Cleared box and usual Home | Greeting and briefing restored. | Pass | 11:06:08.405 | 11:06:08.780 | 0.375 | Fast |
| C1 | C | my tasks | CEO-101 without own-name control | Matched. | Pass | 11:06:19.418 | 11:06:20.066 | 0.648 | Fast |
| C2 | C | TEST Sales | No extra tasks | No tasks in either reading. | Pass | 11:06:32.875 | 11:06:34.284 | 1.409 | Acceptable |
| D1 | D | blocked tasks | CEO-105 only | Correct row disappeared. No unauthorized task. | Fail | 11:07:03.289 | 11:07:05.343 | 2.054 | Slow |
| D2 | D | why is CEO-105 blocked? | Records only, no GodsEye | CEO-105. Enter stayed on Home. | Pass | 11:07:14.321 | 11:07:16.120 | 1.799 | Acceptable |
| D3 | D | new team → new project | No creation button No creation button | Nothing found. Company message only. | Pass | 11:07:26.036<br>11:07:30.333 | 11:07:28.176<br>11:07:31.948 | 2.140<br>1.615 | Slow<br>Acceptable |
| D4 | D | TEST Admin | No extra tasks | No tasks in either reading. | Pass | 11:07:34.656 | 11:07:35.649 | 0.993 | Fast |
| D5 | D | my tasks | Three open, CEO-104 folded, no name filter | Matched. Expanded and confirmed CEO-104. | Pass | 11:07:39.397 | 11:07:39.793 | 0.396 | Fast |

Additional control readings in UTC follow.

| Step | Action | Start | Visible | Seconds | Class |
|---|---|---|---|---|---|
| H2 | Select To do | 11:03:23.071 | 11:03:24.018 | 0.947 | Fast |
| H2 | Remove To do | 11:03:24.090 | 11:03:24.815 | 0.725 | Fast |
| H6 | Select Last 30 days | 11:03:53.343 | 11:03:54.067 | 0.724 | Fast |
| H9 | Select TEST Lead | 11:04:26.553 | 11:04:27.248 | 0.695 | Fast |

