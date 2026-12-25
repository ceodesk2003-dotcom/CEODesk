# CEODesk retest 52 · Drishti Labs

## 1. Summary

Thursday, 24 December 2026, India time.  
CEO-130 opened on the right with the title visible from both search and Tasks.  
“New task” stayed out of search and the panels. The owner got one notice per change. The team lead got none for CEO-121.  
**12 Pass / 0 Fail / 0 Unverified**, including approval and setup.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| F1 Task over search | Works | A1 | The panel filled the right side. The query and results stayed on the left. |
| F2 Title at the top | Works | A1, T1 | The title and Blocked status showed before scrolling. Imran’s comment was lower down. |
| F3 New task visibility | Works | A1, A2, H1 | Hidden during search and under panels. Visible again on Tasks and Home. |
| F4 Report panels | Works | A2, H1 | Both reports showed the full content and “Show in Reports” without overlap. |
| F5 Owner notices | Works | N1–N2, H1 | Four changes produced four distinct notices for Rohan. None appeared for the lead. |
| F6 Notice opens task | Works | N2 | The top notice opened CEO-121 with its title visible. |

## 3. Screen text

W1 was one private Chrome window, 1440 × 860. The demo was Drishti Labs. The visitor names differed from the names in the company records. The starting facts matched. Each search was checked after at least 3 seconds.

### D1 and A1 · CEO

“Hi Meera,” · “You are the CEO.” · “Tasks” · “New task” at the top right. I confirmed the button on return to Tasks. The initial Tasks click time was unavailable.

Search “blocked tasks” showed “Tasks”, “Blocked ×” and “Blocked 3”. No “New task” appeared.

1. ERR-112 — Silk Road camera sends no images after 9 pm
2. CEO-130 — Get more GPU hours from the cloud provider
3. CEO-118 — Sign the data agreement with the second city

### A1 and T1 · CEO-130

Both openings showed the same full-height right panel. The first line was “CEO-130 Task” with “Close” on the right. In A1 the dimmed search stayed on the left. In T1 the dimmed “Everyone” list stayed on the left. The initial lines were visible without scrolling.

```text
CEO-130    Task                                           Close
Get more GPU hours from the cloud provider
Status      Blocked
Review      Needs review
Assigned to Imran Shaikh
Assigned on 20 Dec, 10:00
Team        Vision AI
Project     Face clean-up v2
Due         26/12/2026
Assigned by Kavya Iyer
Description
Ask for 8 GPUs instead of 2, so face clean-up v2 trains in 1 week instead of 4.
Discussion 1
Reply. @ for people or docs, # for tasks
```

“Needs review” was unchecked. In A1, scrolling revealed “Imran Shaikh” · “23 Dec, 11:30” · “Blocked: Our GPU limit is 2 cards. The request for 8 is with the cloud provider's support team.”

“Close” returned to “blocked tasks”. Escape returned to “Tasks” with “New task”. In T1 I opened the row from Everyone twice to confirm the view with the list scrolled to the blocked rows.

### A2 · Report from search

“Vikram plans” showed “Reports”, “Last 7 days”, “Vikram Singh ×”, “Yesterday”, “Fixed the dashboard search for plates typed with spaces. The route map is half done.”, “Vikram Singh” and “Platform”. No “New task” appeared in search or over the full-height right panel. “Close” was at the top right.

```text
Vikram Singh’s report
Date    2026-12-23
Status  On track
Team    Platform
Done
Fixed the dashboard search for plates typed with spaces. The route map is half done.
Next
Finish the route on the map.
Show in Reports
```

The first Escape returned to search. The second restored Tasks and “New task”.

### N1 · CEO changes

Search showed “Tasks”, “Label 3,000 rainy night plates” and “CEO-121, In progress, Signal Pilot (Phase 2), Rohan Das”. The full-height right panel opened at “CEO-121 Task” with “Close”, then “Label 3,000 rainy night plates”, “Status” · “In Progress”, “Review” · “Needs review” unchecked, “Assigned to” · “Rohan Das”.

| Step | Status | Needs review | Checked again at UTC | Extra window, question or error |
|---|---|---|---|---|
| N1a | In Progress | Checked | 06:14:34.014 | None |
| N1b | In Progress | Unchecked | 06:14:53.368 | None |
| N1c | Pending | Unchecked | 06:15:02.966 | None |
| N1d | In Progress | Unchecked | 06:15:12.299 | None |

### N2 · Member

“Hi Asha,” · “You are an engineer in Vision AI.” The sidebar showed “Notifications” with **7** before opening. All seven rows were under “New”, in this order.

| Title | Body | Time |
|---|---|---|
| Arjun Rao marked CEO-121 as In Progress | Label 3,000 rainy night plates | Just now |
| Arjun Rao marked CEO-121 as Pending | Label 3,000 rainy night plates | Just now |
| Arjun Rao turned off review for CEO-121 | Label 3,000 rainy night plates | Just now |
| Arjun Rao turned on review for CEO-121 | Label 3,000 rainy night plates | 1 min ago |
| Kavya Iyer sent CEO-115 back | Write the model card for the plate reader: Add the night and rain numbers separately, and list which signals the test images came from. | 19 h ago |
| Divya Menon mentioned you in ERR-120 | @Rohan Das it happens when two cars stop bumper to bumper at the line. Seen 14 times at the Hebbal signal yesterday. | 19 h ago |
| Divya Menon assigned you an error: ERR-120 | Two cars close together get each other's plate numbers | 19 h ago |

Only the first notice was opened. A full-height right panel showed these lines with no scrolling.

```text
CEO-121    Task                                           Close
Label 3,000 rainy night plates
Status      In Progress
Assigned to Rohan Das
Assigned on 19 Dec, 10:00
Team        Vision AI
Project     Signal Pilot (Phase 2)
Due         24/12/2026
Assigned by Kavya Iyer
Description
Rain makes plates shine and blur. Label 3,000 of these so the plate reader learns them.
```

After closing the panel the sidebar showed “Notifications” without a number. The page still said “New”. I did not use “Mark all read”.

### H1 · Team lead

“Hi Kiran,” → “Needs you” → “Need about 800 more Hindi plate examples.” · “At risk” · “Rohan Das” · “Vision AI” · “Report, Yesterday”. The full-height right panel had “Close” at the top right. No “New task” appeared inside or over the report. Escape restored Home with “New task”.

```text
Rohan Das’s report
Date    2026-12-23
Status  At risk
Team    Vision AI
Done
Kannada letters added to the plate reader. Labelled 1,200 of 3,000 rainy night plates.
Next
Fix the model card. Look at the close-cars plate mix-up.
Blockers
Need about 800 more Hindi plate examples.
Show in Reports
```

The sidebar showed “Notifications” with **2** before opening. Three notices were visible in total.

| Section | Title | Body | Time |
|---|---|---|---|
| New | Sneha Kulkarni sent CEO-114 for review | Night unblur: test GFPGAN and CodeFormer on 500 night faces | 17 h ago |
| New | Imran Shaikh marked CEO-130 as Blocked | Get more GPU hours from the cloud provider: Our GPU limit is 2 cards. The request for 8 is with the cloud provider's support team. | 23 Dec |
| Earlier | Rohan Das sent CEO-115 for review | Write the model card for the plate reader | 22 Dec |

### Input method

Chrome did not accept mouse coordinates for these rows. I activated the visible controls through macOS accessibility and checked the layout with screenshots. No application error appeared.

| Step | Method |
|---|---|
| S0 | Chat approval |
| D1 | Accessibility controls, pasted text, Enter, Space, Enter |
| A1 | Search field and row by accessibility, pasted query, Tab and Page Down for the comment, Close and Escape |
| A2 | Accessibility search and row, pasted query, Escape twice |
| T1 | Accessibility activation of Everyone, task row and Close |
| N1 | Accessibility search and row, pasted query |
| N1a, N1b | Accessibility activation of Needs review once per step |
| N1c, N1d | Accessibility activation of Status and its visible option once per step |
| N2 | Accessibility role, entry, Notifications, first notice and Close. Pasted text and Enter, Space, Enter. |
| H1 | Accessibility role and entry, pasted text and Enter, Space, Enter. Tab to the row, accessibility activation, Escape, then Notifications. |

For each role I used “Leave demo” → “Leave without rating”. The rating screen said “Meera, how clear is the picture now?”, “Asha, how clear is the picture now?” or “Kiran, how clear is the picture now?”. “Send and leave” was disabled.

## 4. User actions

| Step | Message | Asked UTC | Answered UTC |
|---|---|---|---|
| S0 | Action needed: S0. For Retest 52, I’ll use the existing demo URL and password as CEO, Team Lead and Member in one private Chrome window.<br><br>I’ll test task and report panels, search and notifications.<br><br>**Only on CEO-121**, I’ll turn Needs review on and off, then change In Progress → Pending → In Progress. As Member, I’ll open Notifications and click one notice.<br><br>I’ll make no other changes, send no ratings, and leave TEST Company untouched.<br><br>Do you approve? | Exact time unavailable | “yes” before testing. Exact time unavailable. |

## 5. New problems

No application failure was observed. The Member badge disappeared while the “New” heading remained. The test did not specify how the badge should behave after opening Notifications. The screen did not establish whether each notice was marked read.

## 6. Full step record

UTC on 24 December 2026. Each time pair measures the main action to its first observed result. It includes browser control and observation time. It excludes the later checks. D1 measures the final Enter to Home. Customer approval has no measured response time.

| ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---|---|---|
| S0 | Chat | User | Approve scope | Approval first | yes | Pass | — | — | — | Approved |
| D1 | W1 | Meera | Enter demo, check Tasks | Greeting and New task | Both visible | Pass | 06:11:18.656 | 06:11:19.330 | 0.674 | Fast |
| A1 | W1 | Meera | Open CEO-130 from blocked tasks | Right panel, title first | Three results, title above comment, search retained | Pass | 06:12:50.582 | 06:12:51.386 | 0.804 | Fast |
| A2 | W1 | Meera | Open Vikram’s report | Uncovered report | Clear, both Escape checks passed | Pass | 06:13:38.035 | 06:13:38.771 | 0.736 | Fast |
| T1 | W1 | Meera | Open CEO-130 from Everyone | Title visible | Right panel at top | Pass | 06:13:51.728 | 06:13:52.887 | 1.159 | Acceptable |
| N1 | W1 | Meera | Open CEO-121 | Rohan, In Progress, off | All matched | Pass | 06:14:21.934 | 06:14:22.718 | 0.784 | Fast |
| N1a | W1 | Meera | Tick review | On | Checked | Pass | 06:14:29.585 | 06:14:31.921 | 2.336 | Slow |
| N1b | W1 | Meera | Untick review | Off | Unchecked | Pass | 06:14:49.708 | 06:14:51.333 | 1.625 | Acceptable |
| N1c | W1 | Meera | Select Pending | Pending | Pending | Pass | 06:14:59.476 | 06:15:00.933 | 1.457 | Acceptable |
| N1d | W1 | Meera | Restore In Progress | Original values | In Progress, off | Pass | 06:15:09.183 | 06:15:10.251 | 1.068 | Acceptable |
| N2 | W1 | Asha | Open Notifications | Four owner notices | Four at top of seven. First opened CEO-121 | Pass | 06:15:49.212 | 06:15:49.705 | 0.493 | Fast |
| H1 | W1 | Kiran | Open Rohan’s report | Clear report, no CEO-121 notices | Clear, no matching notice | Pass | 06:16:53.542 | 06:16:54.264 | 0.722 | Fast |

Other UTC checks included the N2 notice click at 06:15:55.066 to 06:15:55.898 (0.832 s, Fast) and H1 Notifications at 06:17:00.676 to 06:17:01.163 (0.487 s, Fast). The last exit returned to “Try the demo” at 06:17:08.816.

## 7. What changed

In Drishti Labs, CEO-121 review went on and then off. Status went from In Progress to Pending and back to In Progress. The owner received four notices. I opened only the In Progress notice. I did not use “Mark all read”, send a rating, write a report in CEODesk or change another task. No changes were made in TEST Company or any other workspace.
