# CEODesk · Retest 51 · Reports over search

## 1. Summary

Thursday, 24 December 2026 in India. **10 Pass / 1 Fail / 0 Unverified** across 11 steps, including S0.  
Reports opened over search from lists and word searches. Home showed the same report. No app freeze was observed in the completed run.  
Escape closed the panel first, then ended search. “Show in Reports” opened Platform at Vikram’s report.  
A5 failed on layout. CEO-130 opened in a centered window over search. Closing it preserved the results.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| F1 · Reports list | Works | A1 | Vikram’s right-side panel showed his update and plan over “Vikram plans”. |
| F2 · Word search | Works | A2 | Meera Pillai’s report showed the legal call, next step and blocker. |
| F3 · Escape order | Works | A1, A2, K1, H1, M1b | The first Escape kept the query. The second restored Tasks or Home. |
| F4 · Close | Works | A3 | Close left “Priya reports” open. Escape restored Tasks. |
| F5 · Show in Reports | Works | A4 | Search ended. Platform → Reports showed Vikram’s highlighted update. |
| F6 · Task over search | Partly works | A5 | CEO-130 opened over the list and closed back to it. The window was centered, with Discussion in view. |
| F7 · Home report | Works | H1 | The Home row and first search result opened identical Rohan Das reports. |
| F8 · Keyboard | Works | K1 | Down, three Tabs and Enter opened the report. Close had the focus outline. |

## 3. Screen text

**Run conditions.** One private Chrome window, W1, measured 1440 × 860. The first attempt started Wednesday, 23 December. Chrome window control and screen capture became unreliable during the CEO checks. On 24 December the window was on the sign-in page. I used the demo entry again in W1 and repeated the CEO checks. The tables use the completed 24 December run. S0 and the initial Meera welcome were on 23 December. No confirmed CEODesk freeze was identified.

**Changed fact.** The nightly rebuild moved Yesterday from 22 to 23 December. The agreement report marked “At risk” was now dated 23 December. I used that row for A2. The 22 December row was now “On track”.

**Interaction method.** Chrome rejected direct pointer clicks at the row coordinates. I used Chrome’s accessibility controls to activate the specified buttons and rows. The step table identifies those actions as AX. I used actual key events for Enter, Space, Escape, Down, Tab and the final Member search letters. The remaining query text was pasted into the focused search field. I checked all searches again after at least three seconds. Physical mouse behavior remains unverified.

### D1 · CEO entry

The initial welcome accepted “Meera”. Enter, Space and Enter led to “Hi Meera,”. On re-entry the app resumed “Hi Meera,” without another name prompt. The account showed “Meera” and “Drishti Labs”. The banner said “Demo company. Changes reset every night.” and “You are the CEO.” The selected page was “Tasks”.

### A1, A4 and K1 · Vikram plans

**Reports** · Last 7 days · Vikram Singh × · Yesterday

- Fixed the dashboard search for plates typed with spaces. The route map is half done.
- Vikram Singh · Platform

The same right-side panel appeared on all three openings. The visible “New task” button is recorded separately because it also appeared on the underlying page.

```text
Close
Vikram Singh’s report
Date
2026-12-23
Status
On track
Team
Platform
Done
Fixed the dashboard search for plates typed with spaces. The route map is half done.
Next
Finish the route on the map.
Show in Reports
```

A1 opened directly from the report row. “Vikram plans” remained visible behind the panel. The content fit the panel, so Page Down produced no measurable scroll distance. Escape restored the filtered list, then Tasks. A4 verified the panel button responded.

### A2 · call Meera about the agreement

No person filter appeared. The two sections were **Tasks** and **Reports**.

| Section | Title and excerpt | Grey line |
|---|---|---|
| Tasks | Sign the data agreement with the second city<br>The second city wants the pilot. Before we start, both sides sign how camera images are stored and who can see them. | CEO-118, Blocked, Signal Pilot (Phase 2), Meera Pillai |
| Reports | Meera Pillai’s report<br>Sent the agreement draft to the second city. Wait for their comments. | 22 Dec, On track, Field & Partnerships |
| Reports | Meera Pillai’s report<br>Call with the second city's legal team. Send them our answers on data storage. Waiting for their draft. | 23 Dec, At risk, Field & Partnerships |

```text
Close
Meera Pillai’s report
Date
2026-12-23
Status
At risk
Team
Field & Partnerships
Done
Call with the second city's legal team.
Next
Send them our answers on data storage.
Blockers
Waiting for their draft.
Show in Reports
```

The first Escape kept “call Meera about the agreement”. The second returned to Tasks.

### A3 · Priya reports

**Reports** · Last 7 days · Priya Nair ×

| Group | Report | Grey line |
|---|---|---|
| Yesterday | Car re-ID is now 2× faster on the edge box. Sent it for Arjun's review. | Priya Nair · Platform |
| Tuesday 22 Dec | The TensorRT version of car re-ID works: 39 ms a frame. | Priya Nair · Platform |

```text
Close
Priya Nair’s report
Date
2026-12-23
Status
On track
Team
Platform
Done
Car re-ID is now 2× faster on the edge box. Sent it for Arjun's review.
Next
Plan the update for the 5 new signals.
Show in Reports
```

“Close” at the top left the search open with “Priya reports”. Escape returned to Tasks.

### A4 · Destination

The title was “Platform”. The tabs were “Tasks”, “Channel”, “Docs”, “Reports” and “People”. “Reports” was selected. The screen was at “Yesterday” under “This week”. Two finished tasks appeared above the highlighted Vikram Singh update. The update showed “Signal Pilot (Phase 2)”, the Done text from A1 and “Next Finish the route on the map.” Priya Nair’s update began below it. Search had ended. I returned to Tasks from the sidebar without entering anything in the update form.

### A5 · blocked tasks

**Tasks** · Blocked × · Blocked 3

| Task | Row | Status |
|---|---|---|
| ERR-112 | Silk Board camera sends no images after 9 pm | Blocked |
| CEO-130 | Get more GPU hours from the cloud provider | Blocked |
| CEO-118 | Sign the data agreement with the second city | Blocked |

The window opened twice in the center. This was the visible part on opening:

```text
CEO-130   Task
Close
Discussion 1
Imran Shaikh   23 Dec, 11:30
Blocked: Our GPU limit is 2 cards. The request for 8 is with the cloud provider's support team.
Reply. @ for people or docs, # for tasks
```

Chrome also exposed the task heading “Get more GPU hours from the cloud provider”, “Status” → “Blocked”, “Review” → “Needs review” (unchecked), “Assigned to”, “Assigned on” → “20 Dec, 10:00”, “Team”, “Project”, “Due” → “26/12/2026”, “Assigned by” → “Kavya Iyer”, and “Description” → “Ask for 8 GPUs instead of 2, so face clean-up v2 trains in 1 week instead of 4.” The result row identified Imran Shaikh and “Face clean-up v2”. The upper fields were outside the visible opening area. Close returned to “blocked tasks”. Escape returned to Tasks.

### K1 · Keyboard

From “Vikram plans”, Down focused “Last 7 days”. The three Tab stops were “Vikram Singh”, the filter’s × (“Remove Vikram Singh”), and the report row. Enter opened the A1 panel. A thin rounded focus outline surrounded **Close** at the upper right. Chrome also reported “button Close” as focused. Escape twice restored the same query, then Tasks.

### H1 · Team lead Home and search

The CEO’s “Needs you” showed “Make car re-ID 2× faster on the edge box”, “Two cars close together get each other's plate numbers”, “Hire 2 ML engineers” and “3 blocked tasks are with their team leads”. No report row appeared.

After “Hi Kiran,” the Home row read “Need about 800 more Hindi plate examples.” · “At risk” · “Rohan Das” · “Vision AI” · “Report, Yesterday”. Escape closed the panel to “Hi Kiran,”.

**Rohan reports** → Reports · Last 7 days · Rohan Das ×. The rows matched M1b below. The Home row, first search row and Member’s first “my plans” row all showed the following panel:

```text
Close
Rohan Das’s report
Date
2026-12-23
Status
At risk
Team
Vision AI
Done
Kannada letters added to the plate reader. Labelled 1,200 of 3,000 rainy night plates.
Next
Fix the model card. Look at the close-cars plate mix-up.
Blockers
Need about 800 more Hindi plate examples.
Show in Reports
```

From search, Escape kept “Rohan reports”. The next Escape brought back “Hi Kiran,”.

### M1 · Member timing

“Hi Asha,” appeared. The stopwatch started at the final **s** key press after verifying the preceding text in the search box. I sampled the complete query, checked for the expected result and absence of loading rows, and kept checking through three seconds. Times are the first complete readings, including browser-control overhead. They are upper bounds on display time.

| Search | Visible result | Seconds | Class |
|---|---|---:|---|
| Priya plans · first | Reports · Last 7 days · “priya” × · No reports | 0.603 | Fast |
| Priya plans · repeat | Reports · Last 7 days · “priya” × · No reports | 0.595 | Fast |
| my plans | Reports · Last 7 days · three Rohan Das rows | 0.602 | Fast |

Both Priya searches were fast. Neither returned Priya Nair’s report. There was no meaningful difference between the first and second tries.

| Group | Report | Status and grey line |
|---|---|---|
| Yesterday | Kannada letters added to the plate reader. Labelled 1,200 of 3,000 rainy night plates. | At risk · Rohan Das · Vision AI · Blocker: Need about 800 more Hindi plate examples. |
| Tuesday 22 Dec | Cleaned 2,100 Kannada plate examples. | Rohan Das · Vision AI |
| Monday 21 Dec | Started on Hindi and Kannada plates. Collected 2,100 Kannada examples. | Rohan Das · Vision AI |

The first row opened the H1 panel. Escape restored “my plans”. The next Escape restored Home.

### Notices and exits

No new in-app error or toast appeared. The exit headings were “Meera, how clear is the picture now?”, “Kiran, how clear is the picture now?” and “Asha, how clear is the picture now?”. “Send and leave” was disabled. “Leave without rating” returned to “Try the demo” each time.

## 4. User actions

| Step | Message | Asked UTC | Answered UTC |
|---|---|---|---|
| S0 | Action needed: S0. For Retest 51, I’ll use the existing demo URL and password in one private Chrome window as CEO, Team Lead and Member.<br><br>I’ll test report side panels, Escape behavior, “Show in Reports”, Home reports and search speed.<br><br>I’ll always choose **Leave without rating**. I won’t edit reports, change data, approve tasks, delete anything, use GodsEye or sign in to Google.<br><br>Do you approve? | 23 Dec, before 11:41:20.674. Exact time unavailable. | “yes.” before 11:41:20.674 on 23 Dec. Exact time unavailable. |

## 5. New problems

| Step | Observed | Expected | Screen description |
|---|---|---|---|
| A5 · Fail | CEO-130 opened as a centered window on both attempts. | Task side panel over search. | A short box in the middle showed “CEO-130”, “Task”, “Close” and the discussion. The blocked results remained behind it. Closing preserved the query. |
| A1–A4, K1, H1, M1b · Visual finding | “New task” remained visible beside the report title. | A report panel with Close, report details and Show in Reports. | A bright white button appeared inside the dark panel area, below Close. It did not cover the sampled titles. I did not click it. Its source and interactivity are unverified. |
| A2 repeat · 23 Dec only | Chrome briefly stopped accepting input reliably. | The window should respond to keys and clicks. | The accessibility text and captured image differed. The browser also reported window and capture errors. Two Escapes had worked on the first attempt. I could not attribute the interruption to CEODesk. The full 24 Dec repeat passed. |

## 6. Full step record

All times are UTC. Except S0, the main table uses 24 December. AX means I activated the named Chrome accessibility control after direct coordinate clicks were unavailable. Each row times the key action specified. The timing class is separate from the functional verdict. M1a counts once for the two required trials.

| ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---|---|---|
| S0 | Chat | User | Approve | Consent | yes. | Pass | — | — | — | Times unavailable |
| D1 | W1 | Meera | AX Tasks after CEO Home | Hi Meera, then Tasks | Both present | Pass | 04:02:26.687 | 04:02:27.122 | 0.435 | Fast |
| A1 | W1 | Meera | AX Vikram row, Escape twice | Report → search → Tasks | Correct panel and order | Pass | 04:02:49.992 | 04:02:50.407 | 0.415 | Fast |
| A2 | W1 | Meera | AX at-risk report, Escape twice | Blocker and preserved query | Correct blocker and order | Pass | 04:03:01.480 | 04:03:02.143 | 0.663 | Fast |
| A3 | W1 | Meera | AX Priya row, AX Close, Escape | Search stays after Close | Priya reports stayed | Pass | 04:03:07.703 | 04:03:08.375 | 0.672 | Fast |
| A4 | W1 | Meera | AX Show in Reports | Platform at Vikram | Selected Reports, highlighted update | Pass | 04:03:18.587 | 04:03:19.289 | 0.702 | Fast |
| A5 | W1 | Meera | AX CEO-130 and Close, Escape | Side panel over search | Centered window, search retained | Fail | 04:03:35.370 | 04:03:36.338 | 0.968 | Fast |
| K1 | W1 | Meera | AX bar, Down, Tab × 3, Enter | Panel and focus inside | Close outlined | Pass | 04:03:56.275 | 04:03:56.882 | 0.607 | Fast |
| H1 | W1 | Kiran | AX Home row / AX search row | Same Rohan report | Identical panels | Pass | 04:05:26.529 / 04:05:36.219 | 04:05:27.202 / 04:05:36.899 | 0.673 / 0.680 | Fast / Fast |
| M1a | W1 | Asha | AX bar and final key, twice | No Priya records | No reports both times | Pass | 04:06:05.075 / 04:06:14.656 | 04:06:05.678 / 04:06:15.251 | 0.603 / 0.595 | Fast / Fast |
| M1b | W1 | Asha | AX bar, final key, AX first row | Own reports and panel | Three reports, matching Rohan panel | Pass | 04:06:19.683 | 04:06:20.285 | 0.602 | Fast |

### Supporting timings

| Action | Start UTC | Visible UTC | Seconds |
|---|---|---|---:|
| D1 · Initial Enter from welcome, 23 Dec | 11:41:57.172 | 11:41:57.808 | 0.636 |
| A1 · First Escape | 04:02:50.971 | 04:02:51.581 | 0.610 |
| A1 · Second Escape | 04:02:51.581 | 04:02:51.924 | 0.343 |
| A2 · First Escape | 04:03:02.340 | 04:03:02.700 | 0.360 |
| A2 · Second Escape | 04:03:02.700 | 04:03:03.304 | 0.604 |
| A3 · Open Priya panel | 04:03:07.003 | 04:03:07.413 | 0.410 |
| A3 · Escape after Close | 04:03:08.375 | 04:03:08.718 | 0.343 |
| A5 · Close task | 04:03:42.437 | 04:03:43.132 | 0.695 |
| A5 · Escape | 04:03:43.132 | 04:03:43.723 | 0.591 |
| K1 · First Escape | 04:03:57.067 | 04:03:57.670 | 0.603 |
| K1 · Second Escape | 04:03:57.671 | 04:03:58.020 | 0.349 |
| H1 · AX Leave without rating, Meera | 04:04:46.709 | 04:04:47.459 | 0.750 |
| H1 · Enter, Kiran | 04:05:02.789 | 04:05:03.399 | 0.610 |
| H1 · Escape to Home | 04:05:27.405 | 04:05:28.017 | 0.612 |
| H1 · AX Leave without rating, Kiran | 04:05:38.773 | 04:05:39.708 | 0.935 |
| M1 · Enter, Asha | 04:06:02.986 | 04:06:03.581 | 0.595 |
| M1b · Open first report | 04:06:27.000 | 04:06:27.672 | 0.672 |
| M1 · AX Leave without rating, Asha | 04:06:29.534 | 04:06:30.467 | 0.933 |

## 7. What changed

- **Drishti Labs** — No company data changed. No rating sent. No report written. No GodsEye question sent.
- **TEST Company** — Nothing changed. No real workspace used.
- **Browser** — W1 ended on “Try the demo”.

