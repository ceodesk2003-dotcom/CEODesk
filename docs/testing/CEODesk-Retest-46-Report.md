# CEODesk · Retest 46 · Search page

## 1. Summary

Wednesday, 23 December 2026 · Drishti Labs · Chrome Incognito.  
Typing replaced Tasks. Escape restored the scroll position. × restored Tasks after a blank click kept the search open.  
The Error form opened empty. Enter opened nothing. No empty Tasks or Reports list appeared in A8.  
**23 Pass / 1 Fail / 1 Unverified**, including S0. M1b differed only in capitalization. P1 passed the layout checks. The phone keyboard was unavailable.

## 2. Results by item

| Item | Result | Steps | Evidence |
|---|---|---|---|
| F1 · Search page | Works | A1–A2, P1 | No floating list. The original page heading disappeared. New task and the bottom bar remained on desktop. |
| F2 · End search | Works | A3, A6, A10 | Same first task on Escape. Blank click kept the query. × and Docs ended it. |
| F3 · Actions | Works | A4, M1 | Error action had a bug mark and opened an empty form. No Invite or New team action for Rohan. |
| F4 · Filters | Works | A2, A5, A8 | Removing Open exposed the finished fold. No empty list beside results. |
| F5 · Task panel | Works | A7, A9 | Closing ERR-112 restored the same search. CEO-114 opened on click. |
| F6 · Search and Enter | Works | A8, A9 | All four pages retained the observed matches. No automatic navigation. No deliberately slow response was induced. |
| F7 · Chat | Works | A11 | ⌘K opened search. Escape restored Company without a resting search bar. |
| F8 · Keyboard | Works | A12 | Down outlined the Blocked filter. |
| F9 · Member | Partly works | M1, M2 | Access checks passed. The M1b empty-state text differed by one capital letter. |

## 3. Screen text

W1 measured **1440 × 847** on this Mac, 13 px shorter than requested. DevTools was docked during A8. P1 used a verified **390 × 860** responsive viewport. The desktop window returned to 1440 × 847. Screen text below follows reading order. Indentation separates rows and grey lines. Repeated accessibility labels are shown once. The demo banner said “Demo company. Changes reset every night.” No new error or warning notice was observed.

### D1, A1 and A3 · Return position

“Hi Arjun,” · “Arjun Rao, Drishti Labs” · “Search”. Mine had only CEO-117 “Approve the GPU budget for January–March 2027”. It could not scroll, so I used Everyone for the scroll check. Before and after Escape, the first visible row under “Blocked 3” was **ERR-112 “Silk Board camera sends no images after 9 pm”** at the same height.

### A2 · blocked tasks in Vision AI

```
Tasks
Blocked ×    Vision AI ×
Blocked 1
CEO-130    Get more GPU hours from the cloud provider
Imran Shaikh, assigned by Kavya Iyer    Face clean-up v2    Due 25 Dec    Blocked
Ask GodsEye about “blocked tasks in Vision AI”
```

“New task” stayed at the top right. The bar displayed “Search” as its action.

### A4 · report an error

“Report an error” appeared first with a bug icon, followed by “Ask GodsEye about “report an error””. The form showed “Task” and “Error”. “Error” was selected. The empty title showed “What broke?” in grey. “Cancel” closed the form. No text was entered.

### A5 and A6 · Kavya Iyer

```
Tasks
Open ×    Kavya Iyer ×
In Progress 1
CEO-129    Plan the 2027 roadmap for Vision AI
Kavya Iyer, assigned by Arjun Rao    Overdue    In Progress
Reports
Last 7 days    Kavya Iyer ×
Yesterday
Reviewed Rohan's model card and asked for the night and rain numbers. Planned the GPUs for face clean-up v2.
Kavya Iyer    Vision AI
People
Kavya Iyer
Head of Vision AI, Vision AI
Messages
Kavya Iyer
Same format, plus the night and rain numbers separately.
Vision AI, 22 Dec
Kavya Iyer
Face clean-up v2 needs more GPUs. Imran is asking the cloud provider.
Vision AI, 21 Dec
Comments
Comment on Write the model card for the plate reader
Changes asked: Add the night and rain numbers separately, and list which signals the test images came from.
Kavya Iyer, 22 Dec
Comment on Plan a students' hackathon to collect face photos
Done: ₹5,00,000 for the winner, laptops and cameras for the runner-up, one year of Claude for everyone who takes part.
Kavya Iyer, 15 Sept
Ask GodsEye about “Kavya Iyer”
```

After removing “Open ×”, “Kavya Iyer ×”, “In Progress 1” and the same CEO-129 row remained. “Show 1 finished” appeared below. A blank click left “Kavya Iyer” and × in one line. × returned to Tasks.

### A7 · silk board

```
Tasks
Silk Board camera sends no images after 9 pm
Silk Board camera sends no images after 9 pm The camera stops sending images every night after 9 pm, so cars passing
ERR-112, Blocked, Signal Pilot (Phase 2), Ananya Bose
Messages
Ananya Bose
Silk Board is still dark after 9 pm. Waiting on the electrician
Platform, 22 Dec
Reports
Ananya Bose’s report
Tested the new model on 3 edge boxes. Silk Board camera is still off after 9 pm. Update 10 more edge boxes
22 Dec, Blocked, Platform
Farhan Qureshi’s report
pilot report to the control room. Chased the electrician for Silk Board. Visit the Hebbal signal with Divya
22 Dec, On track, Field & Partnerships
Ananya Bose’s report
Checked the Silk Board camera at night: power drops after 9 pm. Ask Farhan to get an electrician. Power box problem
21 Dec, At risk, Platform
Ask GodsEye about “silk board”
```

The side panel showed “ERR-112 Error”. “Close” returned to “silk board”. Escape restored Tasks.

### A8 · Typed and after Search

Each transcript below applies to **both** readings. The same rows appeared in the same order after Search. No Ask GodsEye action was used. The Network filter was `home/intent`. Each recorded request was checked for the presence of a query. Times are UTC. The last column is the observation time, not request latency.

| ID | While typing | Search click | After Search | Checked |
|---|---|---|---|---|
| A8a | 0 | 06:43:36.311 | 1 with query | 06:43:41.434 |
| A8b | 0 | 06:44:06.001 | 1 with query | 06:44:11.146 |
| A8c | 0 | 06:44:29.268 | 0 | 06:44:34.414 |
| A8d | 0 | 06:44:49.228 | 1 with query | 06:44:54.377 |

**A8a · night camera problem · typed and after Search**

```
Tasks
  Silk Board camera sends no images after 9 pm
  The camera stops sending images every night after 9 pm, so cars passing Silk Board at night are missed.
  ERR-112, Blocked, Signal Pilot (Phase 2), Ananya Bose
Reports
  Ananya Bose’s report
  Silk Board camera at night: power drops after 9 pm. Ask Farhan to get an electrician. Power box problem
  21 Dec, At risk, Platform
Ask GodsEye about “night camera problem”
```

**A8b · why is the signal pilot late · typed and after Search**

```
Ask GodsEye: why is the signal pilot late
Reports
Divya Menon’s report
Tested the pilot on 5 new signals. Found the close-cars plate mix-up (ERR-120). Test ERR-120 again once Rohan has a fix.
22 Dec, On track, Platform
Farhan Qureshi’s report
Sent the November pilot report to the control room. Chased the electrician for Silk Board. Visit the Hebbal signal with Divya.
22 Dec, On track, Field & Partnerships
```

**A8c · who leads Platform · typed and after Search**

```
People
Platform ×    Leads ×
Priya Nair
Platform Lead    Platform (lead)    1 open
Ask GodsEye: who leads Platform
```

**A8d · what is waiting on the electrician · typed and after Search**

```
Ask GodsEye: what is waiting on the electrician
Messages
Ananya Bose
Silk Board is still dark after 9 pm. Waiting on the electrician
Platform, 22 Dec
```

The action repeated the question. The only record explicitly named the electrician.

### A9 · CEO-114 after Enter

```
Tasks
Night unblur: test GFPGAN and CodeFormer on 500 night faces
CEO-114, In review, Face clean-up v2, Sneha Kulkarni
Ask GodsEye about “CEO-114”
```

Only the row click opened “CEO-114 Task”.

### A10 and A11 · hackathon

The same search appeared from Tasks and from Company via ⌘K.

```
Tasks
Train face clean-up v2 on the hackathon photos
Train face clean-up v2 on the hackathon photos Fine-tune the face clean-up model on 1.9 lakh hackathon faces, with
CEO-127, In progress, Face clean-up v2, Sneha Kulkarni
Plan a students' hackathon to collect face photos
Plan a students' hackathon to collect face photos We don't have enough face photos to train the face model. Plan
CEO-103, Finished, TrafficEye v1, Kavya Iyer
Clean and label the hackathon face photos
Clean and label the hackathon face photos Remove copies, blurry and tiny faces, and group the photos by person. 2.6 lakh photos
CEO-105, Finished, TrafficEye v1, Imran Shaikh
Run the Drishti Hackathon (18–19 Oct)
Run the Drishti Hackathon (18–19 Oct) Book the hall, set up the GPU machines, judges, food and prizes. Result
CEO-104, Finished, TrafficEye v1, Farhan Qureshi
Fine-tune ArcFace on our face photos
ResNet-100 backbone and fine-tune it on the cleaned hackathon faces, so the same person is matched across cameras. Match accuracy
CEO-106, Finished, TrafficEye v1, Sneha Kulkarni
Messages
Arjun Rao
Hackathon numbers: 1,140 students, 38 colleges, about 2.6 lakh face photos. Thank you @Kavya Iyer and @Farhan Qureshi for pulling this
Company, 20 Oct
Reports
Imran Shaikh’s report
Moved the hackathon face photos to the new storage. Add rain images to the test set
20 Dec, On track, Vision AI
Ask GodsEye about “hackathon”
```

“Docs” cleared the bar. On “Company”, the blank click retained search. Escape restored the empty “Message everyone (company). @ to mention, # for a task” composer with no resting search bar.

### A12 · blocked

A thin rounded outline surrounded “Blocked” at the top of Tasks. Chrome identified it as “Change Blocked”. The × was outside the outline. One Escape ended search.

### P1 · 390 × 860

Before and after Search, the task and report matched A8a word for word. The last action was shortened visually to “Ask GodsEye about “night camera pr…” with the full accessible label shown below.

```
Tasks
  Silk Board camera sends no images after 9 pm
  The camera stops sending images every night after 9 pm, so cars passing Silk Board at night are missed.
  ERR-112, Blocked, Signal Pilot (Phase 2), Ananya Bose
Reports
  Ananya Bose’s report
  Silk Board camera at night: power drops after 9 pm. Ask Farhan to get an electrician. Power box problem
  21 Dec, At risk, Platform
Ask GodsEye about “night camera problem”
```

The task title, excerpts and grey lines wrapped within the width. The search page filled the space above the bar. × restored “Hi Arjun,”. **Unverified: keyboard**. Chrome did not show a software keyboard.

### M1 · Home as Rohan Das

“Hi Rohan,” appeared after “Member”. Each Escape returned to Home.

```
M1a    invite
Nothing matches “invite”.

M1b    Priya
Nothing matches “Priya”.

M1c    new team
Reports
Meera Pillai’s report
Call with the second city's legal team. Send them our answers on data storage. Waiting for their draft.
22 Dec, At risk, Field & Partnerships

M1d    blocked tasks
Tasks
Blocked ×
Blocked 2
ERR-112    Silk Board camera sends no images after 9 pm
Error    Ananya Bose, assigned by Farhan Qureshi    Signal Pilot (Phase 2)    Due 24 Dec    Blocked
CEO-118    Sign the data agreement with the second city
Meera Pillai, assigned by Arjun Rao    Signal Pilot (Phase 2)    Due 26 Dec    Blocked

M1e    report an error
Report an error
```

### M2 · people

```
Vision AI people
Signal Pilot (Phase 2) people
TrafficEye v1 people
People
Arjun Rao
CEO & Co-founder    Vision AI, Platform, Field & Partnerships    Admin    0 open
Kavya Iyer
Head of Vision AI    Vision AI (lead)    0 open
Rohan Das
ML Engineer    Vision AI    4 open
Sneha Kulkarni
ML Engineer, Face Models    Vision AI    0 open
Imran Shaikh
Data Engineer    Vision AI    0 open
Tasks
Clean and label the hackathon face photos
photos became 1.9 lakh usable faces of about 9,400 people
CEO-105, Finished, TrafficEye v1, Imran Shaikh
Messages
Imran Shaikh
face set is ready: 1.9 lakh faces, about 9,400 people
Vision AI, 21 Nov
```

All five People rows showed Vision AI. No person appeared outside both allowed groups.

## 4. User actions

| Step | Message | Asked UTC | Answered UTC |
|---|---|---|---|
| S0 | Action needed: S0. For the forty-sixth retest of the new search page in Drishti Labs, I’ll use the previously supplied demo URL and password. As CEO and Member, I’ll type searches, press Search, remove filters, and open tasks, pages and forms without saving. I won’t type into forms, click Ask GodsEye, change or delete data, or sign in to Google. Do you approve? | Not available | “yes” before testing. Exact time unavailable. |

## 5. New problems

**M1b · Capitalization only.** The empty page displayed “Nothing matches “Priya”.” beneath the search area. The script specified “Nothing matches “priya”.” The app kept the typed uppercase P. No person appeared. This is an exact-text mismatch. It does not indicate an access problem.

**Coverage limits.** The desktop was 13 px shorter than specified. A8 used a docked Network panel. P1 could not verify keyboard overlap. These are test limitations. The desktop controller also blocked bringing ChatGPT to the front after leaving the demo.

## 6. Full step record

All times are UTC. W1 is the same private window throughout. Times measure the named action to an observed screen, including automation overhead. They are upper bounds on render time. For typing, the start is the text-entry command. Readings included checks at about 2 and 5 seconds. The table uses the first matching observation where available. For steps with several actions, the timing covers the named check, not the full sequence.

| ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
|---|---|---|---|---|---|---|---|---|---|---|
| S0 | W1 | User | Request approval | Yes before D1 | yes | Pass | — | — | — | Untimed |
| D1 | W1 | Arjun | Open CEO demo | Arjun, Drishti Labs, Search | Hi Arjun, and Search appeared. Account confirmed after loading. | Pass | 06:40:54.369 | 06:40:59.273 | 4.904 | Slow |
| A1 | W1 | Arjun | Scroll Everyone | Tasks and bottom bar | ERR-112 first. Mine had only CEO-117. | Pass | 06:41:23.966 | 06:41:25.532 | 1.566 | Acceptable |
| A2 | W1 | Arjun | Type blocked tasks in Vision AI | Page replaces list, CEO-130 | Both filters and CEO-130. New task remained. | Pass | 06:41:37.466 | 06:41:40.554 | 3.088 | Slow |
| A3 | W1 | Arjun | Escape | Same scroll, empty bar | ERR-112 at same position. Search empty. | Pass | 06:41:48.552 | 06:41:49.284 | 0.732 | Fast |
| A4 | W1 | Arjun | Click Report an error | Empty Error form | Error selected, What broke? placeholder. Canceled. | Pass | 06:42:01.399 | 06:42:02.416 | 1.017 | Acceptable |
| A5 | W1 | Arjun | Type Kavya Iyer | Five groups, removable Open | All five. Removing Open revealed Show 1 finished. | Pass | 06:42:11.518 | 06:42:13.613 | 2.095 | Slow |
| A6 | W1 | Arjun | Click × after blank click | Blank click retains, × exits | Single line with words and ×, then Tasks. | Pass | 06:42:27.783 | 06:42:28.851 | 1.068 | Acceptable |
| A7 | W1 | Arjun | Click Silk Board result | Panel above results | ERR-112 opened. Close retained silk board. Escape restored Tasks. | Pass | 06:42:40.634 | 06:42:41.406 | 0.772 | Fast |
| A8a | W1 | Arjun | Search night camera problem | Task and report only, no empty lists | Both records retained. No empty block. | Pass | 06:43:36.311 | 06:43:41.434 | 5.123 | Too slow¹ |
| A8b | W1 | Arjun | Search why is the signal pilot late | Two reports, no why chip | Divya and Farhan remained, no chip. | Pass | 06:44:06.001 | 06:44:11.146 | 5.145 | Too slow¹ |
| A8c | W1 | Arjun | Search who leads Platform | Priya before Search | Priya and both controls before and after. | Pass | 06:44:29.268 | 06:44:34.414 | 5.146 | Too slow¹ |
| A8d | W1 | Arjun | Search electrician question | Check relevance | One matching message, no unrelated task. | Pass | 06:44:49.228 | 06:44:54.377 | 5.149 | Too slow¹ |
| A9 | W1 | Arjun | Enter on CEO-114 | Nothing opens automatically | Row stayed. Click opened CEO-114. Closed and escaped. | Pass | 06:45:10.635 | 06:45:11.285 | 0.650 | Fast |
| A10 | W1 | Arjun | Click Docs during hackathon | Search ends | Docs heading, empty bar. | Pass | 06:45:26.377 | 06:45:31.733 | 5.356 | Too slow |
| A11 | W1 | Arjun | Escape from Company search | Empty chat composer, no search | Company returned. Empty composer confirmed on follow-up. | Pass | 06:45:50.026 | 06:45:50.483 | 0.457 | Fast |
| A12 | W1 | Arjun | Down on blocked | Focus first control | Outlined Blocked. One Escape returned to Tasks. | Pass | 06:45:58.208 | 06:45:59.126 | 0.918 | Fast |
| P1 | W1 | Arjun | Tap × after mobile Search | Rows fit, Home returns | Rows fit. Home restored. Unverified: keyboard. | Unverified | 06:47:11.840 | 06:47:12.664 | 0.824 | Fast |
| M1a | W1 | Rohan | Type invite | No invite action | Nothing matches “invite”. | Pass | 06:47:29.657 | 06:47:30.624 | 0.967 | Fast |
| M1b | W1 | Rohan | Type Priya | Nothing matches “priya”. No person. | Nothing matches “Priya”. No person. | Fail | 06:47:36.690 | 06:47:37.632 | 0.942 | Fast |
| M1c | W1 | Rohan | Type new team | No New team action | Only Meera’s report. | Pass | 06:47:49.233 | 06:47:51.691 | 2.458 | Slow |
| M1d | W1 | Rohan | Type blocked tasks | Two blocked tasks | ERR-112 and CEO-118. | Pass | 06:47:56.029 | 06:47:57.314 | 1.285 | Acceptable |
| M1e | W1 | Rohan | Type report an error | Action visible | Report an error. Left unopened. | Pass | 06:48:03.142 | 06:48:04.422 | 1.280 | Acceptable |
| M2 | W1 | Rohan | Type people | Only team or project members | All five listed Vision AI. | Pass | 06:48:15.405 | 06:48:16.391 | 0.986 | Fast |
| M3 | W1 | Rohan | Leave demo | Try the demo | Landing page returned. | Pass | 06:48:27.589 | 06:48:28.895 | 1.306 | Acceptable |

¹ A8 includes the required five-second wait. The “Too slow” class describes the observation interval only. The same content was already visible at the first post-click check in all four cases. A10 also includes the time Chrome took to return the screen state.

## 7. What changed

**Drishti Labs** — No company data changed. Only temporary views, filters and the demo role changed. No data was saved, no question was sent and no message was posted. “Leave demo” returned to “Try the demo”.  
**TEST Company** — Nothing changed. No real workspace or database was used.

