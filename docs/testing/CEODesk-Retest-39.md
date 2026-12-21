# CEODesk retest 39 · TEST Company

## 1. Summary

Monday, 21 December 2026 in India. One Escape closed the panel after both submissions, Send back and Approve. The exact 1 s limit remains unverified.  
TEST Lead’s Inbox showed 1 at the first reading (0.001 s) and stayed at 1. Both counts cleared in 1.591 s.  
**10 Pass / 0 Fail / 5 Unverified** including S0. Four steps lack exact closure timing and one lacked a self-mention.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| F2 · Panel focus | Works | E1–E6 | All four actions returned focus to the panel. One Escape closed it each time. All three Tab stops stayed inside. The 1 s performance target is unverified. |
| F3 · Inbox count | Works | C1–C4 | Only one unread message after deletion. No count of 2 in 21 readings. Both badges cleared within 2 s. |
| N2 · Person card | Works | P1–P3 | “Message TEST” opened TEST Lead’s existing conversation with “RT39 first message”. |
| Own card | Unverified | P4 | No own @name found. |

## 3. Screen text

### Task panel

**E1.** CEO-111 displayed “RT39 Check the panel focus”. The “Status” row showed a small yellow dot, the white word “Pending” and a small gray downward chevron immediately to its right. The arrow was visible with the menu closed. Below it, “Review” showed a checked square and “Needs review”. Due was 23/12/2026.

| Step | Opened from | Immediately before Escape | First reading after one Escape |
|---|---|---|---|
| E2 | Developer · Notifications | “In Review”. “Send for review” disappeared. | Panel closed. “Notifications” showed with focus on the assignment notice. |
| E3 | Lead · Tasks | “What needs to change?” closed. “In Progress” and “Needs review” showed. Due remained 23/12/2026. | Panel closed. “Tasks” showed with focus on “RT39 Check the panel focus”. |
| E4 | Developer · Tasks | “In Review”. “Send for review” disappeared. | Panel closed. “Tasks” showed with focus on the page. |
| E5 | Lead · Tasks | “Finished”. “Approve” and “Send back” disappeared. | Panel closed. “Tasks” showed with focus on the page. |

Each action returned focus to “Task: RT39 Check the panel focus”. I made no focus click between the action and Escape. The automatic comment read “Changes asked: RT39: check Escape”. The history read “Sent for review 21 Dec · Sent back 21 Dec · Sent for review 21 Dec · Approved 21 Dec”.

**E6.** Tab moved to “Delete” (0.735 s), “Close task (Esc)” (0.460 s), then “Status” with “Finished” (0.766 s). No control was activated. Escape closed the panel.

### Inbox count

- **C1.** At 09:24:54.172 UTC the sidebar read “Inbox” with no badge. It was still clear before the switch. TEST Lead’s Home stayed open behind TEST Developer from 09:25:01.076. I waited until 09:26:01.079 before opening the Developer Inbox. No Lead reload occurred.
- **C2.** “RT39 first message” appeared at 09:26:16.318 UTC (0.627 s). “RT39 to delete” appeared at 09:26:19.601 (0.656 s). The prompt read “Delete message?” and “Your message will be removed for everyone in this channel. Replies to it stay. This can't be undone.” After “Delete message”, the preview showed “14:56” and “You: RT39 first message”. Only the first RT39 message remained.
- **C3.** The foreground switch began at 09:28:14.696, over 13 s after deletion was verified. The first available Lead Home screen at 09:28:15.141 already showed “Inbox 1 new”. The first logged sample followed 0.001 s later. No reload or Inbox click occurred during sampling. The switch itself took at most 0.445 s to observe.
- **C4.** The list opened in 0.463 s. TEST Developer was first with “14:56”, “RT39 first message” and “1 new”, then TEST Admin and TEST CEO. The sidebar showed “Inbox 1 new”. The conversation contained no “RT39 to delete”.

| Check | Seconds after start, sampled at approximately 0.5 s intervals | Sidebar | Conversation row |
|---|---|---|---|
| C3 | 0.001, 0.588, 1.088, 1.597, 2.087, 2.588, 3.087, 3.583, 4.083, 4.588, 5.087, 5.589, 6.083, 6.586, 7.086, 7.588, 8.104, 8.598, 9.086, 9.589, 10.079 | 1 throughout | Inbox closed |
| C4 | 0.460, 0.592, 1.105 | 1 | 1 |
| C4 | 1.591, 2.092, 2.601, 3.075, 3.578 | No badge | No badge |

### Company and person card

**P1.** I selected “TEST Lead · Tech Lead” from the mention list. The Company post showed “RT39 person card check @TEST Lead” at “2:58 PM”. The mention was clickable.

**P2.** The card showed “TEST Lead”, “Tech Lead”, “Email”, “virgoai2003@gmail.com”, “Teams”, “TEST Engineering” and the button “Message TEST”.

**P3.** “Inbox” opened with “Messages to TEST Lead”. The preview read “14:56” and “You: RT39 first message”. The composer showed “Message TEST Lead. # for a task”. I sent nothing from this screen.

**P4.** No own @name found. The visible Company history contained the launch post and the RT39 mention of TEST Lead. I skipped the self-card check.

### New notifications

| Recipient | Title | Body |
|---|---|---|
| TEST Developer | TEST Lead assigned you a task: CEO-111 | RT39 Check the panel focus |
| TEST Lead | TEST Developer sent CEO-111 for review | RT39 Check the panel focus |
| TEST Developer | TEST Lead sent CEO-111 back | RT39 Check the panel focus: RT39: check Escape |
| TEST Lead | TEST Developer sent CEO-111 for review | RT39 Check the panel focus |
| TEST Developer | TEST Lead approved CEO-111 | RT39 Check the panel focus |
| TEST Lead | TEST Developer mentioned you in Company | RT39 person card check @TEST Lead |

## 4. User actions

Times are UTC observations around each exchange. Exact chat timestamps were unavailable. Desktop controls did not permit bringing ChatGPT to the front.

**S0** · Asked around 09:19:12. “yes.” observed by 09:20:11.

> Action needed: S0. For the thirty-ninth retest in TEST Company:
> 1. As TEST Lead I create one task, "RT39 Check the panel focus", for TEST Developer, with the review tick on. TEST Developer sends it for review, TEST Lead sends it back with "RT39: check Escape", TEST Developer sends it again, and TEST Lead approves it. At the end the task is Finished.
> 2. TEST Developer sends TEST Lead two private messages in the Inbox and deletes one of them.
> 3. TEST Developer writes one message in the Company channel: "RT39 person card check @TEST Lead". TEST Lead gets a mention notice for it.
>
> I do not change anything else, I do not delete anything else, I do not send a question to GodsEye, and I do not sign in to Google Drive. Do you approve?

**C2** · Asked around 09:26:34. “yes” observed by 09:27:59.437.

> Action needed: C2. CEODesk says this deletion cannot be undone, so browser controls require confirmation now. May I delete only **“RT39 to delete”** from the private conversation with TEST Lead? “RT39 first message” will stay.

## 5. New problems

**E1 · Delayed update in the original Lead tab.** I clicked Create task at 09:21:40.811. The form still showed “Saving” after 8 s. The screen image and accessibility readings also differed. The task appeared in the assignment notice and task list. A fresh tab in the same Lead profile displayed the correct panel. I submitted once. The cause of the delay is unknown.

**Measurement limits.** I waited 1 s before reading each Escape result as instructed. Screen capture added 0.480–0.568 s. All first readings showed closed panels. The readings do not establish the exact instant of closure, so E2–E5 are Unverified for timing. No failed Escape was observed.

## 6. Full step record

All times are UTC on 21 December 2026. B is TEST Developer. C is TEST Lead. I used separate Chrome profiles and hard-reloaded the local app tabs. A blank Developer tab and a delayed Lead tab required fresh local tabs in their respective profiles. The observed window was **1440 × 847**, 13 px shorter than requested. Times include browser observation overhead. E1 measures the successful panel opening. E6 measures all three Tab presses. C2 measures deletion. P4 measures opening Company.

| ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---|---|
| S0 | User | Ask for approval | Yes before testing | Approved | Pass | ~09:19:12 | by 09:20:11 | — | Human response |
| E1 | C | Create and inspect | Arrow and checked review | Both visible on CEO-111 | Pass | 09:23:26.153 | 09:23:27.046 | 0.893 | Fast |
| E2 | B | Escape after submission | Closed within 1 s | Closed on first reading | Unverified | 09:23:56.378 | 09:23:57.858 | 1.480 | Acceptable observation |
| E3 | C | Escape after return | Closed within 1 s | Closed on first reading | Unverified | 09:24:19.175 | 09:24:20.708 | 1.533 | Acceptable observation |
| E4 | B | Escape after resubmission | Closed within 1 s | Closed on first reading | Unverified | 09:24:31.415 | 09:24:32.983 | 1.568 | Acceptable observation |
| E5 | C | Escape after approval | Closed within 1 s | Closed on first reading | Unverified | 09:24:38.242 | 09:24:39.743 | 1.501 | Acceptable observation |
| E6 | C | Tab three times | Focus inside | All three inside | Pass | 09:24:49.916 | 09:24:51.877 | 1.961 | Acceptable total |
| C1 | C/B | Check Home, background Lead | No badge, idle 60 s | No badge, waited 60.003 s | Pass | 09:24:53.435 | 09:24:54.172 | 0.737 | Fast |
| C2 | B | Send two, delete second | First remains | Confirmed | Pass | 09:27:59.803 | 09:28:01.441 | 1.638 | Acceptable |
| C3 | C | Return to Home | 1 within 2 s | 1 on all 21 readings | Pass | 09:28:15.141 | 09:28:15.142 | 0.001 | Fast, already visible |
| C4 | C | Read conversation | Both clear within 2 s | Both clear at 1.591 s | Pass | 09:28:31.422 | 09:28:33.013 | 1.591 | Acceptable |
| P1 | B | Send Company post | Clickable mention | Opened correct card | Pass | 09:28:56.666 | 09:28:57.076 | 0.410 | Fast |
| P2 | B | Click mention | Message TEST | Exact button present | Pass | 09:29:03.858 | 09:29:04.590 | 0.732 | Fast |
| P3 | B | Click Message TEST | Lead thread | Retained message visible | Pass | 09:29:12.280 | 09:29:13.034 | 0.754 | Fast |
| P4 | B | Check own mention | No self-message button | No own @name found | Unverified | 09:29:13.034 | 09:29:13.512 | 0.478 | Fast, skipped |

## 7. What changed

- **CEO-111 · RT39 Check the panel focus** was created by TEST Lead for TEST Developer in TEST Engineering, Mobile App Launch. Final status **Finished**, due **23 December 2026**.
- The private thread retained “RT38 hello from Developer”, “RT38 second message, edited”, “RT38 reply from Lead” and “RT39 first message”. Only “RT39 to delete” was removed.
- Company retained “RT39 person card check @TEST Lead”. TEST Lead received the mention notification.

