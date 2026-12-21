# CEODesk retest 38 · TEST Company

## 1. Summary

Monday, 21 December 2026 in India. The owner could not select Finished. The giver sent CEO-109 back and approved it.  
Move removed CEO-110 in **1.209 s**. None of the four rows returned in 20 s. TEST CEO saw no private messages in Inbox or search.  
**18 Pass / 1 Fail / 2 Unverified** including S0. TEST Lead initially saw 3 unread messages after one was deleted. Opening Inbox corrected the count to 2.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| V1 · Review option | Works | R1, M1 | Hidden for self. Unchecked by default for TEST Developer. |
| V2 · Review controls | Partly works | R2–R3 | The correct controls appeared for both roles. The giver’s status arrow was not visually verified. |
| V3 · Giver’s Home | Works | R4, R8 | Both review actions appeared on each submission. |
| V4 · Send back | Works | R5–R6 | Required reason, revised due date, automatic comment and quote all matched. |
| V5 · History | Works | R8 | Four events in order. |
| V6 · Notifications | Works | R3–R8 | Both submissions, return and approval reached the intended accounts. |
| N1 · Inbox | Partly works | I1–I4 | Correct participants, editing, deletion and reply. Initial sidebar count was high by one. |
| N2 · Person card | Unverified | I5 | No @name found. |
| F1 · Home speed | Works | R5, R8, M3–M5 | All four removals took under 1.3 s. No return observed. |

## 3. Screen text

### Review and Home

R1 showed “TEST Lead (you)” without Review. Selecting “TEST Developer” exposed “I check it before it’s finished” unticked. Both tasks used “TEST Engineering”, “Mobile App Launch” and “Medium”. Chrome used dd/mm/yyyy.

R2 showed Status → Review → Assigned to → Assigned on → Team → Project → Due → Assigned by. “Pending” was a selector. “Needs review” was checked. R3 showed “Review Needed” and “Send for review” without a tick. The menu listed “Backlog”, “Pending”, “In Progress”, “Blocked”, “In Review”, “Canceled”. Escape dismissed the list.

Each group below follows screen order. Separators distinguish adjacent labels. A dash means no action was exposed.

| Step | Title | Under title | Right |
|---|---|---|---|
| R4, R8 | Prepare launch readiness checklist | Due today · You · TEST Engineering | Due today |
| R4, R8 | RT38 Check the review flow | Waiting for your review · TEST Developer · TEST Engineering | Approve · Send back |
| R4, R8 | RT34 waiting for the staging inbox | Blocked · TEST Developer · TEST Engineering | From report |
| R6 | RT38 Check the review flow | Changes asked · You · TEST Engineering · “RT38: add a screenshot” | Yours |
| R6 | RT34 waiting for the staging inbox | Blocked · You · TEST Engineering | From report |
| R9 | Draft a five-minute mobile demo script for pilot customers | Blocked · TEST Admin · TEST Sales · “CEO-103 Draft a five-minute mobile demo script for pilot customers: RT20 waiting for the pilot customer list” | — |
| R9 | RT34 waiting for the staging inbox | Blocked · TEST Developer · TEST Engineering | From report |
| M2, M4 | RT38M Check the move speed | Overdue · You · TEST Engineering | New date · Done |
| M2, M4 | RT34 waiting for the staging inbox | Blocked · You · TEST Engineering | From report |
| M3, M5 after action | RT34 waiting for the staging inbox | Blocked · You · TEST Engineering | From report |

R5 displayed “What needs to change?”, “CEO-109 RT38 Check the review flow”, “For example: the reset email still shows the old logo”, “Due”, “23/12/2026”, “Cancel” and “Send back”. Empty submission kept the dialog open with a red underline and “Write what needs to change.” The saved reason was “RT38: add a screenshot”. The panel showed “In Progress”, 25/12/2026 and “Changes asked: RT38: add a screenshot”. After R7 only the RT34 report remained on the owner’s list.

R8 showed “Approve” and “Send back” in the panel. Escape closed the panel. Approval was on Home.

- Before approval — “Sent for review 21 Dec · Sent back 21 Dec · Sent for review 21 Dec”
- After approval — “Sent for review 21 Dec · Sent back 21 Dec · Sent for review 21 Dec · Approved 21 Dec”

### Row removal

| Step | Action | Message | Seconds | Returned in next 20 s |
|---|---|---|---:|---|
| R5 | Send back | CEO-109 sent back. | 0.883 | No |
| R8 | Approve | CEO-109 approved. | 0.922 | No |
| M3 | Move with default 22/12/2026 | CEO-110 moved to 22 Dec. | 1.209 | No |
| M5 | Done | CEO-110 finished. | 1.222 | No |

### New task notifications

| Recipient | Title | Body |
|---|---|---|
| Developer | TEST Lead assigned you a task: CEO-109 | RT38 Check the review flow |
| Lead | TEST Developer sent CEO-109 for review | RT38 Check the review flow |
| Developer | TEST Lead sent CEO-109 back | RT38 Check the review flow: RT38: add a screenshot |
| Lead | TEST Developer sent CEO-109 for review | RT38 Check the review flow |
| Developer | TEST Lead approved CEO-109 | RT38 Check the review flow |
| Developer | TEST Lead assigned you a task: CEO-110 | RT38M Check the move speed |
| Lead | TEST Developer moved CEO-110 from 21 Dec to 20 Dec | RT38M Check the move speed |
| Lead | TEST Developer moved CEO-110 from 20 Dec to 22 Dec | RT38M Check the move speed |
| Lead | TEST Developer moved CEO-110 from 22 Dec to 20 Dec | RT38M Check the move speed |
| Lead | TEST Developer marked CEO-110 as Finished | RT38M Check the move speed |

### Inbox

“Inbox” showed “Private conversations. Only the two people read them.” and “Choose someone to message.” The avatars used initials.

| Step | People in order | Preview and count |
|---|---|---|
| I1 · Developer | TEST Admin (Operations), TEST CEO (CEO), TEST Lead (Tech Lead) | No count |
| I2 · Developer | TEST Lead, TEST Admin, TEST CEO | 14:31 · You: RT38 second message, edited · No count |
| I3 · Lead | TEST Developer, TEST Admin, TEST CEO | 14:31 · RT38 second message, edited · 2 new. Sidebar initially “Inbox 3 new”, then “Inbox 2 new” |
| I4 · CEO | TEST Admin, TEST Developer, TEST Lead | No preview or count |

I2 showed “Only you and TEST Lead can read this conversation.” and “Message TEST Lead. # for a task”. The second message showed “(edited)”. The dialog read “Delete message?” and “Your message will be removed for everyone in this channel. Replies to it stay. This can't be undone.” Only “RT38 to delete” was removed.

I3 showed both retained messages and no deleted text. The count was still 2 at 0.846 s and gone by 7.294 s. The 2 s deadline is unverified. The Developer sidebar showed “Inbox 1 new” 1.649 s after the reply without a reload.

I4 showed “Only you and TEST Developer can read this conversation.” with no conversation history. Searching RT38 in ⌘K returned CEO-110 and CEO-109, both Finished, and “Comment on RT38 Check the review flow” with “Changes asked: RT38: add a screenshot” and “TEST Lead, 21 Dec”. The palette offered “Ask GodsEye about “RT38””. No question was sent. Home showed “Tasks”, “rt38”, “Finished 2”, CEO-110 and CEO-109. Neither search showed Inbox content. This checks the visible screens only.

I5 showed one Company post from TEST CEO on 19 December. It contained no @name. No message was sent there.

## 4. User actions

Times are approximate UTC observations. Exact chat timestamps were unavailable.

**S0** · Asked around 08:51:15. “yes” observed by 08:52:36.

> Action needed: S0. For the thirty-eighth retest in TEST Company:
> 1. As TEST Lead I create one task, **"RT38 Check the review flow"**, for TEST Developer, with the review tick on.
> 2. TEST Developer sends it for review. TEST Lead sends it back with "RT38: add a screenshot" and moves the due date two days. TEST Developer sends it again, and TEST Lead approves it. At the end the task is Finished.
> 3. As TEST Lead I create a second task, **"RT38M Check the move speed"**, for TEST Developer, due today, without the review tick. As TEST Developer I move its due date to yesterday, use "New date" → "Move" on Home, move it back to yesterday, and then click "Done" on Home. At the end this task is Finished, due yesterday.
> 4. TEST Developer and TEST Lead send each other private messages in the Inbox. TEST Developer edits one of their own messages and deletes one.
>
> I do not change anything else, I do not delete anything else, I do not send a question to GodsEye, and I do not sign in to Google Drive. Do you approve?

**I2** · Asked after 09:02:13. “yes” observed by 09:05:15.

> Action needed: I2. Browser safety controls require confirmation immediately before deletion. May I delete only **“RT38 to delete”** from TEST Developer’s private conversation with TEST Lead?
>
> The other two messages will remain untouched.

Desktop controls blocked bringing ChatGPT to the front. Both approvals were received in this chat.

## 5. New problems

**I3 · Sidebar count after deletion.** When I switched to TEST Lead after deletion, the side menu showed “Inbox 3 new”. Two messages remained. Opening Inbox showed “2 new” in the list and sidebar. The mismatch was temporary. I did not establish how long it would last without opening Inbox.

**R7 · Panel dismissal observation.** After resubmission from a notification, the panel was still present on the next check after Escape. I used “Close task (Esc)”. The requested status and Home checks passed. Escape closed the panel normally in R8.

## 6. Full step record

UTC on 21 December 2026. A = TEST CEO, B = TEST Developer, C = TEST Lead. Separate Chrome profiles. Observed window 1440 × 847, 13 px shorter than requested. I attempted hard reloads across open CEODesk tabs. Blank Developer tabs required a fresh localhost tab in the same profile. Screen readings include browser control overhead. Times cover the main interaction in each row. I5 measures the heading only. The message loaded later.

| ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---|---|
| S0 | User | Request approval | Yes before testing | yes | Pass | ~08:51:15 | by 08:52:36 | — | Human approval |
| R1 | C | Create with review | Hidden for self, optional for another | Off for Developer until selected. CEO-109 created | Pass | 08:55:08.421 | 08:55:10.153 | 1.732 | Acceptable |
| R2 | C | Open giver panel | Pending, arrow, checked | Pending selector and checked box. Arrow not visually confirmed | Unverified | 08:55:19.834 | 08:55:20.734 | 0.900 | Fast |
| R3 | B | Send for review | No Finished option. In Review | Menu excluded Finished. Send button disappeared | Pass | 08:56:13.574 | 08:56:14.671 | 1.097 | Acceptable |
| R4 | C | Open Home | Review actions and notice | Both actions and notice present | Pass | 08:56:18.460 | 08:56:19.173 | 0.713 | Fast |
| R5 | C | Send back | Require reason, change due, remove within 3 s | Validated. In Progress, 25 Dec, comment present | Pass | 08:56:49.381 | 08:56:50.264 | 0.883 | Fast |
| R6 | B | Open Home | Quoted reason and notice | Both present | Pass | 08:57:49.700 | 08:57:50.810 | 1.110 | Acceptable |
| R7 | B | Resubmit | In Review, row gone | Both confirmed | Pass | 08:57:59.124 | 08:58:00.279 | 1.155 | Acceptable |
| R8 | C | Approve on Home | Remove within 3 s, Finished, history and notice | All confirmed | Pass | 08:58:29.963 | 08:58:30.885 | 0.922 | Fast |
| R9 | A | Open Home | No review buttons | Two blocked rows, no review actions | Pass | 08:59:12.573 | 08:59:13.648 | 1.075 | Acceptable |
| M1 | C | Create without review | Due 21 Dec | CEO-110 created, review off | Pass | 08:59:22.448 | 08:59:24.564 | 2.116 | Slow |
| M2 | B | Open Home after setting 20 Dec | Overdue and both actions | Both present | Pass | 08:59:39.192 | 08:59:40.411 | 1.219 | Acceptable |
| M3 | B | Move | 22 Dec, remove within 3 s | Panel confirmed 22 Dec. Row stayed gone | Pass | 08:59:45.964 | 08:59:47.173 | 1.209 | Acceptable |
| M4 | B | Open Home after restoring 20 Dec | Overdue and both actions | Both returned | Pass | 09:00:19.645 | 09:00:20.813 | 1.168 | Acceptable |
| M5 | B | Done | Finished, remove within 3 s | Finished, 20 Dec. Row stayed gone | Pass | 09:00:20.814 | 09:00:22.036 | 1.222 | Acceptable |
| M6 | C | Open Notifications | Three moves and one completion | Exactly four | Pass | 09:00:55.789 | 09:00:56.449 | 0.660 | Fast |
| I1 | B | Open Inbox | Other people, roles and prompt | Three people, initials and job titles | Pass | 09:00:57.744 | 09:00:58.831 | 1.087 | Acceptable |
| I2 | B | Confirm deletion after sending and editing | Edited preview first | Two messages remain. Lead first | Pass | 09:05:23.127 | 09:05:25.510 | 2.383 | Slow |
| I3 | C/B | Send reply and observe B | Two unread for C, one for B within 3 s | C initially saw 3. B received 1 without reload | Fail | 09:05:56.125 | 09:05:57.774 | 1.649 | Acceptable |
| I4 | A | Open Inbox, check searches | No private content | Empty conversation. Both searches clean | Pass | 09:06:17.397 | 09:06:18.296 | 0.899 | Fast |
| I5 | B | Open Company | Follow @name to Inbox | No @name found. Skipped | Unverified | 09:07:31.896 | 09:07:32.430 | 0.534 | Fast |

## 7. What changed

| Task | Owner | Status | Final due date |
|---|---|---|---|
| CEO-109 · RT38 Check the review flow | TEST Developer | Finished | 25 December 2026 |
| CEO-110 · RT38M Check the move speed | TEST Developer | Finished | 20 December 2026 |

TEST Lead created both tasks. The private conversation retains these messages in order.

1. TEST Developer — RT38 hello from Developer
2. TEST Developer — RT38 second message, edited
3. TEST Lead — RT38 reply from Lead

