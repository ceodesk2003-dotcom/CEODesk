# CEODesk retest 25 | Home search

## 1. Summary

Saturday, 19 December 2026 in India · TEST Company · **17 Pass / 1 Fail / 0 Unverified** for 18 searches. Including S0 gives 18 Pass / 1 Fail / 0 Unverified.  
All nine “no change” checks held for three seconds. The five F1 searches kept their widgets.  
Task types were correct. No extra written sentence appeared.  
Median time to final results was **0.597 s**. D2 took **6.234 s**.  
**H8 failed on the first attempt.** “who leads engineering” showed only “Ask GodsEye”. The retry found TEST Lead and opened the correct People tab.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| F1 · Keep widgets | Works | H4, H5, H7, C2, D4 | The person searches kept Tasks and Reports. The team and project searches kept Tasks, People and Reports. |
| F2 · New team | Works | H13 | “New team” stayed visible for 3.031 s. It opened the expected dialog. |
| F3 · Task kind | Works | H11, H17, D1, H19 | The draft used Task. The typo returned both blocked tasks. Developer kept CEO-105. “open bugs” selected Errors. |
| F4 · Blocked reports | Works | H6 | Only “Last 7 days” and “Blocked ×”. Both expected reports appeared. |
| F5 · Question button | Works | H15 | “Ask GodsEye” alone. Escape cleared the query. |
| F6 · Team People navigation | Partly works | H8 | No person appeared on the first attempt. When the retry returned TEST Lead, Enter opened TEST Engineering with People selected. |
| Other checks | Works | H1, H3, C1, D2, D3 | Correct personal lists. Developer saw a task record without GodsEye and no team creation action. |

## 3. Screen text

The blocks follow Chrome’s accessible reading order. I joined text fragments within each row, kept heading counts, omitted duplicate avatar labels and marked remove buttons with ×. Brackets identify observations. “Pending” is the displayed status for the tasks listed as “To do” in the brief. “Today” refers to 19 December. No extra sentence appeared outside a record.

### H1 · blocked tasks

```text
Tasks
Blocked ×
Blocked 2
CEO-105 Verify password reset email on staging TEST Developer, assigned by TEST Lead Mobile App Launch Due 22 Dec Blocked
CEO-103 Draft a five-minute mobile demo script for pilot customers TEST Admin Due 23 Dec Blocked
```

### H3 · my tasks

```text
Tasks
No tasks
```

### H4 · TEST Developer

```text
Tasks
Open ×   TEST Developer ×
Blocked 1
CEO-105 Verify password reset email on staging TEST Developer, assigned by TEST Lead Mobile App Launch Due 22 Dec Blocked
Pending 2
CEO-107 RT20 Check sign-out on Android TEST Developer, assigned by TEST Lead Mobile App Launch Due 23 Dec Pending
CEO-106 RT20 Check sign-in on iPhone TEST Developer, assigned by TEST Lead Mobile App Launch Due 24 Dec Pending
Reports
Last 7 days   TEST Developer ×
Today
Android sign-in passed. Blocked TEST Developer TEST Engineering Blocker: Need staging inbox access from TEST Lead.
```

### H5 · TEST Engineering

```text
Tasks
Open ×   TEST Engineering ×
Blocked 1
CEO-105 Verify password reset email on staging TEST Developer, assigned by TEST Lead Mobile App Launch Due 22 Dec Blocked
Pending 3
CEO-101 Prepare launch readiness checklist TEST Lead, assigned by TEST CEO Mobile App Launch Due 21 Dec Pending
CEO-107 RT20 Check sign-out on Android TEST Developer, assigned by TEST Lead Mobile App Launch Due 23 Dec Pending
CEO-106 RT20 Check sign-in on iPhone TEST Developer, assigned by TEST Lead Mobile App Launch Due 24 Dec Pending
People
TEST Engineering ×
TEST Lead Tech Lead TEST Engineering (lead) 1 open
TEST Developer Developer TEST Engineering 3 open
TEST CEO CEO TEST Engineering, TEST Sales Admin 0 open
Reports
Last 7 days   TEST Engineering ×
Today
Android sign-in passed. Blocked TEST Developer TEST Engineering Blocker: Need staging inbox access from TEST Lead.
Assigned both sign-in checks and shared the launch plan. TEST Lead TEST Engineering
```

### H6 · blocked reports in the last 7 days

```text
Reports
Last 7 days   Blocked ×
Today
CEO-102 Identify two pilot customers for the demo Blocked TEST Admin TEST Sales Blocker: CEO-103 Draft a five-minute mobile demo script for pilot customers: RT20 waiting for the pilot customer list
Android sign-in passed. Blocked TEST Developer TEST Engineering Blocker: Need staging inbox access from TEST Lead.
```

### H7 · Mobile App Launch

```text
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
```

### H8 · who leads engineering

```text
[First attempt]
Ask GodsEye

[Retry, first reading]
Ask GodsEye

[Retry, final reading]
People
TEST Engineering ×   Leads ×
TEST Lead Tech Lead TEST Engineering (lead) 1 open

[After Enter]
TEST Engineering
[Selected tab] People
```

### H11 · add task: update the pilot customer list

```text
New task

[Dialog title] New task
[Selected] Task
Title    Update the pilot customer list
Assign to    TEST CEO (you)
Team    No team
Project    RT23 Pilot demo
Priority    Medium
```

### H13 · new team

```text
New team

[Dialog] New team
Cancel
Create team
```

### H15 · why is CEO-105 blocked?

```text
Ask GodsEye
```

### H17 · blokced taks

```text
Tasks
Blocked ×
Blocked 2
CEO-105 Verify password reset email on staging TEST Developer, assigned by TEST Lead Mobile App Launch Due 22 Dec Blocked
CEO-103 Draft a five-minute mobile demo script for pilot customers TEST Admin Due 23 Dec Blocked
```

### H19 · open bugs

```text
Tasks
Open ×   Errors ×
No tasks
```

### C1 · my tasks

```text
Tasks
Pending 1
CEO-101 Prepare launch readiness checklist TEST Lead, assigned by TEST CEO Mobile App Launch Due 21 Dec Pending
```

### C2 · TEST Sales

```text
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
```

### D1 · blocked tasks

```text
Tasks
Blocked ×
Blocked 1
CEO-105 Verify password reset email on staging TEST Developer, assigned by TEST Lead Mobile App Launch Due 22 Dec Blocked
```

### D2 · why is CEO-105 blocked?

```text
[First reading]
Results
[Loading indicator]

[Final reading]
Tasks
Verify password reset email on staging CEO-105, Blocked, Mobile App Launch, TEST Developer
```

### D3 · new team

```text
Results
Nothing found
```

### D4 · TEST Admin

```text
Tasks
Open ×   TEST Admin ×
No tasks
Reports
Last 7 days   TEST Admin ×
No reports
```

## 4. Changes after first show

All times are UTC. The observation period began at the first visible result and lasted at least three seconds. None of H1, H3, H4, H5, H7, H13, C2, D1 or D4 changed.

| Step | Start | First display | Changed display | Time to final result |
|---|---|---|---|---|
| H8 retry | 11:20:10.151 | 11:20:10.583 · “Ask GodsEye” | 11:20:11.577 · People, TEST Engineering ×, Leads ×, TEST Lead | 1.426 s |
| D2 | 11:22:13.052 | 11:22:18.390 · Results with loading indicator | 11:22:19.286 · Tasks with CEO-105 | 6.234 s |

On the first H8 attempt, “Ask GodsEye” stayed for the full 3.093 s observation. I pressed Escape to avoid sending the query. I repeated the exact search once. I used Enter only after the person row appeared. The retry is separate from the counts and median.

## 5. User actions

| Step | Message | Asked UTC | Answer observed UTC | Reply |
|---|---|---|---|---|
| S0 | Action needed: S0. For the twenty-fifth retest in TEST Company: (1) I type searches on Home as TEST CEO, TEST Lead and TEST Developer; (2) I open the "New task" and "New team" windows from Home and close them without creating anything. I do not send a question to GodsEye, I do not create, change or delete anything, and I do not sign in to Google Drive. Do you approve? | ≈11:17:53 | ≈11:18:14 | yes |

The approval times are approximate clock readings. I cancelled both dialogs without saving. I sent no GodsEye question, made no data changes, ran no database query and did not sign in to Google Drive.

## 6. New problems

| Step | What appeared | Expected result | Impact |
|---|---|---|---|
| H8 | One “Ask GodsEye” button filled the results area on the first attempt. It appeared for 0.994 s on the retry before People replaced it. | A single TEST Lead result and Enter navigation to the team’s People tab. | The same words offered different actions. A user pressing Enter immediately could send a question. That outcome was not tested. |
| D2 | The first loading screen took 5.338 s. The task row followed 0.896 s later. | A task record without GodsEye. More than 5 s is “Too slow”. | Correct access and record. Timing exceeded the threshold. |
| H11 | The task form paired “No team” with “RT23 Pilot demo”. | The brief asks to record both defaults and gives no required pair. | Review whether the preselected project is intentional. This did not affect the result. |

The Developer window initially loaded a blank workspace. A hard reload restored Home before D1. That setup delay is outside the search timings.

## 7. Full step record

I sent a hard reload to the eight open app windows, then used separate signed-in Chrome profiles at 1440 × 860 for A (TEST CEO), C (TEST Lead) and D (TEST Developer). The unused Admin window was 1440 × 847. H1 was repeated after a timing recorder error. Its complete timed run appears below. The access comparison uses the task keys supplied in the brief. No additional task appeared for Lead or Developer.

UTC readings measure input completion to the first observation of the final state. Sampling can miss brief changes between readings. The last column includes the observation time after first display. The 18 primary searches included 14 Fast, 1 Acceptable, 2 Slow and 1 Too slow. Timing and functional correctness are graded separately.

| ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---|---|
| S0 | User | Request approval | Wait for consent | Approved | Pass | ≈11:17:53 | ≈11:18:14 | ≈21 | User wait |
| H1 | A | blocked tasks | Blocked only, both rows | CEO-105 and CEO-103. No To-dos. | Pass | 11:19:12.175 | 11:19:12.853 | 0.678 | Fast · watched 3.111 s |
| H3 | A | my tasks | Empty without controls | No tasks. No self filter. | Pass | 11:19:23.794 | 11:19:24.225 | 0.431 | Fast · watched 3.011 s |
| H4 | A | TEST Developer | Three open tasks and blocked report | CEO-105, CEO-107, CEO-106 and the inbox blocker. No team filter. | Pass | 11:19:28.024 | 11:19:28.467 | 0.443 | Fast · watched 3.036 s |
| H5 | A | TEST Engineering | Four open, three people, reports | All four tasks, three members and two reports remained. | Pass | 11:19:32.295 | 11:19:32.729 | 0.434 | Fast · watched 3.003 s |
| H6 | A | blocked reports in the last 7 days | Two reports with only date and status | Admin and Developer. No extra blocker control. | Pass | 11:19:36.527 | 11:19:36.970 | 0.443 | Fast · watched 3.032 s |
| H7 | A | Mobile App Launch | Four open, one folded, two people, reports | Expected rows and “Show 1 finished”. Reports empty. | Pass | 11:19:45.827 | 11:19:46.279 | 0.452 | Fast · watched 3.242 s |
| H8 | A | who leads engineering | TEST Lead, Enter opens team People | Ask GodsEye only. Retry returned Lead and opened the correct tab. | Fail | 11:19:50.424 | 11:19:55.356 | 4.932 | Slow · watched 3.093 s |
| H11 | A | add task: update the pilot customer list | New task with exact title | Task selected. Correct title. Cancelled. | Pass | 11:20:21.096 | 11:20:22.711 | 1.615 | Acceptable · watched 3.031 s |
| H13 | A | new team | Stable New team button opens form | Opened New team and cancelled. | Pass | 11:20:34.693 | 11:20:35.121 | 0.428 | Fast · watched 3.031 s |
| H15 | A | why is CEO-105 blocked? | Ask GodsEye alone | One button. Escape cleared it. Nothing sent. | Pass | 11:20:40.498 | 11:20:41.314 | 0.816 | Fast · watched 3.055 s |
| H17 | A | blokced taks | Same result as H1 | Identical to H1. No To-dos. | Pass | 11:20:50.818 | 11:20:51.606 | 0.788 | Fast · watched 3.130 s |
| H19 | A | open bugs | Open and Errors, empty list | Both controls and “No tasks”. | Pass | 11:20:55.662 | 11:20:56.169 | 0.507 | Fast · watched 3.053 s |
| C1 | C | my tasks | Only CEO-101, no self filter | CEO-101 only. No controls. | Pass | 11:21:13.012 | 11:21:14.002 | 0.990 | Fast · watched 3.029 s |
| C2 | C | TEST Sales | Empty tasks, two people, reports | CEO and Admin. No tasks or reports. | Pass | 11:21:18.640 | 11:21:19.590 | 0.950 | Fast · watched 3.141 s |
| D1 | D | blocked tasks | Only CEO-105 | CEO-105 stayed. No CEO-103 or To-dos. | Pass | 11:22:08.538 | 11:22:09.053 | 0.515 | Fast · watched 3.001 s |
| D2 | D | why is CEO-105 blocked? | Records without GodsEye | Loading then CEO-105. No GodsEye button. | Pass | 11:22:13.052 | 11:22:19.286 | 6.234 | Too slow · watched 3.126 s |
| D3 | D | new team | No team creation | Results, Nothing found. | Pass | 11:22:23.038 | 11:22:25.558 | 2.520 | Slow · watched 3.119 s |
| D4 | D | TEST Admin | Empty tasks and Reports widget | No tasks or reports. Both widgets stayed. | Pass | 11:22:29.687 | 11:22:30.149 | 0.462 | Fast · watched 3.034 s |

