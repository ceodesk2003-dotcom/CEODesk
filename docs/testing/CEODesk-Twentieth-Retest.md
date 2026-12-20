# CEODesk · Twentieth retest · First-working-day fixes

## 1. Summary

Saturday, 19 December 2026, India time. **15 Pass / 1 Fail / 2 Unverified** including S0. App checks alone were **14 / 1 / 2**.  
F1 passed. Both tasks stayed on TEST Engineering and had an Open action.  
F4 passed. One blocker per person appeared before and after the Admin report.  
F6 passed. The daily report started with both tasks, the blocking reason and Blocked selected.  
The sidebar still showed “CEODesk”. The assignment tooltip and overnight briefing remain unverified.

## 2. Results by fix

| Fix | Result | Steps | Evidence |
|---|---|---|---|
| F1 | Works | L1–L3 | CEO-106 “RT20 Check sign-in on iPhone” and CEO-107 “RT20 Check sign-out on Android” appeared in place. Open led to CEO-107. |
| F2 | Works | L1, L4 | Each form already had TEST Engineering and Mobile App Launch selected. |
| F3 | Works | A3 | The December 19 text explained when plans appear. |
| F4 | Works | A2, C1 | One row initially, then two after the report. Each person appeared once. |
| F5 | Works | D2, B2 | Cancel kept CEO-106 Pending. Confirm saved the reason on CEO-103. |
| F6 | Works | B3 | Both task titles, keys and the reason matched before editing. Only Next was entered manually. |
| F7 | Works | D1 | Earlier date first. Fold named only finished work and showed CEO-104. |
| F8 | Does not work | A1 | “CEODesk” remained at the top of the loaded sidebar. The loading animation could not be assessed. |
| F9 | Works | A4, A5 | One top-right action on each page. No automatic dialog. The project lead followed the team. The team dialog said “A team gets its own tasks, channel and reports. You add its people next.” |
| F10 | Partly works | A6, L3 | Known times appeared under Assigned to. CEO-103 omitted the row. The hover check remains open. |

## 3. Screen text

### A2 · Needs you · one row

```text
Needs you
Verify password reset email on staging
Blocked   TEST Developer   TEST Engineering   “Need staging inbox access from TEST Lead.”
```

### A3 · Saturday, 19 December

```text
Today
No plans for today. Plans come from the “Next” line of earlier daily reports; reports sent today show here tomorrow.
```

### B3 · Daily report

```text
Your update for today
Started from your tasks. Change anything before you send it.
What you finished
CEO-102 Identify two pilot customers for the demo
Next
RT20 Send the demo script draft
Anything in your way
CEO-103 Draft a five-minute mobile demo script for pilot customers: RT20 waiting for the pilot customer list
On track
At risk
Blocked
Send update
```

“Blocked” was selected before typing. Next initially showed “Optional”. The confirmation was “You sent today’s update.”

### C1 · Needs you · two rows

```text
Needs you
Verify password reset email on staging
Blocked   TEST Developer   TEST Engineering   “Need staging inbox access from TEST Lead.”

Draft a five-minute mobile demo script for pilot customers
Blocked   TEST Admin   TEST Sales
“CEO-103 Draft a five-minute mobile demo script for pilot customers: RT20 waiting for the pilot customer list”
```

## 4. User actions

| Step | Message | Asked UTC | Answer observed UTC | Reply |
|---|---|---|---|---|
| S0 | Action needed: S0. For the twentieth retest in TEST Company: (1) as TEST Lead I create two tasks for TEST Developer, "RT20 Check sign-in on iPhone" and "RT20 Check sign-out on Android"; (2) as TEST Admin I mark CEO-102 Finished, mark CEO-103 Blocked with the reason "RT20 waiting for the pilot customer list", and send one daily update; (3) as TEST CEO I open the "New project" and "New team" windows and close them without creating anything; (4) as TEST Developer I open the "Blocked" window and cancel it. I do not delete anything and I do not sign in to Google Drive. Do you approve? | ≈06:07:42 | ≈06:08:09.009 | yes |

S0 uses clock readings before the request and after the reply. Exact chat timestamps were unavailable.

## 5. New problems

| Step | Observed | Expected | Screen description |
|---|---|---|---|
| A1 | “CEODesk” remained visible. | No “CEODesk” in the name area. | The label appeared beside the logo above Search. The full menu and TEST Company account were visible. The first image returned after 2.836 s. A second check returned after 2.824 s. Neither captured the first two seconds. |
| D1 | The first reading said “Not assigned” for all three open tasks in Mine. | Correct assignee or a loading placeholder. | The text appeared before the project and due date. After expanding the finished list, the rows showed TEST Developer and TEST Lead. |
| B2 | The status changed before the totals. | Counts and status agree. | The first reading showed Blocked alongside “Total 2 Pending 1 Finished 1”. It then corrected itself. The first attempt to open the task did not show the panel. I reopened it and verified the comment. |

## 6. Full step record

I hard-reloaded 11 local tabs and verified TEST Company in four Chrome profiles. A was TEST CEO, C was TEST Lead, D was TEST Developer and B was TEST Admin. The CEO, Developer and Admin windows measured 1440 × 860. The Lead window measured 1440 × 859 after a resize attempt. I used no database queries or Google Drive sign-in.

Times are UTC on December 19. Each interval measures the named action to the first observed result, including screen-reading delay. For multi-action steps I timed the main interaction and recorded additional observations separately. A4 used the Projects shortcut after the sidebar click expanded the list. For A6 the available native controls could read the row but could not hold a pointer over it. CEO-103 opened at 06:10:58.061 and was visible at 06:10:58.852. C2 records the date check only.

| ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| S0 | User | Ask once | Approval before actions | yes | Pass | 06:07:42.000 | 06:08:08.009 | 26.009 | Too slow · Approximate human wait |
| A1 | A | Hard-reload Home | No CEODesk label, grey lines, then full menu | Full menu with “CEODesk” above Search. First two seconds unseen | Fail | 06:09:44.770 | 06:09:48.153 | 3.383 | Acceptable · Name check failed. Placeholders unverified |
| A2 | A | Scroll to Needs you | One Developer row with reason | One quoted blocker, no separate report | Pass | 06:09:57.952 | 06:09:59.585 | 1.633 | Fast · Merged correctly |
| A3 | A | Read Today | December 19 explanation | Exact match in section 3 | Pass | 06:09:59.585 | 06:09:59.717 | 0.132 | Fast · Already displayed |
| A4 | A | Select TEST Engineering in New project | One page action, no automatic dialog, lead follows team | “New project” opened in place in 1.032 s. Lead changed from “You” to “TEST Lead”. One project after Cancel | Pass | 06:10:23.833 | 06:10:24.870 | 1.037 | Fast · Timed team selection |
| A5 | A | Open New team | One action and specified copy | “New team” and “Create team” with exact description. Two teams after Escape | Pass | 06:10:34.307 | 06:10:35.352 | 1.045 | Fast · No team created |
| A6 | A | Open CEO-101, then CEO-103 | Full time on hover for CEO-101, no row on CEO-103 | TEST Lead, “Assigned on” then “Today, 10:59”. CEO-103 had no row. Hover unverified | Unverified | 06:10:45.887 | 06:10:46.920 | 1.033 | Fast · CEO-103 opened separately in 0.791 s |
| L1 | C | Click Create task for iPhone | Team defaults, row and Open on same page | “CEO-106 created.” and “Open”. Developer, due 24 Dec | Pass | 06:11:58.466 | 06:12:01.673 | 3.207 | Acceptable · Stayed on TEST Engineering |
| L2 | C | Press ⌘Enter for Android | Same behavior, due 23 Dec | “CEO-107 created.” and “Open”. Developer row above CEO-106 | Pass | 06:12:18.341 | 06:12:20.605 | 2.264 | Acceptable · Shortcut to row |
| L3 | C | Click Open in the message | CEO-107, Developer, current time, Lead | “RT20 Check sign-out on Android”, “TEST Developer”, “Today, 11:42”, “TEST Lead” | Pass | 06:12:20.605 | 06:12:21.598 | 0.993 | Fast · Matches 11:42 IST |
| L4 | C | Click New task on Mobile App Launch | Project and team selected | “Mobile App Launch” and “TEST Engineering”. Closed with Escape | Pass | 06:12:30.202 | 06:12:31.023 | 0.821 | Fast · No third task |
| D1 | D | Open Tasks → Mine | 23 before 24 Dec, CEO-105 blocked, finished only | CEO-107 before CEO-106. CEO-105 Blocked. “Show 1 finished” revealed CEO-104 and “Hide finished”. Folded again | Pass | 06:13:16.902 | 06:13:18.577 | 1.675 | Fast · Expansion took 0.807 s |
| D2 | D | Choose Blocked on CEO-106, then Cancel | Optional reason, no change | “What’s blocking it?” and “Mark blocked” with empty field. After Cancel, “Pending” and “No replies yet.” | Pass | 06:13:32.391 | 06:13:33.189 | 0.798 | Fast · Cancel took 0.818 s |
| B1 | B | Select Finished on CEO-102 | Finished fold and correct counts | “Total 2 Pending 1 Finished 1”. CEO-102 inside “Show 1 finished” | Pass | 06:14:10.038 | 06:14:12.180 | 2.142 | Acceptable · Counts agree |
| B2 | B | Click Mark blocked on CEO-103 | Blocked with Admin comment | “Blocked: RT20 waiting for the pilot customer list” by TEST Admin. “Total 2 Blocked 1 Finished 1” after refresh of list | Pass | 06:14:31.173 | 06:14:32.292 | 1.119 | Fast · Timed status. Reopened to verify comment |
| B3 | B | Check prefill, add Next and send once | Both tasks, reason, Blocked and confirmation | All fields matched. “You sent today’s update.” | Pass | 06:14:57.425 | 06:14:58.772 | 1.347 | Fast · Send to confirmation |
| C1 | A | Reload CEO Home | One row each for CEO-105 and CEO-103 | Two rows with quoted reasons. No “From report” row | Pass | 06:15:07.265 | 06:15:10.453 | 3.188 | Acceptable · No duplicates |
| C2 | A | Check date eligibility | After 00:30 IST on Dec 20 or later | Unverified: the briefing is written at night | Unverified | 06:15:17.608 | — | — | Date check only |
