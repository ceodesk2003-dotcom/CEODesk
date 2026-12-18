# CEODesk · Fourteenth retest

18 December 2026 · TEST Company · http://localhost:3000 · Chrome on macOS

## 1. Summary

- CEO-101 and its sources stayed above the input at both window sizes.
- Both new “not found” answers omitted source cards.
- Three saved pilot answers and the new answer showed plain dates, including after reload.
- **Open problem** — “Last week” cited six records from this week.
- **17 Pass / 1 Fail / 0 Unverified** including S0. Product checks alone had 16 passes and one failure.

## 2. Results by fix

| Fix | Result | Steps | Evidence |
|---|---|---|---|
| H1 · Scroll | Works | H1.1–H1.7 | Both sizes passed. Expanding sources worked. Scrolling up stopped automatic movement. |
| H2 · Sources | Partly works | H2.1–H2.5 | No unrelated cards for missing records. Correct report and document sources. Wrong week for H2.3. |
| H3 · Dates | Works | H3.1–H3.3 | All three retest 13 answers now read “The TEST Engineering pilot starts on Friday, December 18, 2026 at 4 PM in Pune.” |
| Search | Works | R1–R2 | New tab titled “yolo_training_script.md - Google Drive”. Author search returned “TEST The pilot starts Friday at 4 PM in Pune.” |

The three saved answers appeared at 3:08, 3:09 and 3:09 PM IST. Four older answers still read “The pilot starts on Friday, December 19, 2026, at 4:00 PM in Pune.” They appeared twice at 12:54 PM, once at 2:53 PM and once at 2:54 PM. These older errors were excluded as instructed.

## 3. Scroll table

| Step | Full question at send | End, From and shown cards above input automatically | Hidden content | Tester or tool scroll |
|---|---|---|---|---|
| H1.1 | Yes | Yes | None. “and 3 more” visible | No |
| H1.2 | No new question | Yes after click | Question moved above viewport. All five cards fit | No wheel input |
| H1.3 | Yes | Yes | None. “and 4 more” visible | No |
| H1.4 | Yes, first old question | N/A | Latest exchange below by choice | Yes, up to first messages |
| H1.5 | Yes | Yes | None after fade-in | No during answer |
| H1.6 | Question submitted, initial frame unavailable | No, as intended | New answer below until manual return | Yes, one screen up while pending, then down |
| H1.7 | Yes | Yes | None. “and 3 more” visible | No |

The screen reader and screenshots caused no observed scroll during answers. Additional source lists were expanded after scoring visibility. In H1.6 the old CEO-101 and Lead report cards stayed in place when the input changed from answering to ready. The finished answer and all three page cards were present on return. The control session reset before review of the initial H1.6 frame. A fresh Virgo window continued the same saved conversation for H1.7. The window was restored to 1440 × 860.

## 4. GodsEye table

| Step | Question | First sentence | Sources and dates | Seconds |
| --- | --- | --- | --- | --- |
| H1.1 | Who is CEO-101 assigned to? | Task CEO-101 is assigned to TEST Developer under the TEST Engineering team. | Dec 15 CEO-101 task and Engineering messages. Dec 18 Developer EOD, CEO-101 note and ERR-102 comment. | 9.745 |
| H1.3 | What did TEST Developer finish this week? | TEST Developer finished task CEO-101 (TEST Build login screen) for the TEST Mobile App project, and reported fixing the login spacing in TEST Engineering. | Developer EOD Dec 15 and 18, CEO-101 Dec 15, Lead EOD Dec 15 and 16, Engineering messages Dec 15. | 8.918 |
| H1.5 | Repeat that | TEST Developer finished task CEO-101 (TEST Build login screen) for the TEST Mobile App project, and reported fixing the login spacing in TEST Engineering. | Developer EOD Dec 15 and 18, CEO-101 Dec 15, Lead EOD Dec 15 and 16, Engineering messages Dec 15. | 8.622 |
| H1.6 | What is in yolo_training_script.md? | yolo_training_script.md is a Python script used to train and test the medium-sized YOLO11 object detection model. | yolo_training_script.md pages 1, 2 and 3. No dates shown. | 10.573 |
| H1.7 | Who is CEO-101 assigned to? | Task CEO-101 is assigned to TEST Developer. | Dec 15 CEO-101 task and Engineering messages. Dec 18 Developer EOD, CEO-101 note and ERR-102 comment. | 9.716 |
| H2.1 | What did TEST Lead report yesterday? | I don't find a report from TEST Lead in the records for yesterday. | None | 9.924 |
| H2.2 | What did TEST Lead report on December 16? | On Wednesday, December 16, 2026, TEST Lead reported that they reviewed yesterday's blocker, but flagged the day's status as at risk due to a broken badge printer. | Lead EOD Dec 16, 9:25 AM only | 8.650 |
| H2.3 | What happened in TEST Engineering last week? | Last week in TEST Engineering, the team prepared for the upcoming pilot, completed screen checks, and flagged equipment and app issues. | Six records listed below | 7.934 |
| H2.4 | What is in yolo_training_script.md? | yolo_training_script.md contains a Python script for training a medium-sized AI vision model using the Ultralytics and PyTorch frameworks. | yolo_training_script.md pages 1, 2 and 3. No dates shown. | 8.757 |
| H2.5 | Who approved the TEST marketing budget? | I don't find a TEST marketing budget approval in the records. | None | 7.156 |
| H3.2 | When does the pilot start? | The pilot starts today, Friday, December 18, 2026, at 4:00 PM in Pune. | Engineering message group Dec 15, 1 PM and Lead checklist Dec 15, 1:04 PM | 8.007 |

### H2.3 · All six sources in display order

| Date and time shown | Author | Record |
|---|---|---|
| Dec 15, 1:05 PM | TEST Developer | Mobile and tablet layout report |
| Dec 15, 1:04 PM | TEST Lead | Pune pilot checklist report |
| Dec 16, 9:25 AM | TEST Lead | Blocker review and badge printer report |
| Dec 15, 1 PM | TEST CEO | CEO-101 review and QA message |
| Dec 15, 1 PM | TEST CEO | Request for 12 blue badges |
| Dec 15, 1 PM | TEST Lead | Friday pilot start message |

## 5. User actions

| Step | Message | Asked UTC | Answer observed UTC | Reply |
|---|---|---|---|---|
| S0 | Action needed: S0. For the fourteenth retest I only ask GodsEye questions as TEST Lead and search as TEST Developer in TEST Company. GodsEye saves its chat. I do not write or delete anything else, and I do not sign in to Google Drive. Do you approve? | Unavailable | 11:41:18.976 | ok |

The clock reading was taken after receipt of approval. The original request timestamp could not be recovered.

## 6. New problems

**H2.3 · Wrong calendar week.** On Friday, December 18, the answer described pilot preparation as “Last week”. The From section showed two Dec 15 reports. Expanding “and 4 more” added a Dec 16 report and three Dec 15 messages. With a Monday start, the previous week was Dec 7–13. A Sunday start would also exclude all six records. No script pages appeared. If the intended range is a rolling seven days, the answer should name that range explicitly.

**H2.1 and H2.5 · Unrelated text after a correct opening.** Both passed the source check. The missing report response continued with ERR-102. The missing budget response continued with ERR-102 and CEO-101. These appeared as body text without a From heading. The tasks did not explain the missing information. The old retest 13 missing-report answer still showed its original unrelated cards.

## 7. Full step record

C used TEST Lead in Virgo Work. D used TEST Developer in Setthi. Hard reloads were requested for the seven identified localhost tabs across four profiles. The separate ceodesk.space tab was left alone. No database queries or Drive sign-in occurred. Only the approved GodsEye questions were submitted.

| ID | Account | Action | Expected result | Actual result | Result | start UTC | visible UTC | seconds | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| S0 | User | Request approval | Wait for approval | ok before tests | Pass | Unavailable | 11:41:18.976 | — | User wait |
| H1.1 | C | Ask CEO-101 assignee | Follow question and sources | Two cards and expansion visible | Pass | 11:44:49.962 | 11:44:59.707 | 9.745 | Slow |
| H1.2 | C | Expand three more | Extra cards visible | All five and Show fewer visible | Pass | 11:45:09.606 | 11:45:10.830 | 1.224 | Fast |
| H1.3 | C | Ask weekly completions | Follow answer | Both reports and expansion visible | Pass | 11:45:24.663 | 11:45:33.581 | 8.918 | Slow |
| H1.4 | C | Wheel to top and wait | Hold for 10 s | Same 1:12 PM Sales question for 12.560 s | Pass | 11:45:37.083 | 11:45:51.170 | 14.087 | Slow · includes wait |
| H1.5 | C | Repeat from top | Return to bottom | Question and reports visible after fade | Pass | 11:45:59.515 | 11:46:08.137 | 8.622 | Slow |
| H1.6 | C | Scroll up during answer then return | Keep reading position | Held on earlier cards. Script and three pages available below | Pass | 11:46:36.910 | 11:46:52.611 | 15.701 | Too slow · includes manual return |
| H1.7 | C | Ask assignee at 1280 × 720 | Follow answer | Two cards and expansion visible | Pass | 12:03:53.864 | 12:04:03.580 | 9.716 | Slow |
| H2.1 | C | Ask yesterday’s update | No report or cards | No report and no From | Pass | 12:04:26.308 | 12:04:36.232 | 9.924 | Slow |
| H2.2 | C | Ask Dec 16 update | Only Lead report | Correct blocker and one matching report | Pass | 12:04:40.127 | 12:04:48.777 | 8.650 | Slow |
| H2.3 | C | Ask about last week | Previous week only | Six current-week records. No doc pages | Fail | 12:04:55.960 | 12:05:03.894 | 7.934 | Slow |
| H2.4 | C | Ask about script | Only script pages | Pages 1–3 | Pass | 12:05:20.526 | 12:05:29.283 | 8.757 | Slow |
| H2.5 | C | Ask budget approver | No approval or cards | No approval and no From | Pass | 12:05:33.224 | 12:05:40.380 | 7.156 | Slow |
| H3.1 | C | Inspect three saved answers | Plain dates | All three show Dec 18 without brackets | Pass | 12:05:45.684 | 12:05:53.241 | 7.557 | Slow |
| H3.2 | C | Ask pilot start | Plain date and pilot evidence | Dec 18 at 4 PM in Pune and two sources | Pass | 12:06:05.061 | 12:06:13.068 | 8.007 | Slow |
| H3.3 | C | Reload | Latest answer and plain dates | 5:36 PM exchange visible. No bracket markers | Pass | 12:06:13.436 | 12:06:16.440 | 3.004 | Acceptable |
| R1 | D | ⌘K engineering docs and click file | New Drive tab | Correct title. Closed tab | Pass | 12:07:33.916 | 12:07:43.549 | 9.633 | Slow · includes UI polling |
| R2 | D | ⌘K messages from lead | Lead filter and pilot message | Messages by TEST Lead and exact Dec 15 message | Pass | 12:07:48.773 | 12:07:50.465 | 1.692 | Fast |

Times include UI observation overhead. Question timing starts at Enter and ends when the answer and source state were detected. Visual checks include subsequent fade-in. H1.6 took 10.573 seconds to answer and 15.701 seconds through manual return. Search rows use repeated runs for continuous timing. R1 first opened the file in 0.851 seconds from click. The full repeat includes polling for the title. Both Drive tabs were closed. Timing labels describe observed intervals, including deliberate waits.
