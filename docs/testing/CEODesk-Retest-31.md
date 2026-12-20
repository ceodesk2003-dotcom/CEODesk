# CEODesk · Retest 31 · Required to-do date

## 1. Summary

- Sunday, 20 December 2026 in India · TEST Developer · TEST Company · **4 Pass / 0 Fail / 0 Unverified**. S0 is separate.
- On the To-do page and inside CEO-106, the app showed a red date field and “Choose a date.” No browser warning bubble appeared.
- Both titles stayed in place until a date was supplied. The notes saved with 20/12/2026. CEO-106’s fields and discussion stayed unchanged.
- Both RT31 notes were removed. A fresh tab confirmed “Nothing to do yet.” The immediate removal timings use Chrome’s accessibility readings.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| M3 · Missing date | Works | O1, O2 | Enter in both forms and Add on the main page showed the app’s red text and underline. No undated row appeared. The error cleared on the first reading after date entry. |
| Private list and task link | Works | O2, O3 | The private row appeared in CEO-106 and on To-do. The task fields and comments matched before and after. |
| Cleanup | Works | Z1 | Both rows disappeared from Chrome’s accessibility tree in under one second each. A new tab confirmed that the list stayed empty. |

## 3. Screen text

The following readings are in screen order. “Empty” describes an input with no value. The displayed date placeholder was “dd/mm/yyyy”.

### O1 · To-do page

The heading was “To-do”. The line below was “Only you can see this list.”

| State | Add box | Date | Task | Button | Lines below the form |
|---|---|---|---|---|---|
| Before typing | Add a to-do | dd/mm/yyyy | No task | Add (disabled) | Nothing to do yet. |
| Enter without a date | RT31 Call the bank | dd/mm/yyyy (red text and underline) | No task | Add | Choose a date.<br>Nothing to do yet. |
| Click Add without a date | RT31 Call the bank | dd/mm/yyyy (red text and underline) | No task | Add | Choose a date.<br>Nothing to do yet. |
| Select today | RT31 Call the bank | 20/12/2026 | No task | Add | Nothing to do yet. |
| Enter with today’s date | Add a to-do | dd/mm/yyyy | No task | Add (disabled) | RT31 Call the bank · 20/12/2026 |

“Choose a date.” appeared in red directly below the form. Neither attempt showed the browser’s “Please fill in this field.” popup. The warning and red styling cleared when the date was complete. The form reset after save.

### O2 · CEO-106

“CEO-106 Task” → “RT20 Check sign-in on iPhone” → “Your to-dos” → “Only you can see these.”

| State | Add box | Date | Button | Lines below the form |
|---|---|---|---|---|
| Before typing | Add a step for this task | dd/mm/yyyy | Add (disabled) | No steps yet. |
| Enter without a date | RT31 Check the spam folder | dd/mm/yyyy (red text and underline) | Add | Choose a date.<br>No steps yet. |
| Select today | RT31 Check the spam folder | 20/12/2026 | Add | No steps yet. |
| Enter with today’s date | Add a step for this task | dd/mm/yyyy | Add (disabled) | RT31 Check the spam folder · 20/12/2026 |

The inline message appeared without a browser popup. The title stayed in the box. The warning cleared when the date was complete. The private row appeared after Enter.

| CEO-106 field | Before and after |
|---|---|
| Status | Pending |
| Assigned to | TEST Developer |
| Assigned on | Yesterday, 11:41 |
| Team | TEST Engineering |
| Project | Mobile App Launch |
| Due | 2026-12-24 |
| Assigned by | TEST Lead |
| Description | No description. |
| Discussion | No replies yet. |

### O3 · To-do page from top to bottom

1. “To-do”
2. “Only you can see this list.”
3. “Add a to-do” · “dd/mm/yyyy” · “No task” · “Add”
4. “RT31 Call the bank” · “20/12/2026”
5. “RT31 Check the spam folder” · “20/12/2026”
   - “CEO-106 RT20 Check sign-in on iPhone”

Both rows were open. Only the spam-folder row had a task link. After Z1, the same header and empty form appeared with “Nothing to do yet.”

## 4. User actions

Times are UTC. Chat delivery timestamps were unavailable. The answer times below are the first recorded observations after each reply.

| Step | Message | Asked | Answer observed |
|---|---|---|---|
| S0 | Action needed: S0. For the thirty-first retest in TEST Company, as TEST Developer: 1. On the To-do page, I try to add “RT31 Call the bank” without a date, then add it with today's date. 2. Inside CEO-106, in my private “Your to-dos” section, I try to add “RT31 Check the spam folder” without a date, then add it with today's date. These are private notes. They do not change CEO-106, and no one else sees them. At the end, I delete these two to-dos. I do not create or change any task, delete anything else, send a question to GodsEye, or sign in to Google Drive. Do you approve? | Time unavailable | “yes” by 05:39:23.311 |
| Z1 | Action needed: Z1. Browser controls require confirmation immediately before permanent deletion. May I delete only these two TEST Developer private to-dos? RT31 Call the bank. RT31 Check the spam folder. Both date validation tests passed, and CEO-106 remained unchanged. | About 05:41:22 | “ok” by 05:41:58.906 |

## 5. New problems

No new app defect was confirmed. Two test limitations affect the readings.

| Step | What I saw | Expected | Screen description and follow-up |
|---|---|---|---|
| Setup | Developer window measured 1440 × 859. The resize attempt failed. | 1440 × 860 | The full forms and warnings were visible. I opened a fresh tab after the first tab gave a blank screen capture. |
| Z1 | Chrome’s accessibility tree reported both rows gone. A screenshot still showed both old rows, including after a hard reload. | Empty page immediately and after reload | A fresh tab in the same Developer profile showed “Nothing to do yet.” visually and in the accessibility tree. The exact time of the visible repaint in the original tab is unverified. |

## 6. Full step record

UTC on 20 December 2026. D means TEST Developer. I issued hard reloads for the seven identified CEODesk tabs before the tests. The times include browser reading delay. Multiple entries follow action order. Fast is below 1 s, Acceptable is 1–2 s, Slow is over 2–5 s and Too slow is over 5 s.

| ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---|---|
| S0 | User | Approve scope | Wait for approval | yes | Approved | Unavailable | By 05:39:23.311 | — | User wait |
| O1 | D | Enter without date<br>Click Add<br>Complete date<br>Enter to save | Inline error twice, clear, save and reset | All matched. No popup. | Pass | 05:40:21.826<br>05:40:22.413<br>05:40:35.786<br>05:40:37.630 | 05:40:22.211<br>05:40:23.116<br>05:40:36.685<br>05:40:38.174 | 0.385<br>0.703<br>0.899<br>0.544 | Fast throughout |
| O2 | D | Open CEO-106<br>Enter without date<br>Complete date<br>Enter to save | Private warning, then dated row. Task unchanged. | All matched. No popup. | Pass | 05:40:45.362<br>05:40:55.073<br>05:41:04.025<br>05:41:05.853 | 05:40:46.102<br>05:40:55.468<br>05:41:04.950<br>05:41:06.425 | 0.740<br>0.395<br>0.925<br>0.572 | Fast throughout |
| O3 | D | Open To-do | Two dated rows, one task link | Both dated 20/12/2026. Correct link. | Pass | 05:41:14.740 | 05:41:15.707 | 0.967 | Fast |
| Z1 | D | Delete bank<br>Delete spam folder<br>Hard reload<br>Independent fresh load | Both removals persist | Empty list confirmed. See section 5 for display timing. | Pass | 05:42:11.033<br>05:42:11.700<br>05:42:16.922<br>05:42:22.718 | 05:42:11.700<br>05:42:12.080<br>05:42:17.307<br>05:42:25.941 | 0.667<br>0.380<br>0.385<br>3.223 | Fast<br>Fast<br>Fast<br>Slow |

