# CEODesk retest 35 — Team lead status changes and arrows

## 1. Summary

Monday, 21 December 2026 in India · TEST Company · **7 Pass / 1 Fail / 0 Unverified** including approval.  
TEST Developer saw arrows on CEO-104 through CEO-107. TEST Lead saw arrows on all six rows.  
CEO-107 stayed Blocked after reload. Only TEST Developer received one alert. Reset to Pending succeeded without a new alert.  
A2 failed because Escape also closed the task panel. The status stayed Pending.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| B3 · Lead blocks a teammate’s task | Works | B1, B2 | The status and comment survived a hard reload. The owner received one alert. |
| B4 · Restore Pending | Works | B3 | No prompt or new alert. The Lead’s list showed Pending. The comment stayed. |
| A1 · Status arrow | Works | A1–A4 | All 12 row checks matched permissions. The panel arrow pointed up while open. The Escape issue is separate from the arrow display. |

## 3. Screen text

### A1 and A3 · Arrows before changing CEO-107

TEST Developer opened “Tasks” → “Everyone” → “Show 1 finished”. TEST Lead opened “TEST Engineering” → “Tasks”. “Everyone” was selected. I expanded “Show 1 finished” there too.

| Task | Status | A1 · TEST Developer arrow | A3 · TEST Lead arrow |
|---|---|---|---|
| CEO-105 | Blocked | Yes | Yes |
| CEO-101 | Pending | No | Yes |
| CEO-107 | Pending | Yes | Yes |
| CEO-106 | Pending | Yes | Yes |
| CEO-108 | Pending | No | Yes |
| CEO-104 | Finished | Yes | Yes |

### A2 · Task panel

“CEO-106” · “RT20 Check sign-in on iPhone” showed “Pending” with a down arrow while the pointer was over the title. The arrow pointed up with the menu open. The options were “Backlog”, “Pending”, “In Progress”, “Blocked”, “In Review”, “Finished”, “Canceled”. “Pending” was selected. Escape returned to the list. I reopened the task to check the unchanged status. “CEO-101” · “Prepare launch readiness checklist” showed “Pending” as plain text with no arrow.

### A4 · Alignment

Both task windows measured 1440 × 847, 13 pixels shorter than requested. In the Developer list, the text “Pending” on CEO-106 and CEO-107 ended about 16 pixels to the left of the same word on CEO-101 and CEO-108. The arrow occupied the gap. The Lead’s rows all reserved that space. No status text was clipped or overlapped. A4 was an observation step with no specified alignment requirement.

### B1 · TEST Lead

The panel initially showed “Pending” and “No replies yet.” The window showed the following text.

> What’s blocking it?  
> CEO-107 RT20 Check sign-out on Android  
> For example: waiting for access to the staging inbox  
> Your team lead is told. Everyone on the task sees it, and it goes into your daily report.  
> Cancel · Mark blocked

I entered “RT35 waiting for the test phone” and clicked “Mark blocked”. The panel showed “Blocked”. Under “Discussion 1”, the app showed “TEST Lead” · “21 Dec, 9:09” and “Blocked: RT35 waiting for the test phone”. I did not type a separate comment. No error toast was visible. After a hard reload, the list and reopened panel both showed “Blocked”. The same comment was present.

### B2 and B3 · Notifications

| Account | After Blocked | After Pending |
|---|---|---|
| TEST Developer | One new alert | Same Blocked alert, no new alert |
| TEST Lead | “You’re all caught up.” | No separate reset check requested for the actor |
| TEST CEO | “You’re all caught up.” | “You’re all caught up.” |
| TEST Admin | “You’re all caught up.” | “You’re all caught up.” |

The new notification showed “Just now”.

| Title | Body |
|---|---|
| TEST Lead marked CEO-107 as Blocked | RT20 Check sign-out on Android: RT35 waiting for the test phone |

An older entry dated “19 Dec” read “TEST Lead assigned you a task: CEO-107” with body “RT20 Check sign-out on Android”. It was already present and was excluded from the new alert count.

**B3.** In the same CEO-107 panel, TEST Lead selected “Pending”. No reason window or error toast appeared. “Blocked: RT35 waiting for the test phone” stayed in Discussion. After closing the panel and again after the notification checks, the Engineering task list showed “Pending” for CEO-107.

## 4. User actions

The chat did not provide exact message timestamps. I recorded the available UTC bounds and left unknown times unstated.

| Step | Time asked | Time answered | Reply |
|---|---|---|---|
| S0 | Unavailable | By 02:47:39.532 | “yes.” |
| A1 · Local connection lost | Unavailable | Unavailable | “i have opened the browsers now, try again.” |
| A1 · Only cloud Chrome visible | Unavailable | Before 03:31:41.907 | “how to do this? you do it if you can.” Local Mac access had returned. |

**S0**

> Action needed: S0. For the thirty-fifth retest in TEST Company, as TEST Lead I set CEO-107 to Blocked from the task panel with the reason “RT35 waiting for the test phone”, then set it back to Pending.
>
> I also open status menus to inspect them and close them without choosing.
>
> I do not change anything else, write a comment, delete anything, send a question to GodsEye, or sign in to Google Drive.
>
> Do you approve?

**A1 · First interruption**

> Action needed: A1. The desktop connection was lost while reloading Chrome. Please reconnect the ChatGPT desktop app and keep all four Chrome profiles open, then reply “Continue.”
>
> No task changes have been made. Your S0 approval remains valid.

**A1 · Second interruption**

> Action needed: A1. I tried again, but I can only access a cloud browser. Your four local Chrome profiles are still disconnected.
>
> Please switch this chat back to your local Mac environment in ChatGPT Desktop and reply “Continue.”
>
> Your approval remains valid. No tasks have been changed.

## 5. New problems

- **A2 · Escape closed two layers.** With the menu open, one Escape removed both the menu and CEO-106 panel. I expected the panel to remain available for the separate close action. The task list came back with the same status. I counted this as a failure of the interaction.
- **A4 · Text alignment.** The plain and editable labels ended at different horizontal positions. Reserving the arrow space on plain rows would align the words. This is a visual observation.

**Test conditions.** I restarted the local app with Webpack after Turbopack could not start a file-event stream. Automatic approval review blocked a server run because of possible external Sentry data transmission. I disabled reporting and telemetry for the replacement process. I hard-reloaded the app tabs and used separate profiles. I also opened localhost in the Sunny profile while identifying the reopened windows. I used only the four confirmed test accounts for checks. The visible account menus confirmed TEST Company. The dashboard addresses did not expose the workspace ID for independent confirmation. No database queries were used.

## 6. Full step record

Times are UTC. Each row measures the indicated action to the first observed result. Durations include browser-control delay. Additional screen checks follow the table.

| ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---:|---|
| S0 | User | Approve retest | Explicit approval | “yes.” | Pass | Unknown | By 02:47:39.532 | — | Approved |
| A1 | B | Expand finished row | Four editable rows | Four arrows, two plain | Pass | 03:37:15.753 | 03:37:16.903 | 1.150 | Acceptable |
| A2 | B | Open CEO-106 menu, then Escape | Arrow flips, menu alone closes | Up arrow. Escape also closed panel. CEO-101 plain | Fail | 03:37:33.909 | 03:37:35.019 | 1.110 | Acceptable menu opening |
| A3 | C | Expand finished row | Six arrows | All six present | Pass | 03:38:29.500 | 03:38:30.427 | 0.927 | Fast |
| A4 | B, C | Return to Developer window | Compare right edges | About 16 px shift, fully readable | Pass | 03:38:42.522 | 03:38:43.101 | 0.579 | Fast |
| B1 | C | Mark blocked | Blocked and comment persist | Both present after reload | Pass | 03:39:25.309 | 03:39:27.337 | 2.028 | Slow |
| B2 | B, C, A, D | Open owner alerts, then others | Owner only | One owner alert | Pass | 03:39:52.463 | 03:39:53.497 | 1.034 | Acceptable |
| B3 | C, B, A, D | Select Pending | Restore without prompt or alert | Pending, comment retained, no new alert | Pass | 03:40:19.044 | 03:40:20.378 | 1.334 | Acceptable |

B1 reopened after reload at 03:39:40.090–03:39:41.245 (1.155 s). B2 checks completed for Lead at 03:39:56.072, CEO at 03:40:04.106 and Admin at 03:40:06.734. B3 list confirmation completed at 03:40:21.297. Notification checks completed for Developer at 03:40:23.335, CEO at 03:40:26.359 and Admin at 03:40:28.866.

