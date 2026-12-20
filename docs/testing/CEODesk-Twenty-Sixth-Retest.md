# CEODesk retest 26 | Home search speed and “who” searches

## 1. Summary

Saturday, 19 December 2026 in India · TEST Company · **8 Pass / 1 Fail / 0 Unverified** for nine searches. Including S0 gives 9 Pass / 1 Fail / 0 Unverified.  
G1 passed. All five “who” searches showed People on the first reading. No “Ask GodsEye” button appeared in the results.  
G2 partly worked. F1 took 0.389 s, F2 took **3.949 s** and F3 took 1.953 s. Only F2 missed its under-three-second target.  
G3 passed. H5 showed “No project”. H6 selected “Mobile App Launch”. Both drafts showed “No team” and were cancelled.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| G1 · People results | Works | F1, H1–H4 | Correct filters and people from the first reading. No change during observation. Enter opened “TEST Engineering” with “People” selected. |
| G2 · First search speed | Partly works | F1–F3, H1 | The CEO’s first search was 0.093 s faster than the identical later search. Developer saw the right task after 3.949 s. Lead found the right task in under 2 s. |
| G3 · Full project name | Works | H5, H6 | “pilot” alone left the project empty. The full name selected the project. Both titles and task types matched. |

Only the CEO had the same search repeated later in this test. The Developer and Lead checks use the specified three-second target. No extra written sentence appeared in any search result.

## 3. Screen text

The blocks follow Chrome’s accessible reading order. I joined text fragments from the same row and omitted repeated avatar labels. The × symbol indicates a remove control. S0 took place in ChatGPT and had no search results.

### F1 · who leads engineering

```text
People
TEST Engineering ×   Leads ×
TEST Lead Tech Lead TEST Engineering (lead) 1 open
```

### F2 · why is CEO-105 blocked?

```text
Tasks
Verify password reset email on staging CEO-105, Blocked, Mobile App Launch, TEST Developer
```

### F3 · blokced taks

```text
Tasks
Blocked ×
Blocked 1
CEO-105 Verify password reset email on staging
TEST Developer, assigned by TEST Lead Mobile App Launch Due 22 Dec Blocked
```

### H1 · who leads engineering

```text
People
TEST Engineering ×   Leads ×
TEST Lead Tech Lead TEST Engineering (lead) 1 open
```

After Enter, the team heading was “TEST Engineering” and the selected tab was “People”.

### H2 · who is in TEST Sales

```text
People
TEST Sales ×
TEST CEO CEO TEST Engineering, TEST Sales Admin 0 open
TEST Admin Operations TEST Sales Admin 1 open
```

### H3 · who works on Mobile App Launch

```text
People
Mobile App Launch ×
TEST Lead Tech Lead TEST Engineering (lead) 1 open
TEST Developer Developer TEST Engineering 3 open
```

### H4 · who runs engineering?

```text
People
TEST Engineering ×   Leads ×
TEST Lead Tech Lead TEST Engineering (lead) 1 open
```

### H5 · add task: update the pilot customer list

```text
New task
```

### H6 · add task: fix login in Mobile App Launch

```text
New task
```

### H5 and H6 · All New task fields

| Field or control | H5 | H6 |
|---|---|---|
| Window | New task | New task |
| Kind | Task selected. Error and Todo unselected. | Task selected. Error and Todo unselected. |
| Title | Update the pilot customer list | Fix login in Mobile App Launch |
| Title placeholder | Task title | Task title |
| Description | Empty, “Add details” | Empty, “Add details” |
| Assign to | TEST CEO (you) | TEST CEO (you) |
| Due | Empty, dd/mm/yyyy | Empty, dd/mm/yyyy |
| Team | No team | No team |
| Project | No project | Mobile App Launch |
| Priority | Medium | Medium |
| Shortcut | Cmd Enter to save | Cmd Enter to save |
| Controls | Close, Show date picker Due, Cancel, Create task | Close, Show date picker Due, Cancel, Create task |
| Action taken | Cancel | Cancel |

## 4. Changes after first show

No widget, control or row changed during the three seconds after the first reading in any of the nine searches. H1 also stayed stable during a repeat. The first navigation reading did not capture a destination heading, so I repeated H1 to confirm the selected tab. The repeat ran from 11:34:59.574 to 11:35:00.084 UTC (0.510 s), followed by 3.112 s of observation.

Each first search followed a hard reload. I checked the greeting and Home lists before starting the five-second wait.

| Step | Home fully visible UTC | End of wait UTC | Wait | End of typing UTC |
|---|---|---|---|---|
| F1 | 11:33:17.026 | 11:33:22.035 | 5.009 s | 11:33:22.789 |
| F2 | 11:33:40.817 | 11:33:45.884 | 5.067 s | 11:33:46.679 |
| F3 | 11:34:27.669 | 11:34:32.688 | 5.019 s | 11:34:33.647 |

## 5. User actions

| Step | Message | Asked UTC | Answered UTC | Reply |
|---|---|---|---|---|
| S0 | Action needed: S0. For the twenty-sixth retest in TEST Company: (1) I reload the app and type searches on Home as TEST CEO, TEST Lead and TEST Developer. (2) I open the "New task" window from Home twice and close it without creating anything. I do not send a question to GodsEye, create, change or delete anything, or sign in to Google Drive. Do you approve? | Timestamp unavailable | Exact time unavailable. Approved before the first clock reading at 11:32:31.569 | yes |

No further intervention was needed. I sent no GodsEye question and saved no task. I made no database queries and did not sign in to Drive.

## 6. New problems

| Step | What appeared | Expected | Assessment |
|---|---|---|---|
| F2 | The first observed result was “Tasks” with the CEO-105 row at 3.949 s. No GodsEye action appeared. | A record in less than 3 s. | **Timing failure.** The observed time exceeded 3 s by 0.949 s. The task and access behavior were correct. |
| F3 setup | The initial Lead window had no greeting or Home lists. A reload restored Home. | Home ready before the timed reload. | Recovered before F3. I reloaded again and completed the five-second wait. Setup time is excluded. |

H5 took 2.853 s, classified as Slow. The step specified the fields and action without a separate time limit. H6 specified the project and required recording the team. “No team” therefore did not fail H6.

## 7. Full step record

All times are UTC on 19 December 2026. A = TEST CEO, D = TEST Developer, C = TEST Lead. Each used a separate signed-in Chrome profile and a 1440 × 860 window. Timing starts after text entry and ends at the first observation of the final result. The last column gives the speed class and time watched after first display. Browser sampling includes observation delay and may miss a brief state between readings.

| ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---|---|
| S0 | User | Request approval | Wait for yes | Approved before testing | Pass | Unavailable | Before 11:32:31.569 | — | User wait |
| F1 | A | who leads engineering | Stable Engineering lead | TEST Lead only | Pass | 11:33:22.789 | 11:33:23.178 | 0.389 | Fast · watched 3.050 s |
| F2 | D | why is CEO-105 blocked? | Records in under 3 s, no GodsEye | CEO-105 only. Missed target by 0.949 s | Fail | 11:33:46.679 | 11:33:50.628 | 3.949 | Slow · watched 3.023 s |
| F3 | C | blokced taks | Blocked tasks in under 3 s | CEO-105 only | Pass | 11:34:33.647 | 11:34:35.600 | 1.953 | Acceptable · watched 3.132 s |
| H1 | A | who leads engineering | Same as F1. Enter opens team People | Same row. Destination verified on repeat | Pass | 11:34:48.783 | 11:34:49.265 | 0.482 | Fast · watched 3.104 s |
| H2 | A | who is in TEST Sales | Both members, no Leads filter | TEST CEO and TEST Admin | Pass | 11:35:09.742 | 11:35:10.187 | 0.445 | Fast · watched 3.029 s |
| H3 | A | who works on Mobile App Launch | Both project members | TEST Lead and TEST Developer | Pass | 11:35:14.685 | 11:35:15.276 | 0.591 | Fast · watched 3.041 s |
| H4 | A | who runs engineering? | Engineering lead, no GodsEye | TEST Lead only | Pass | 11:35:19.705 | 11:35:20.217 | 0.512 | Fast · watched 3.087 s |
| H5 | A | add task: update the pilot customer list | New task, exact title, no project | Correct title. No team and No project. Cancelled | Pass | 11:35:29.658 | 11:35:32.511 | 2.853 | Slow · watched 3.057 s |
| H6 | A | add task: fix login in Mobile App Launch | New task, exact title and full project | Correct title. No team and Mobile App Launch. Cancelled | Pass | 11:35:44.150 | 11:35:46.095 | 1.945 | Acceptable · watched 3.107 s |

