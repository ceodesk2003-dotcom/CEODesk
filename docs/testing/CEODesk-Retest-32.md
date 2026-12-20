# CEODesk retest 32 — Who appears in “Needs you”?

## 1. Summary

Sunday, 20 December 2026 in India · TEST Company  
L2 — TEST Lead saw only the Engineering blocker while a member of Sales.  
L3 — TEST CEO saw both blocked tasks, each with its report text once.  
Z1 and Z2 — Original memberships and all three Home lists restored. **7 Pass / 0 Fail / 0 Unverified** including S0.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| L1 · Team lead visibility | Works | L1, L-add, L2 | Sales appeared in Yesterday and Today. Neither the Sales report nor CEO-103 appeared in Needs you. |
| Manager visibility and duplicate rows | Works | L1, L2, L3 | One Engineering row for the lead. One Engineering and one Sales row for the CEO. Each carried the matching report text. |
| Restore teams | Works | Z1, Z2 | Sales returned to two people. Engineering retained its lead. All six original Home rows returned in order. |
| L2 · Nightly briefing | Unverified | Outside scope | No nightly generation tested. Excluded from step counts. |

## 3. Screen text

Rows follow screen order. Dots separate fields. “Blocked” was red. There was no additional right-hand label on blocked rows. The titles identify CEO-105 and CEO-103. The keys were absent from the titles.

### L1 · TEST Lead

**Yesterday**

- Test sign-in with a valid account on Android · TEST Developer · TEST Engineering · Task done
- Android sign-in passed. · TEST Developer · TEST Engineering · Reported
- Assigned both sign-in checks and shared the launch plan. · You · TEST Engineering · Reported

**Needs you**

- Verify password reset email on staging · Blocked · TEST Developer · TEST Engineering · “Need staging inbox access from TEST Lead.”

**Today**

- Review Android results and finish the readiness checklist. · You · TEST Engineering · Planned
- Verify the reset email. · TEST Developer · TEST Engineering · Planned

The Teams menu showed “TEST Engineering” with “1 new” only.

### L-add · TEST CEO

“Teams” → “TEST Sales” → “People”. The header showed “TEST Sales”, “2 people”, “1 open task”, “1 blocked”, “Project RT23 Pilot demo”. Tabs were “Tasks”, “Channel”, “Docs”, “Reports”, “People”. The page showed “Everyone in the workspace” and “Add people”.

| Person | Role | Position | Work | Controls |
|---|---|---|---|---|
| TEST CEO (you) | Master admin | CEO | No open tasks | — |
| TEST Admin | Admin | Operations | 1 open task | Make lead · Remove |

“Add people” opened “Add people to TEST Sales”. Under “Already in the workspace” the rows were “TEST Lead” · “Add” and “TEST Developer” · “Add”. I used “Add” beside TEST Lead. Only TEST Developer remained in the picker. I left “New to the workspace? Invite by email” unused and clicked “Close”.

The two original rows stayed in order. The third row read “TEST Lead” · “Member” · “Tech Lead” · “No open tasks” · “Make lead” · “Remove”. The header showed “3 people”, “1 open task”, “1 blocked”, “Projects Mobile App Launch, RT23 Android beta, RT23 Pilot demo”.

### L2 · TEST Lead

**Yesterday**

- Identify two pilot customers for the demo · TEST Admin · TEST Sales · Task done
- Test sign-in with a valid account on Android · TEST Developer · TEST Engineering · Task done
- CEO-102 Identify two pilot customers for the demo · TEST Admin · TEST Sales · Reported
- Android sign-in passed. · TEST Developer · TEST Engineering · Reported
- Assigned both sign-in checks and shared the launch plan. · You · TEST Engineering · Reported

**Needs you**

- Verify password reset email on staging · Blocked · TEST Developer · TEST Engineering · “Need staging inbox access from TEST Lead.”

**Today**

- Review Android results and finish the readiness checklist. · You · TEST Engineering · Planned
- RT20 Send the demo script draft · TEST Admin · TEST Sales · Planned
- Verify the reset email. · TEST Developer · TEST Engineering · Planned

The Teams menu showed “TEST Engineering” with “1 new” and “TEST Sales”.

### L3 · TEST CEO

**Yesterday**

- Identify two pilot customers for the demo · TEST Admin · TEST Sales · Task done
- Test sign-in with a valid account on Android · TEST Developer · TEST Engineering · Task done
- CEO-102 Identify two pilot customers for the demo · TEST Admin · TEST Sales · Reported
- Android sign-in passed. · TEST Developer · TEST Engineering · Reported
- Assigned both sign-in checks and shared the launch plan. · TEST Lead · TEST Engineering · Reported

**Needs you**

- Verify password reset email on staging · Blocked · TEST Developer · TEST Engineering · “Need staging inbox access from TEST Lead.”
- Draft a five-minute mobile demo script for pilot customers · Blocked · TEST Admin · TEST Sales · “CEO-103 Draft a five-minute mobile demo script for pilot customers: RT20 waiting for the pilot customer list”

**Today**

- RT20 Send the demo script draft · TEST Admin · TEST Sales · Planned
- Verify the reset email. · TEST Developer · TEST Engineering · Planned
- Review Android results and finish the readiness checklist. · TEST Lead · TEST Engineering · Planned



### Z1 · TEST CEO

“Teams” → “TEST Sales” → “People”. The list still showed TEST CEO (you), TEST Admin and TEST Lead in the order and roles recorded after L-add. I clicked “Remove” beside TEST Lead.

> Remove from TEST Sales?  
> TEST Lead will leave TEST Sales but stay in the workspace and their other teams. Their tasks stay.

The buttons were “Cancel” and “Remove from team”. I chose “Remove from team”. The app showed “TEST Lead removed from TEST Sales.” The header returned to “2 people”, “1 open task”, “1 blocked”, “Project RT23 Pilot demo”.

- TEST CEO (you) · Master admin · CEO · No open tasks
- TEST Admin · Admin · Operations · 1 open task · Make lead · Remove

“TEST Engineering” → “People” showed “3 people” and “Led by” with TEST Lead.

- TEST Lead · Team lead · Tech Lead · 2 open tasks · Remove as lead · Remove
- TEST Developer · Member · Developer · 3 open tasks · Make lead · Remove
- TEST CEO (you) · Master admin · CEO · No open tasks

### Z2 · TEST Lead

**Yesterday**

- Test sign-in with a valid account on Android · TEST Developer · TEST Engineering · Task done
- Android sign-in passed. · TEST Developer · TEST Engineering · Reported
- Assigned both sign-in checks and shared the launch plan. · You · TEST Engineering · Reported

**Needs you**

- Verify password reset email on staging · Blocked · TEST Developer · TEST Engineering · “Need staging inbox access from TEST Lead.”

**Today**

- Review Android results and finish the readiness checklist. · You · TEST Engineering · Planned
- Verify the reset email. · TEST Developer · TEST Engineering · Planned

The Teams menu showed “TEST Engineering” with “1 new” only.

## 4. User actions

S0 was the only request. The exact request and reply timestamps were unavailable. I observed “yes” by 06:29:36.759 UTC before testing.

> Action needed: S0. For the thirty-second retest in TEST Company:  
> 1. As TEST CEO, I add TEST Lead to TEST Sales as a plain member, not lead.
> 2. As TEST Lead, I read Home.
> 3. As TEST CEO, I remove TEST Lead from TEST Sales again, restoring the original team membership.
>
> I do not change anything else, create or delete anything, send a question to GodsEye, or sign in to Google Drive.  
> Do you approve?

## 5. New problems

- **L1 setup.** I expected Home after clicking “Home”. The address changed but the Engineering screen remained visible from 06:30:38.082 to 06:30:53.100 UTC (15.018 s). I opened the same address in a fresh tab in the Lead profile. The account appeared after 9.503 s. I verified Home and then timed the required reload.
- **L-add and Z1.** The Sales header listed three projects during membership and one before and after. Only a membership change was requested. The test does not define which projects this header should show. This observation does not establish any change to project ownership or access.

I hard-reloaded nine open app tabs across four windows before the functional checks. I used separate Chrome profiles. The CEO window was 1440 × 860. The Lead window remained 1440 × 859 after a resize attempt.

## 6. Full step record

Times are UTC on 20 December 2026. Durations run from the indicated action to the first observed result. Separate follow-up checks are timed below.

| ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---:|---|
| S0 | User | Request approval | Explicit consent | “yes” | Pass | Unknown | By 06:29:36.759 | — | Scope approved |
| L1 | C | Reload Home | CEO-105 once, no Sales | 3 Yesterday, 1 Needs you, 2 Today | Pass | 06:31:35.517 | 06:31:38.953 | 3.436 | Slow. One combined row |
| L-add | A | Click Add beside TEST Lead | Sales member only | Left picker. Roster showed Member | Pass | 06:32:54.861 | 06:32:58.847 | 3.986 | Slow. Role confirmed after Close |
| L2 | C | Reload Home | Only CEO-105 needs attention | 5 Yesterday, 1 Needs you, 3 Today | Pass | 06:33:20.840 | 06:33:24.512 | 3.672 | Slow. Sales visible elsewhere |
| L3 | A | Reload Home | Both blockers once | CEO-105 and CEO-103 with report text | Pass | 06:33:38.326 | 06:33:41.426 | 3.100 | Slow. No duplicate reports |
| Z1 | A | Click Remove from team | Two in Sales, Engineering lead retained | Original Sales roster and confirmation. Engineering verified separately | Pass | 06:34:51.413 | 06:34:53.376 | 1.963 | Acceptable. Membership restored |
| Z2 | C | Reload Home | Same lists as L1 | All rows and order matched | Pass | 06:36:21.097 | 06:36:25.747 | 4.650 | Slow. Sales absent |

L-add “Close” to visible roster took 0.726 s (06:33:06.837–06:33:07.563, Fast). Z1 Engineering “People” to visible role took 0.457 s (06:34:54.093–06:34:54.550, Fast).

