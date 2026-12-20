# CEODesk · Twenty-second retest · Mine and Everyone

## 1. Summary

Saturday, 19 December 2026, India time. **10 Pass / 0 Fail / 2 Unverified** for app checks. Including S0, **11 Pass / 0 Fail / 2 Unverified**.  
Everyone stayed selected through all three CEO reloads. Each showed “Total 7 Pending 3 Blocked 2 Finished 2”.  
Back restored Mine. Forward restored Everyone. The Home round trip and the copied link also preserved Everyone.  
The Developer saw four tasks in Mine and five in Everyone. The project kept all five tasks.  
The briefing and Today checks require 20 December.

## 2. Results by fix

| Fix | Result | Steps | Evidence |
|---|---|---|---|
| W1 · Filter in the address | Works | W1–W6 | Only Everyone added `who=everyone`. Reloads kept both choices. Browser history restored the correct choice and counts. |
| Same tab and copied link | Works | W7–W8 | Home → Tasks returned to Everyone. The W5 address opened seven tasks in a new tab in the same profile. |
| Developer visibility | Works | D1 | Mine showed “Total 4 Pending 2 Blocked 1 Finished 1”. Everyone added CEO-101 for TEST Lead and showed “Total 5 Pending 3 Blocked 1 Finished 1”. |
| Project list | Works | D2 | Mobile App Launch showed the Tasks tab with Everyone selected before and after reload. CEO-105, CEO-101, CEO-107 and CEO-106 were visible. “Show 1 finished” revealed CEO-104. |
| New-day checks | Unverified | N1–N2 | The test ran on 19 December. |

## 3. Addresses

Only the part after the question mark is shown. Times measure each action to its visible result.

| Step and action | Address | Selected | Total | Seconds | Class |
|---|---|---|---|---|---|
| W1 · Tasks | `view=issues` | Mine | 0 | 8.633 | Slow |
| W2 · Everyone | `view=issues&who=everyone` | Everyone | 7 | 0.898 | Fast |
| W2 · Reload | `view=issues&who=everyone` | Everyone | 7 | 3.376 | Acceptable |
| W3 · Second reload | `view=issues&who=everyone` | Everyone | 7 | 2.303 | Acceptable |
| W3 · Third reload | `view=issues&who=everyone` | Everyone | 7 | 2.757 | Acceptable |
| W4 · Mine | `view=issues` | Mine | 0 | 0.901 | Fast |
| W4 · Reload | `view=issues` | Mine | 0 | 2.842 | Acceptable |
| W5 · “See everyone’s tasks” | `view=issues&who=everyone` | Everyone | 7 | 0.979 | Fast |
| W6 · Back once | `view=issues` | Mine | 0 | 0.963 | Fast |
| W6 · Forward once | `view=issues&who=everyone` | Everyone | 7 | 0.802 | Fast |
| W7 · Return to Tasks | `view=issues&who=everyone` | Everyone | 7 | 0.665 | Fast |
| W8 · Open W5 address | `view=issues&who=everyone` | Everyone | 7 | 3.034 | Acceptable |

## 4. Screen text

### N1 · Briefing

Unverified: needs 20 December

### N2 · Today

Unverified: needs 20 December

## 5. User actions

| Step | Message | Asked UTC | Reply observed UTC | Reply |
|---|---|---|---|---|
| S0 | Action needed: S0. For the twenty-second retest I only open pages, reload them and use the browser Back and Forward buttons, as TEST CEO and TEST Developer in TEST Company. I do not change, create or delete anything, and I do not sign in to Google Drive. Do you approve? | ≈06:37:19 | ≈06:37:41.588 | yes |

These times bracket the exchange. Exact chat timestamps were unavailable.

## 6. New problems

No functional failure was observed. W1 took 8.633 seconds to show “Total 0”, “Nothing is assigned to you.” and “See everyone’s tasks”. The Acceptable range ends at 5 seconds. Chrome controls had timed out during setup before W1. The observed time includes screen-reading delay, so this result alone cannot identify the cause.

## 7. Full step record

I hard-reloaded 17 local tabs before W1. I verified TEST Company in separate 1440 × 860 Chrome windows for TEST CEO (A) and TEST Developer (D). I made no CEODesk data changes, database queries or Google Drive sign-ins.

Times are UTC on 19 December 2026. W2, W4 and D2 measure the reload itself. W8 measures Enter to the list in the new tab. W3, W6, W7 and D1 cover multiple actions. Their combined times include the intervals between actions. S0 is the approval wait.

| ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---|---|
| S0 | User | Request approval | Wait for approval | yes | Pass | ≈06:37:19 | ≈06:37:41.588 | ≈22.588 | Too slow by threshold, human wait only |
| W1 | A | Click Tasks | Empty Mine, no who | “Nothing is assigned to you.” and “See everyone’s tasks” | Pass | 06:41:18.014 | 06:41:26.647 | 8.633 | Slow |
| W2 | A | Select Everyone and reload | Everyone with seven tasks | “Total 7 Pending 3 Blocked 2 Finished 2” before and after | Pass | 06:41:34.933 | 06:41:38.309 | 3.376 | Acceptable |
| W3 | A | Reload twice more | Everyone both times | Same seven and same totals twice | Pass | 06:41:38.309 | 06:41:43.369 | 5.060 | Slow combined, each Acceptable |
| W4 | A | Select Mine and reload | Empty Mine, no who | “Total 0” and “See everyone’s tasks” both times | Pass | 06:41:51.095 | 06:41:53.937 | 2.842 | Acceptable |
| W5 | A | Click empty-list link | Everyone, seven tasks | Everyone, seven tasks, who=everyone | Pass | 06:41:54.197 | 06:41:55.176 | 0.979 | Fast |
| W6 | A | Back, then Forward | Mine, then Everyone | Back gave 0, Forward gave 7. Both addresses matched | Pass | 06:41:55.423 | 06:41:57.647 | 2.224 | Acceptable combined, each Fast |
| W7 | A | Home, then Tasks | Keep Everyone | Everyone, seven tasks | Pass | 06:42:04.084 | 06:42:06.432 | 2.348 | Acceptable combined |
| W8 | A | Paste W5 link into new tab | Everyone, seven tasks | Same CEO profile, Everyone, seven tasks | Pass | 06:42:09.455 | 06:42:12.489 | 3.034 | Acceptable |
| D1 | D | Open Tasks, reload Everyone, reload Mine | 4 → 5 → 4 | Mine showed CEO-105 Blocked, CEO-107 and CEO-106 Pending, “Show 1 finished”. Everyone added CEO-101. Mine restored the original list | Pass | 06:42:46.124 | 06:42:56.794 | 10.670 | Slow combined. Reloads 2.835 and 2.481 s, both Acceptable |
| D2 | D | Reload Mobile App Launch → Tasks | All project tasks | Everyone selected, four open and one finished. Returned the fold to its original state | Pass | 06:43:13.588 | 06:43:17.871 | 4.283 | Acceptable |
| N1 | A | Date check only | Briefing from Dec 20 | Unverified: needs 20 December | Unverified | 06:43:21.522 | — | — | Date restriction |
| N2 | A | Date check only | Three plans on Dec 20 | Unverified: needs 20 December | Unverified | 06:43:21.522 | — | — | Date restriction |

