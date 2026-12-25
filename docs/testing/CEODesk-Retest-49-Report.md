# CEODesk · Retest 49 · Home as a priority page

## 1. Summary

Wednesday, 23 December 2026 in India. **20 Pass / 2 Fail / 0 Unverified** across 22 steps, including S0.  
All three roles saw Today and Needs you only. No one saw another person’s plan in Today.  
The CEO saw three priority rows. The link opened all three blocked tasks on desktop and phone.  
“Vikram plans” missed Vikram. Mobile search had no × in the bar, and review controls overlapped results.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| F1 · Two lists | Works | C1, L1, M1, P1 | Today followed by Needs you. No Yesterday or weekday list. |
| F2 · Personal Today | Works | C2, L2, M2 | CEO had three to-dos and one due task. Lead and member each had one plan marked You. |
| F3 · CEO priorities | Works | C3 | Review, critical bug, urgent unassigned task, then the single line for team leads. |
| F4 · Blocked search | Partly works | C4, P1 | The same three results opened at both widths. Desktop Escape worked. Mobile lacked the requested × in the bar and showed overlapping controls. |
| F5 · Work in search | Partly works | C5a–C5c | Four completed tasks and ten reports. Searching for Vikram’s plans returned no matching person. |
| F6 · Team and personal issues | Works | L3, M3 | Five visible lead rows and one more waiting. All four member rows were marked You. |
| F7 · Visitor identity | Works | C0, L0, M0 | Welcome, greeting and account label used the visitor. No “You sign in as …” sentence. |

## 3. Screen text

One private Chrome window, W1. Desktop 1440 × 860, phone emulation 390 × 860, restored to 1440 × 860. I waited at least five seconds after Home appeared and scrolled to the end on each visit. In the tables, line breaks and columns separate visible labels. An em dash means no text in that column. I used the displayed “You” labels rather than the names Chrome reads for avatar images.

### C0, L0, M0 · Welcome and identity

The entry prompt showed “Before you walk in,”, “what should we call you?”, “Your first name” and “Continue”. The desktop banner said “Demo company. Changes reset every night.” and had “Leave demo”.

| Step | Greeting | Bottom account button | Top role text |
|---|---|---|---|
| C0 | Hi Meera, | Meera · Drishti Labs | You are the CEO. |
| L0 | Hi Kiran, | Kiran · Drishti Labs | You lead Vision AI. |
| M0 | Hi Asha, | Asha · Drishti Labs | You are an engineer in Vision AI. |

**C0 · CEO**

```text
Welcome to Drishti Labs, Meera.
From this moment, you are its CEO.
Drishti Labs makes camera software for traffic police. Everything inside comes from a real company’s work: its tasks, conversations and daily reports, with names changed to protect the people in it.
You have just walked in, and no one will brief you. Your three teams have been busy for months, and not everything is going well. Find out:
  What needs you today?
  Which team is stuck, and on what?
  What is the company betting on next?
When the picture is clear, press Leave demo at the top and tell us how clear it became.
Walk in
```

**L0 · Team lead**

```text
Welcome to Drishti Labs, Kiran.
From this moment, you lead Vision AI, the team that trains the models.
Drishti Labs makes camera software for traffic police. Everything inside comes from a real company’s work: its tasks, conversations and daily reports, with names changed to protect the people in it.
You have just walked in, and no one will brief you. Your team has been busy for months, and not everything is going well. Find out:
  Who on your team is stuck, and why?
  What is late, and what is it waiting on?
  What does your CEO need from you?
When the picture is clear, press Leave demo at the top and tell us how clear it became.
Walk in
```

**M0 · Member**

```text
Welcome to Drishti Labs, Asha.
From this moment, you are an engineer in Vision AI.
Drishti Labs makes camera software for traffic police. Everything inside comes from a real company’s work: its tasks, conversations and daily reports, with names changed to protect the people in it.
You have just walked in, and no one will brief you. Your team has been busy for months. Find out:
  What is on your plate today?
  Who is waiting on you?
  What should you finish first?
When the picture is clear, press Leave demo at the top and tell us how clear it became.
Walk in
```

### C1, L1, M1 · Section order

- CEO and team lead — greeting and briefing → Ask GodsEye → Today → Needs you.
- Member — greeting and briefing → Today → Needs you.

“Ask GodsEye” was a question box above the lists. I did not use it. No further list or new notice appeared.

### C2 · CEO · Today

| Row | Below | Right |
|---|---|---|
| Read Priya's re-ID speed results | Today | — |
| Call Meera about the second city agreement | Today | — |
| Decide on the GPU budget | Today · CEO-117 Approve the GPU budget for January–March 2027 | — |
| Approve the GPU budget for January–March 2027 | You | Due today |

### C3 · CEO · Needs you

| Row | Status | Person and team | Right |
|---|---|---|---|
| Make car re-ID 2× faster on the edge box | Waiting for your review | Priya Nair · Platform | Approve · Send back |
| Two cars close together get each other's plate numbers | Critical bug | Rohan Das · Vision AI | — |
| Hire 2 ML engineers | Urgent | No owner · Vision AI | No owner |

**3 blocked tasks are with their team leads**

None of the three delegated tasks or Rohan’s at-risk report appeared as individual CEO rows.

### C4 · blocked tasks

Search field “blocked tasks” → “Tasks” → “Blocked ×” → “Blocked 3”.

| Key and title | Details | Status |
|---|---|---|
| ERR-112 Silk Board camera sends no images after 9 pm | Error · Ananya Bose, assigned by Farhan Qureshi · Signal Pilot (Phase 2) · Due 24 Dec | Blocked |
| CEO-130 Get more GPU hours from the cloud provider | Imran Shaikh, assigned by Kavya Iyer · Face clean-up v2 · Due 25 Dec | Blocked |
| CEO-118 Sign the data agreement with the second city | Meera Pillai, assigned by Arjun Rao · Signal Pilot (Phase 2) · Due 26 Dec | Blocked |

“Ask GodsEye about “blocked tasks”” followed the rows. “Approve” and “Send back” were also visible near the first result on desktop. I did not use them. CEO-130 opened “Get more GPU hours from the cloud provider” with “Discussion”. “Close task (Esc)” returned to the same “Blocked 3” search. Escape restored “Hi Meera,”.

### C5a · done yesterday

“Tasks” → “Done ×” → “Finished yesterday ×” → “Finished 4”.

| Key and title | Details | Status |
|---|---|---|
| CEO-125 Test the pilot on 5 new signals | Divya Menon, assigned by Priya Nair · Signal Pilot (Phase 2) | Finished |
| CEO-123 Add rain images to the plate finder's test set | Imran Shaikh, assigned by Kavya Iyer · Signal Pilot (Phase 2) | Finished |
| ERR-124 Dashboard search fails for plates typed with spaces | Error · Vikram Singh, assigned by Divya Menon · Signal Pilot (Phase 2) | Finished |
| CEO-126 Send the November pilot report to the control room | Farhan Qureshi, assigned by Priya Nair · Signal Pilot (Phase 2) | Finished |

Ask GodsEye about “done yesterday”

### C5b · reports yesterday

“Reports” → “Yesterday” filter → “Yesterday”.

| Report | Status, person and team | Blocker |
|---|---|---|
| Fixed the dashboard search for plates typed with spaces. The route map is half done. | Vikram Singh · Platform | — |
| Car re-ID is now 2× faster on the edge box. Sent it for Arjun's review. | Priya Nair · Platform | — |
| Added rain images to the plate finder's test set. Asked the cloud provider for 8 GPUs. | Blocked · Imran Shaikh · Vision AI | Blocker: Our GPU limit is still 2 cards. |
| Finished the GFPGAN vs CodeFormer test on 500 night faces and sent it for review. | Sneha Kulkarni · Vision AI | — |
| Kannada letters added to the plate reader. Labelled 1,200 of 3,000 rainy night plates. | At risk · Rohan Das · Vision AI | Blocker: Need about 800 more Hindi plate examples. |
| Reviewed Rohan's model card and asked for the night and rain numbers. Planned the GPUs for face clean-up v2. | Kavya Iyer · Vision AI | — |
| Tested the pilot on 5 new signals. Found the close-cars plate mix-up (ERR-120). | Divya Menon · Platform | — |
| Call with the second city's legal team. | At risk · Meera Pillai · Field & Partnerships | Blocker: Waiting for their draft. |
| Sent the November pilot report to the control room. Chased the electrician for Silk Board. | Farhan Qureshi · Field & Partnerships | — |
| Tested the new model on 3 edge boxes. Silk Board camera is still off after 9 pm. | Blocked · Ananya Bose · Platform | Blocker: Silk Board needs a city electrician. |

Ask GodsEye about “reports yesterday”

### C5c · Vikram plans

**Tasks** · No person filter appeared. The third excerpt ended at “ca” in Chrome’s page text.

| Title | Excerpt | Details |
|---|---|---|
| Approve the GPU budget for January–March 2027 | 4 rented A100 GPUs for 3 months: ₹9.6 lakh. Needed to train face clean-up v2. | CEO-117, Pending, Arjun Rao |
| Hire 2 ML engineers | For face clean-up v2 and the second city. Needs someone to own it. | CEO-122, Pending, Vision AI |
| Plan a students' hackathon to collect face photos | We don't have enough face photos to train the face model. Plan: a 2-day hackathon. Students connect their Google Photos to our server and build small image models on them. Prizes: ₹5,00,000 for the winner, laptops and ca | CEO-103, Finished, TrafficEye v1, Kavya Iyer |
| Plan the 2027 roadmap for Vision AI | What we build next year, in order, with rough dates and the people we need. | CEO-129, In progress, Vision AI, Kavya Iyer |

**Reports**

| Title | Excerpt | Details |
|---|---|---|
| Rohan Das’s report | Cleaned 2,100 Kannada plate examples. Train with the Kannada letters. | 21 Dec, On track, Vision AI |
| Priya Nair’s report | Car re-ID is now 2× faster on the edge box. Sent it for Arjun's review. Plan the update for the 5 new signals. | 22 Dec, On track, Platform |
| Kavya Iyer’s report | Reviewed Rohan's model card and asked for the night and rain numbers. Planned the GPUs for face clean-up v2. Review Sneha's night unblur results. Start the 2027 roadmap. | 22 Dec, On track, Vision AI |
| Imran Shaikh’s report | Added rain images to the plate finder's test set. Asked the cloud provider for 8 GPUs. Follow up on the GPUs. Get Rohan the Hindi plate images. Our GPU limit is still 2 cards. | 22 Dec, Blocked, Vision AI |
| Meera Pillai’s report | Sent the agreement draft to the second city. Wait for their comments. | 21 Dec, On track, Field & Partnerships |

Ask GodsEye about “Vikram plans”

### C6 · CEO briefing

> Yesterday, the teams finished four tasks, including testing the pilot on five new signals, and ten people filed reports. Nine items need your attention, starting with your task to approve the GPU budget for January–March 2027 and Priya Nair's car re-ID speedup waiting for review; seven others also wait.

**Briefing written before the change**. The 23 December exception applies. The briefing was present. The updated count can first be assessed on 24 December.

### L2 · Team lead · Today

| Row | Below | Right |
|---|---|---|
| Look at Sneha's night unblur results | Today | — |
| Write the first page of the 2027 roadmap | Today · CEO-129 Plan the 2027 roadmap for Vision AI | — |
| Review Sneha's night unblur results. Start the 2027 roadmap. | You · Vision AI | Planned |

### L3 · Team lead · Needs you

| Row | Status | Person, team and quote | Right |
|---|---|---|---|
| Plan the 2027 roadmap for Vision AI | Overdue | You · Vision AI | New date · Done |
| Night unblur: test GFPGAN and CodeFormer on 500 night faces | Waiting for your review | Sneha Kulkarni · Vision AI | Approve · Send back |
| Get more GPU hours from the cloud provider | Blocked | Imran Shaikh · Vision AI · “Our GPU limit is still 2 cards.” | — |
| Need about 800 more Hindi plate examples. | At risk | Rohan Das · Vision AI | Report, Yesterday |
| Two cars close together get each other's plate numbers | Critical bug | Rohan Das · Vision AI | — |

**and 1 more waiting**

No line about tasks with team leads appeared.

### M2 · Member · Today

| Row | Below | Right |
|---|---|---|
| Ask Imran for the Hindi plate images | Today | — |
| Add night and rain numbers to the model card | Today · CEO-115 Write the model card for the plate reader | — |
| Label 3,000 rainy night plates | You · Vision AI | Due today |
| Fix the model card. Look at the close-cars plate mix-up. | You · Vision AI | Planned |

The due task was “Label 3,000 rainy night plates”. CEO-115 was a link under the second to-do and a review item below. M2 allows the actual task due today.

### M3 · Member · Needs you

| Row | Status | Person, team and quote | Right |
|---|---|---|---|
| Read Hindi and Kannada number plates | Overdue | You · Vision AI | New date · Done |
| Two cars close together get each other's plate numbers | Critical bug | You · Vision AI | Yours |
| Write the model card for the plate reader | Changes asked | You · Vision AI · “Add the night and rain numbers separately, and list which signals the test images came from.” | Yours |
| Need about 800 more Hindi plate examples. | At risk | You · Vision AI | Report, Yesterday |

### P1 · Phone and exit screens

“Today” and “Needs you” were the only work lists. “3 blocked tasks are with their team leads” fit on one line. Tapping it opened “Tasks”, “Blocked ×”, “Blocked 3”. The visible titles were shortened. Chrome identified the same ERR-112, CEO-130 and CEO-118 rows as C4. The bottom bar displayed “blocked tasks” and “Search”. The only × was beside the Blocked filter. Escape returned to Home. **Unverified: keyboard**. Chrome did not show a phone keyboard.

The exit headings were “Meera, how clear is the picture now?”, “Kiran, how clear is the picture now?” and “Asha, how clear is the picture now?”. Meera’s heading appeared again on mobile. “Send and leave” was disabled. “Leave without rating” returned to “Try the demo” each time.

## 4. Is anything important missing?

CEO (C2–C4) — No required action was visibly missing. All three delegated blockers were reachable.  
Team lead (L3) — “and 1 more waiting” hid the sixth item. I could not assess its urgency from Home.  
Member (M2–M3) — No visible omission. The model-card feedback and due task both appeared.

## 5. User actions

| Step | Message | Time asked (UTC) | Time answered (UTC) |
|---|---|---|---|
| S0 | Action needed: S0. For Retest 49, I’ll use the existing demo URL and password in one private Chrome window.<br><br>I’ll test Drishti Labs as CEO, Team Lead and Member, plus a fourth CEO visit for the mobile check. I’ll read Home, test searches, and open and close tasks and reports.<br><br>I’ll always choose **Leave without rating**. I won’t change data, approve tasks, tick to-dos, use GodsEye, delete anything or sign in to Google.<br><br>Do you approve all four visits? | Exact time unavailable, before 11:01:47.477 | “yes” before 11:01:47.477 |

## 6. New problems

| Step | What happened | Expected | Screen description |
|---|---|---|---|
| C5c | “Vikram plans” returned four tasks and five reports. None named Vikram Singh. | Return Vikram’s records, such as his route-map plan. | The query remained in the bar. Tasks appeared above Reports. No Vikram filter appeared. C5b had just returned his report. |
| P1 | The search bar had no ×, even after tapping the field. | Tap × to return Home. | Bottom bar had “blocked tasks” and “Search”. The × next to “Blocked” was labelled “Remove Blocked”. I left that filter alone and used Escape. |
| P1, also visible in C4 | “Approve” and “Send back” appeared in the blocked search. On mobile they covered text. | Read all three rows without review controls covering them. | At 390 × 860 the words crossed the CEO-130 title, then its assignment details after scrolling. They stayed at the same screen height. Desktop showed the words near ERR-112. I did not test whether these controls responded to taps. |

## 7. Full step record

All times are UTC on 23 December 2026. Start and visible are the action and first recorded result. For Home readings they bound the scroll or screen read. Adjacent sections captured together share a reading. C5 times start at the end of text entry. I checked results for at least three seconds before Escape. Browser response time can delay the first reading. The times do not measure server latency alone.

| ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---|---|---|
| S0 | Chat | User | Approve visits | Consent | yes | Pass | — | — | — | Time unavailable |
| C0 | W1 | Meera | Enter from welcome | Visitor identity | Correct story, name and CEO label | Pass | 11:03:57.431 | 11:03:57.960 | 0.529 | Fast |
| C1 | W1 | Meera | Scroll to end | Two lists | Today then Needs you | Pass | 11:04:03.048 | 11:04:04.179 | 1.131 | reading |
| C2 | W1 | Meera | Read Today | Own work | Three to-dos and CEO-117 | Pass | 11:04:04.179 | 11:04:04.310 | 0.131 | reading |
| C3 | W1 | Meera | Read Needs you | Three rows and link | All present | Pass | 11:04:10.617 | 11:04:11.204 | 0.587 | reading |
| C4 | W1 | Meera | Open blocked link | Three blocked results and return | Three results, panel closed to search, Escape restored Home | Pass | 11:04:11.395 | 11:04:12.986 | 1.591 | Acceptable |
| C5a | W1 | Meera | done yesterday | Finished tasks | Four tasks | Pass | 11:04:42.537 | 11:04:42.929 | 0.392 | Fast |
| C5b | W1 | Meera | reports yesterday | Multiple reports | Ten reports | Pass | 11:04:51.663 | 11:04:52.360 | 0.697 | Fast |
| C5c | W1 | Meera | Vikram plans | Vikram Singh rows | None of nine results named him | Fail | 11:05:02.418 | 11:05:07.000 | 4.582 | Slow |
| C6 | W1 | Meera | Read briefing | Record 23 December text | Briefing written before the change | Pass | 11:05:27.787 | 11:05:28.207 | 0.420 | reading |
| C7 | W1 | Meera | Leave without rating | Demo page | Try the demo | Pass | 11:05:29.394 | 11:05:30.660 | 1.266 | Acceptable |
| L0 | W1 | Kiran | Enter from welcome | Lead identity | Correct story, name and lead label | Pass | 11:06:07.849 | 11:06:08.810 | 0.961 | Fast |
| L1 | W1 | Kiran | Scroll to end | Two lists | Today then Needs you | Pass | 11:06:13.910 | 11:06:15.026 | 1.116 | reading |
| L2 | W1 | Kiran | Read Today | One own plan | Two to-dos and one plan | Pass | 11:06:15.026 | 11:06:15.142 | 0.116 | reading |
| L3 | W1 | Kiran | Read Needs you | Team issues | Five rows and one more waiting | Pass | 11:06:15.142 | 11:06:15.548 | 0.406 | reading |
| L4 | W1 | Kiran | Leave without rating | Demo page | Try the demo | Pass | 11:06:22.548 | 11:06:24.092 | 1.544 | Acceptable |
| M0 | W1 | Asha | Enter from welcome | Member identity | Correct story, name and engineer label | Pass | 11:06:43.816 | 11:06:44.764 | 0.948 | Fast |
| M1 | W1 | Asha | Scroll to end | Two lists | Today then Needs you | Pass | 11:06:49.798 | 11:06:50.848 | 1.050 | reading |
| M2 | W1 | Asha | Read Today | Own due task and plan | Rainy night plates due, one plan | Pass | 11:06:50.848 | 11:06:50.925 | 0.077 | reading |
| M3 | W1 | Asha | Read Needs you | Own issues | Four rows marked You | Pass | 11:06:50.925 | 11:06:51.190 | 0.265 | reading |
| M4 | W1 | Asha | Leave without rating | Demo page | Try the demo | Pass | 11:06:59.011 | 11:07:00.300 | 1.289 | Acceptable |
| P1 | W1 | Meera | Tap link at phone width | Three tasks and × returns Home | Three tasks, overlapping text, no bar ×. Escape worked. | Fail | 11:07:43.743 | 11:07:45.063 | 1.320 | Acceptable |

### Additional action times

| Action | Start UTC | Visible UTC | Seconds | Inference |
|---|---|---|---:|---|
| C0 · Open the demo to first-name prompt | 11:03:35.008 | 11:03:41.716 | 6.708 | Too slow |
| C4 · Open CEO-130 | 11:04:22.246 | 11:04:23.365 | 1.119 | Acceptable |
| C4 · Close panel | 11:04:28.129 | 11:04:28.908 | 0.779 | Fast |
| C4 · Escape | 11:04:28.908 | 11:04:29.407 | 0.499 | Fast |
| L0 · Open the demo to first-name prompt | 11:05:46.606 | 11:05:52.761 | 6.155 | Too slow |
| M0 · Open the demo to first-name prompt | 11:06:30.606 | 11:06:36.610 | 6.004 | Too slow |
| P1 · Open the demo to first-name prompt | 11:07:17.155 | 11:07:22.989 | 5.834 | Too slow |
| P1 · Escape to Home | 11:08:05.404 | 11:08:06.156 | 0.752 | Fast |
| P1 · Leave without rating | 11:08:13.607 | 11:08:15.395 | 1.788 | Acceptable |

The first-name prompt times include the intentional welcome animation. The speed classes do not affect the functional verdicts. The 22 step counts exclude the separate keyboard observation and the next night’s briefing count.

## 8. What changed

- **Drishti Labs** — No company data changed. No rating sent in any of the four visits.
- **TEST Company** — Nothing changed. No real workspace was used.
- **Browser** — Device mode was turned off. The private window was back on “Try the demo” at 1440 × 860 at 11:08:17.396 UTC.

