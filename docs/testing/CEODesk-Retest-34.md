# CEODesk retest 34 — Project visibility, task changes and alerts

## 1. Summary

Monday, 21 December 2026 in India · TEST Company · **15 Pass / 1 Fail / 1 Unverified**, including S0.  
TEST Developer saw only Mobile App Launch in Projects and the Engineering header. CEO-101 allowed replies only.  
CEO-106 alerted TEST Lead once. **CEO-107 stayed Pending on two attempts**. No comment or alert appeared.  
The daily report alerted TEST Lead only among the recipients checked. TEST CEO saw the blocker on Home.  
Both tasks ended Pending. The app refused “RT34 no team test”. No project was created.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| M1 · Project visibility | Works | M1–M4, L1 | The member saw one Engineering project. The lead saw both. No hidden project appeared in search. |
| M2 · Initial task filter | Works | M3, L1 | “Mine” for the member and “Everyone” for the lead. |
| T1 · Task controls | Works | T1–T3 | CEO-101 and CEO-108 had plain status text. CEO-106 had editable controls. These checks cover the visible controls only. |
| B1 · Blocked reason and alerts | Partly works | B1–B4 | The list saved CEO-106 and sent one alert. The panel did not save CEO-107, so its alert routing and reset could not be isolated. |
| R1 · Daily report | Works | R1–R3 | One new Lead alert. No new CEO or Admin alert. The CEO saw the new reason under CEO-105. |
| P1 · Required team | Works | P1 | Only two actual teams were offered. The empty field showed “Choose a team.” |

The app used “Everyone”, “Pending” and “Finished” for the instructions’ “All”, “To do” and “Done”. I used the displayed choices and compared each task with its original status. “To do” was absent from the status menu.

## 3. Screen text

### M1–M4 and L1 · Projects and tasks

- **M1.** Under “Projects”, TEST Developer saw “Mobile App Launch” only.
- **M2.** “Android beta” returned “Tasks”, “Messages” and “Reports”. The task was “RT20 Check sign-out on Android” / “CEO-107, Pending, Mobile App Launch, TEST Developer”. “Pilot demo” returned “Tasks” with “RT27 Check the demo script” / “CEO-108, Pending, Mobile App Launch, TEST Lead”. Neither search returned a project.
- **M3.** “TEST Engineering” · “3 people” · “Led by TEST Lead” · “5 open tasks” · “1 blocked” · “Project Mobile App Launch”. “Tasks” opened on “Mine”. Open groups were “Blocked 1” and “Pending 2”. “Show 1 finished” revealed CEO-104. “Everyone” showed “Blocked 1”, “Pending 4” and “Finished 1”.
- **M4.** “Tasks” → “Everyone” → “Show 1 finished” showed the same six tasks in the same order as Engineering. Neither list included CEO-102 or CEO-103.
- **L1.** TEST Lead’s “Projects” list showed “RT23 Android beta”, “Mobile App Launch”, then “New project”. Header in order — “TEST Engineering” · “3 people” · “Led by TEST Lead” · “5 open tasks” · “1 blocked” · “Projects Mobile App Launch, RT23 Android beta”. “Tasks” opened on “Everyone”. The finished row was folded.

The table follows the displayed order for M3 Everyone, M4 Everyone and L1. The Mine column identifies the four M3 Mine rows in order. All six rows showed “Mobile App Launch”.

| Key | Title | Status | Assignment | Due text | Mine |
|---|---|---|---|---|---|
| CEO-105 | Verify password reset email on staging | Blocked | TEST Developer, assigned by TEST Lead | Due 22 Dec | Yes |
| CEO-101 | Prepare launch readiness checklist | Pending | TEST Lead, assigned by TEST CEO | Due today | No |
| CEO-107 | RT20 Check sign-out on Android | Pending | TEST Developer, assigned by TEST Lead | Due 23 Dec | Yes |
| CEO-106 | RT20 Check sign-in on iPhone | Pending | TEST Developer, assigned by TEST Lead | Due 24 Dec | Yes |
| CEO-108 | RT27 Check the demo script | Pending | TEST Lead, assigned by TEST CEO | Due 31 Dec | No |
| CEO-104 | Test sign-in with a valid account on Android | Finished | TEST Developer, assigned by TEST Lead | — | Yes |

### T1–T3 · TEST Developer

| Step | Field or row | Screen reading |
|---|---|---|
| T1 | CEO-101 · Status, Assigned to, Assigned on | Plain “Pending”, “TEST Lead”, “19 Dec, 10:59” |
| T1 | Team, Project, Due, Assigned by | Plain “TEST Engineering”, “Mobile App Launch”, “2026-12-21”, “TEST CEO” |
| T1 | Description, Discussion | Plain “No description.” Editable “Reply. @ for people or docs, # for tasks”. No reply entered. |
| T2 | CEO-108 | Plain “Pending” after “Due 31 Dec”. No status menu. |
| T3 | CEO-106 | Status menu “Pending”. “Assigned to”, “Team” and “Project” each offered “change owner, team and project”. “Due” was a date picker with “2026-12-24”. “Assigned on” showed “19 Dec, 11:41”. |

### B1–B4 · Task changes

The list menu offered “In Progress”, “Blocked”, “In Review”, “Pending”, “Backlog”, “Finished”, “Canceled”. Both blocker windows showed these lines, with the task line indicated below.

> What’s blocking it?  
> CEO-106 RT20 Check sign-in on iPhone  
> For example: waiting for access to the staging inbox  
> Your team lead is told. Everyone on the task sees it, and it goes into your daily report.  
> Cancel · Mark blocked

- **B1.** Empty submission kept the window open. A red line appeared under the field. “Write what’s blocking it.” replaced the helper line. After “RT34 waiting for the staging inbox”, CEO-106 showed “Blocked”. Discussion showed TEST Developer’s “Blocked: RT34 waiting for the staging inbox”.
- **B2.** TEST Lead received one notice despite being creator, team lead and project lead.
- **B3.** The window’s task line was “CEO-107 RT20 Check sign-out on Android”. TEST Lead entered “RT34 waiting for the test phone” and clicked “Mark blocked”. The panel showed “Pending” and “No replies yet.” A hard reload confirmed “Pending”. I checked the owner’s notifications before retrying. On retry I verified the exact field value before clicking. The same result followed. No “Blocked: RT34 waiting for the test phone” comment appeared.
- **B4.** TEST Developer selected “Pending” on CEO-106. No prompt appeared. TEST Lead’s list confirmed CEO-106 and CEO-107 both “Pending”. CEO-107 never entered Blocked, so no reset was possible. I left the CEO-106 comment in place.

### Notifications

Only new RT34 alerts are counted. “None” means no matching alert was visible during the check. Old alerts dated “19 Dec” had a different body.

| Event | A · TEST CEO | B · TEST Developer | C · TEST Lead | D · TEST Admin |
|---|---|---|---|---|
| B2 · CEO-106 | None | No self-alert visible at B3 | 1 | None |
| B3 · CEO-107 | None | None on either check | None | None |
| B4 · Pending | None | None | None | None |
| R2 · Daily report | None | Sender, not checked separately | 1 | None |

| Step | Recipient | Exact title | Exact body |
|---|---|---|---|
| B2 | TEST Lead | TEST Developer marked CEO-106 as Blocked | RT20 Check sign-in on iPhone: RT34 waiting for the staging inbox |
| R2 | TEST Lead | TEST Developer is blocked on Mobile App Launch | RT34 waiting for the staging inbox |

### R1–R3 · Daily report

**R1.** “My report” showed “Your update for today” and “Started from your tasks. Change anything before you send it.” This was a new update. “Anything in your way” initially held “CEO-105 Verify password reset email on staging”. “Mobile App Launch” was checked and “Blocked” was selected. I replaced the prefilled text and used “Send update”. The previous “Saturday 19 Dec” update was untouched.

> My report  
> You sent today’s update.  
> Edit it  
> This week  
> Earlier  
> Today  
> 1 update  
> TEST Developer (you)  
> Blocked  
> Mobile App Launch  
> Edit · Delete  
> RT34 checked the member view  
> Next  RT34 continue the test  
> In the way  RT34 waiting for the staging inbox

**R2.** See the notification table. The older report body on the CEO and Admin screens was “Need staging inbox access from TEST Lead.”

**R3.** “Needs you” showed these rows in order.

- Verify password reset email on staging · Blocked · TEST Developer · TEST Engineering · “RT34 waiting for the staging inbox”
- Draft a five-minute mobile demo script for pilot customers · Blocked · TEST Admin · TEST Sales · “CEO-103 Draft a five-minute mobile demo script for pilot customers: RT20 waiting for the pilot customer list”

### P1 · New project

“New project” · “Close” · “Project name” · “Goal” · “What is this project for?” · “Team” · “Choose a team” · “Lead” · “You” · “People” · “Add a person” · “You lead” · “Cancel” · “Create project”.

The Team menu offered “TEST Engineering” and “TEST Sales”. Escape closed the entire window. I reopened it, entered “RT34 no team test” and left Team empty. “Create project” kept the window open with a red underline and “Choose a team.” After “Cancel”, the CEO sidebar still showed “RT23 Pilot demo” and “New project” only.

## 4. User actions

**S0.** The request was made shortly after 02:16:03 UTC. The answer “yes” was received by 02:16:53.849 UTC. These are clock bounds. Exact message timestamps were unavailable.

> Action needed: S0. For the thirty-fourth retest in TEST Company:
>
> 1. As TEST Developer, I set CEO-106 to Blocked with the reason “RT34 waiting for the staging inbox”, then back to To do.
> 2. As TEST Lead, I set CEO-107 to Blocked with the reason “RT34 waiting for the test phone”, then back to To do.
> 3. As TEST Developer, I send or update today's daily report as Blocked, ticking Mobile App Launch.
> 4. As TEST CEO, I try to create a project without a team. If it is created, I stop and tell you.
>
> I do not change anything else, delete anything, send a question to GodsEye, or sign in to Google Drive.
>
> Do you approve?

## 5. New problems

**B3 · The task panel closed the reason window without saving the status.** I expected “Blocked”, a discussion comment and a notice to TEST Developer titled “TEST Lead marked CEO-107 as Blocked” with body “RT20 Check sign-out on Android: RT34 waiting for the test phone”. Instead, the panel showed “Pending” and “No replies yet.” The list agreed after reload. No notice appeared. A development badge said “Open 1 issue”. Its cause is unknown. Check the panel save first. The missing notice alone does not prove an alert delivery fault.

**P1 · Escape closed the whole window.** I intended to dismiss only the Team menu. I reopened the empty form. This did not affect validation.

**Test conditions.** Four separate Chrome profiles were used in TEST Company. I hard-reloaded the app tabs. An initially blank Admin tab recovered after I opened a fresh tab in that profile. A browser-control timeout during M3 required a fresh reading. The CEO window measured 1440 × 860, Developer 1440 × 859. I could not verify the other two dimensions. No database queries were made.

## 6. Full step record

UTC on 21 December 2026. Times cover the named action through the observed screen reading, including browser-control delay. For failed checks, the end is the observation of the actual state. Negative notification checks describe the visible list at the time of inspection.

| ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---:|---|
| S0 | User | Approve scope | Yes | yes | Pass | After 02:16:03 | By 02:16:53.849 | — | Exact time unavailable |
| M1 | B | Select Developer window | One project | Mobile App Launch only | Pass | 02:20:26.811 | 02:20:27.568 | 0.757 | Fast |
| M2 | B | Search both names, timed Pilot demo | No project result | Other record types only | Pass | 02:21:11.761 | 02:21:21.293 | 9.532 | Too slow for observation. Polling waited for an empty state despite task matches |
| M3 | B | Switch Mine to Everyone | Four then six | Correct sets and header | Pass | 02:24:32.578 | 02:24:33.563 | 0.985 | Fast |
| M4 | B | Select Everyone | Same as M3 | Five open and one folded | Pass | 02:24:45.621 | 02:24:46.600 | 0.979 | Fast |
| T1 | B | Open CEO-101 | Plain fields and reply | Six plain fields and Reply | Pass | 02:24:47.614 | 02:24:48.591 | 0.977 | Fast |
| T2 | B | Close panel and inspect CEO-108 | Plain status | Pending without menu | Pass | 02:25:01.404 | 02:25:02.150 | 0.746 | Fast |
| T3 | B | Open CEO-106 | Editable controls | Status, assignment and due editable | Pass | 02:25:02.150 | 02:25:03.140 | 0.990 | Fast |
| B1 | B | Submit valid reason after empty check | Blocked and comment | Both appeared | Pass | 02:25:46.749 | 02:25:48.008 | 1.259 | Acceptable |
| B2 | C, A, D | Open Lead alerts, then CEO and Admin | One Lead alert | One, zero, zero | Pass | 02:25:58.840 | 02:25:59.279 | 0.439 | Fast |
| B3 | C, B, A, D | Mark CEO-107 blocked from panel | Blocked, comment, owner alert | Pending, no comment or alert | Fail | 02:26:22.407 | 02:26:28.908 | 6.501 | Too slow. Expected state never appeared |
| B4 | B, C | Restore Pending | Both reset without alert | CEO-106 reset. CEO-107 already Pending | Unverified | 02:27:51.583 | 02:27:53.062 | 1.479 | Acceptable for CEO-106 only |
| R1 | B | Send update | Saved today | “You sent today’s update.” | Pass | 02:28:32.150 | 02:28:33.211 | 1.061 | Acceptable |
| R2 | C, A, D | Open Lead alerts, then CEO and Admin | Lead only | One, zero, zero | Pass | 02:28:46.156 | 02:28:46.614 | 0.458 | Fast |
| R3 | A | Reopen Home | New reason on Home | Shown under CEO-105 | Pass | 02:29:12.230 | 02:29:13.208 | 0.978 | Fast on repeat |
| L1 | C | Open Engineering | Both projects, full list | Both projects and Everyone | Pass | 02:29:15.080 | 02:29:15.612 | 0.532 | Fast |
| P1 | A | Create project with empty Team | Refuse and highlight | Red Team and “Choose a team.” | Pass | 02:29:43.101 | 02:29:44.087 | 0.986 | Fast |

Additional observations in UTC

- M3 Mine expanded in 0.761 s. M4 finished row expanded in 1.014 s.
- B1 empty validation took 0.733 s. Opening the saved comment took 1.050 s.
- B2 CEO and Admin checks ended at 02:26:06.500 and 02:26:09.258.
- B3 reload confirmed Pending at 02:26:58.587. Retry ran from 02:27:20.122 to 02:27:21.120 (0.998 s). Developer, Lead, CEO and Admin checks ended at 02:27:32.383, 02:27:34.733, 02:27:36.573 and 02:27:38.972.
- B4 Lead confirmed both statuses at 02:28:01.715. The four notification rechecks ended by 02:28:10.549.
- R2 CEO and Admin checks ended at 02:28:48.459 and 02:28:50.870. R3 first opened at 02:28:51.703. The row was absent at 02:28:58.380 (6.677 s, Too slow) and present on the next reading. Its exact first appearance was unavailable.
- P1 Cancel to unchanged sidebar took 0.968 s.

