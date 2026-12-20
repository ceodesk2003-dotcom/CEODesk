# CEODesk · Twenty-first retest

## 1. Summary

Saturday, 19 December 2026, India time. **6 Pass / 1 Fail / 3 Unverified** including S0. App checks alone were **5 / 1 / 3**.  
A1 showed “TEST CEO” and “TEST Company” in all three readings. The top “CEODesk” label is correct.  
D1 showed the correct names in all nine task readings. I never saw “Not assigned”. The first two seconds were unverified.  
A2 failed because reload reset Everyone to Mine. After I restored Everyone and expanded finished work, all seven names matched.  
N1 and N2 need 20 December. I made no changes to CEODesk data.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| Account line | Works | A1 | All three readings gave “TEST Company” under “TEST CEO”. The product name beside the logo is separate. |
| Task names after loading | Works | D1, D2, B1, L1, A2 | Every visible task matched its expected assignee and assigner. The self-assigned task named TEST Admin once. |
| Names during initial loading | Unverified | D1, B1, L1, A2 | The first task readings came after 2 seconds. I could not verify grey bars or rule out a brief incorrect label. |
| Everyone after reload | Does not work | A2 | Everyone was selected before reload. Mine was selected afterward. |
| Blocker rows | Works | A3 | Two tasks, two quoted reasons, no separate report row. |
| Briefing and plans | Unverified | N1, N2 | Test date was 19 December. |

### Assignment check

| Task | Status | Name text | Verified in |
|---|---|---|---|
| CEO-101 | Pending | TEST Lead, assigned by TEST CEO | L1, A2 |
| CEO-102 | Finished | TEST Admin, assigned by TEST CEO | B1, A2 |
| CEO-103 | Blocked | TEST Admin | B1, A2 |
| CEO-104 | Finished | TEST Developer, assigned by TEST Lead | D2, A2 |
| CEO-105 | Blocked | TEST Developer, assigned by TEST Lead | D1, L1, A2 |
| CEO-106 | Pending | TEST Developer, assigned by TEST Lead | D1, L1, A2 |
| CEO-107 | Pending | TEST Developer, assigned by TEST Lead | D1, L1, A2 |

## 3. Reload readings

Each start is the hard-reload command. The first reading is the first returned Chrome accessibility snapshot. These readings are samples. They do not show every frame or prove that a new page had already replaced the preceding one.

| A1 reload | Start UTC | First reading UTC | Seconds | First line | Second line |
|---|---|---|---|---|---|
| 1 | 06:24:50.556 | 06:24:50.954 | 0.398 | TEST CEO | TEST Company |
| 2 | 06:24:50.954 | 06:24:51.361 | 0.407 | TEST CEO | TEST Company |
| 3 | 06:24:51.361 | 06:24:51.777 | 0.416 | TEST CEO | TEST Company |

The account button still read “TEST CEO, TEST Company” at the follow-up check.

| D1 reload | Start UTC | First reading UTC | Seconds | CEO-105 | CEO-106 | CEO-107 |
|---|---|---|---|---|---|---|
| 1 | 06:25:42.846 | 06:25:45.115 | 2.269 | TEST Developer, assigned by TEST Lead | TEST Developer, assigned by TEST Lead | TEST Developer, assigned by TEST Lead |
| 2 | 06:25:45.116 | 06:25:47.543 | 2.427 | TEST Developer, assigned by TEST Lead | TEST Developer, assigned by TEST Lead | TEST Developer, assigned by TEST Lead |
| 3 | 06:25:47.543 | 06:25:49.725 | 2.182 | TEST Developer, assigned by TEST Lead | TEST Developer, assigned by TEST Lead | TEST Developer, assigned by TEST Lead |

D1, all three reloads — **Unverified: first 2 s not seen**. The same limitation applies to the loading portions of B1 (2.318 s), L1 (2.878 s) and A2 (2.669 s). B1 and L1 are scored on the visible names. D1 is scored conservatively because its primary purpose is the loading transition.

## 4. Screen text

### A3 · Two rows

```text
Needs you
Verify password reset email on staging
Blocked   TEST Developer   TEST Engineering   “Need staging inbox access from TEST Lead.”

Draft a five-minute mobile demo script for pilot customers
Blocked   TEST Admin   TEST Sales
“CEO-103 Draft a five-minute mobile demo script for pilot customers: RT20 waiting for the pilot customer list”
```

### N1 · Briefing

Unverified: needs 20 December

### N2 · Today

Unverified: needs 20 December

## 5. User actions

| Step | Message | Asked UTC | Answer observed UTC | Reply |
|---|---|---|---|---|
| S0 | Action needed: S0. For the twenty-first retest I only open pages and read them as TEST CEO, TEST Admin, TEST Lead and TEST Developer in TEST Company. I do not change, create or delete anything, and I do not sign in to Google Drive. Do you approve? | ≈06:23:24 | ≈06:23:43.706 | yes |

The times bracket the approval exchange. Exact chat timestamps were unavailable.

## 6. New problems

**A2 — Everyone resets to Mine.** Before reload, the CEO saw “Total 7 Pending 3 Blocked 2 Finished 2”. After reload, Mine was selected and the page offered “See everyone’s tasks”. I expected the company list to remain available as specified in A2. Selecting Everyone again took 0.805 s. Opening “Show 2 finished” took 1.161 s and exposed both finished rows. No task showed an incorrect name.

## 7. Full step record

I hard-reloaded 13 local CEODesk tabs before testing. I used separate Chrome profiles and 1440 × 860 windows for the measured checks. The Lead window was resized before L1. All four accounts were in TEST Company. I used no database queries and did not sign in to Google Drive.

Times are UTC on 19 December. A1 and D1 cover three reloads each. The table above gives individual readings. B1 and A2 include expanding the finished group. D2 measures opening the group. I then closed it and verified “Show 1 finished” returned. Speed classes include screen-reading time. S0 measures the human wait.

| ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---|---|
| S0 | User | Request approval | Wait for yes | yes | Pass | ≈06:23:24 | ≈06:23:43.706 | ≈19.706 | Too slow by threshold, excluded from app timing |
| A1 | A | Reload Home three times | TEST CEO above TEST Company | Correct in all readings | Pass | 06:24:50.556 | 06:24:51.778 | 1.222 | Fast. Top logo label is correct |
| D1 | D | Reload Mine three times | Names or grey bars, then correct names | Correct names at first readings. Unverified: first 2 s not seen | Unverified | 06:25:42.846 | 06:25:49.725 | 6.879 | Slow combined. Each reload Acceptable |
| D2 | D | Show and hide finished work | CEO-104 names Developer and Lead | Both names correct, fold closed again | Pass | 06:25:59.297 | 06:26:00.433 | 1.136 | Fast |
| B1 | B | Reload Mine and show finished | Admin once on CEO-103, CEO assigns CEO-102 | Both matched | Pass | 06:26:46.972 | 06:26:50.528 | 3.556 | Acceptable. Early loading unverified |
| L1 | C | Reload Engineering Tasks | Lead and CEO on CEO-101, Developer and Lead on other three | All four matched | Pass | 06:27:27.888 | 06:27:30.766 | 2.878 | Acceptable. Early loading unverified |
| A2 | A | Reload Everyone and inspect seven tasks | Company list after reload with correct names | Returned to Mine. All seven names matched after recovery | Fail | 06:27:54.173 | 06:27:59.525 | 5.352 | Slow including recovery. Early loading unverified |
| A3 | A | Open Home | Two quoted blockers | Two rows, no “From report” | Pass | 06:28:05.781 | 06:28:08.182 | 2.401 | Acceptable |
| N1 | A | Date check only | Briefing from Dec 20 | Unverified: needs 20 December | Unverified | 06:28:08.185 | — | — | Date restriction |
| N2 | A | Date check only | Plans from Dec 20 | Unverified: needs 20 December | Unverified | 06:28:08.185 | — | — | Date restriction |

