# CEODesk: seventeenth retest, GodsEye "not found" answers and a person's work (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the problems found in retest 16, and a short check that the fixes of retests 14 to 16 still work. All steps give a result in seconds or minutes.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company | Ask GodsEye |
|---|---|---|---|
| C | TEST Lead | **Team lead** of TEST Engineering | Yes |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Facts for the expected results (do not change them):

| Fact | Value |
|---|---|
| First records in TEST Company | Tuesday, 15 December 2026. All tasks were added on 15 December. |
| Test date | From Monday 14 to Sunday 20 December 2026. On a later date, stop and follow section 1, because the expected results are different. |
| "Last week" | **Monday, December 7 to Sunday, December 13**. It has no records. |
| "This week" | Monday, December 14 to the test day. |
| TEST Developer's work this week | Task **CEO-101** "TEST Build login screen", finished 15 December. Daily update of 15 December: "TEST Checked mobile layout" and "TEST Reviewed tablet spacing". Daily update of 18 December: "RT11 fixed the login spacing, see #CEO-101". |
| TEST Lead's work this week | No finished task. Daily update of 15 December: "TEST Prepared Pune pilot checklist". Daily update of 16 December: "TEST reviewed yesterday’s blocker". |
| ERR-102 | "TEST App crashes on save", error, open |
| Pilot message | "TEST The pilot starts Friday at 4 PM in Pune." → **Friday, December 18, 2026** |

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, a sign-in, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user’s answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4). Do not do the steps before the answer.

**Not approved: always ask** (with the steps above): any change that is not in S0, any delete (also chat history), deleting a workspace (never do this), any change to settings or roles, signing in to Google Drive.

---

## 2. What was fixed

| Fix | Problem in retest 16 | What is different now | Steps |
|---|---|---|---|
| L1 | R1: "I don't find a report…" was followed by a message line and ERR-102 | The app keeps only the **first sentence** of an answer that starts with "I don't find". Nothing can follow it. | L1 |
| L2 | K2.1: "I don't find **TEST Lead** in the records…" | The answer names the kind of record that was asked about: "I don't find a **report** from TEST Lead for …". | L2 |
| L3 | K3.1: the 18 December line "fixed the login spacing" was left out | For "What did <person> do / finish / work on", the app collects the person's finished tasks and **each line** of their daily updates in that time. After the answer, it adds each line that the answer left out, as its own point. | L3 |

Old answers in the chat are saved as they were. Only new answers show the fixes.

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use one browser profile (or a private window) for account C. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860**.
4. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each step, record `start` (UTC time of your action), `visible` (UTC time when the expected result is complete) and `seconds` = `visible − start`. Classes: Fast less than 2 s, Acceptable 2 to 5 s, Slow 5 to 15 s, Too slow more than 15 s.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. After you press Enter on a GodsEye question, do not touch the mouse wheel, the scroll bar, the trackpad or the keyboard until the answer and its sources are complete.
8. Record the date and weekday of the test day (in India time).
9. Record the **full text** of each GodsEye answer, with task keys, dates and list points exactly as written.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the seventeenth retest I only ask GodsEye questions as TEST Lead in TEST Company. GodsEye saves its chat. I do not write or delete anything else, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### L1. "Not found" is one sentence (account C)

For each step in L1: the answer is **exactly one sentence** that says it does not find the thing. No list points, no task keys, no "Messages:" line, no "From" section.

**L1.1 The failed case.** Ask `What did TEST Lead report yesterday?`.

**L1.2** Ask `Who approved the TEST marketing budget?`.

**L1.3** Ask `What did TEST Lead say about the office move?` (this does not exist).

### L2. "Not found" names the kind of record (account C)

**L2.1 The failed case.** Ask `What did TEST Lead report last week?`. Expected: one sentence. It says that it does not find a **report** (or daily update) from TEST Lead for last week, with the dates **December 7 to December 13**. Nothing more. No sources.

**L2.2** Ask `Were there any messages from TEST Developer last week?`. Expected: one sentence. It says that it does not find **messages** from TEST Developer for last week, with the dates December 7 to December 13. Nothing more. No sources.

### L3. All the work of a person (account C)

**L3.1 The failed case.** Ask `What did TEST Developer finish this week?`. Expected: four points, each its own point (the words can be a little different):
- CEO-101, TEST Build login screen
- Checked mobile layout
- Reviewed tablet spacing
- **Fixed the login spacing** (18 December)

The answer end, "From" and the shown cards are above the ask line without your action.

**L3.2 Other wording.** Ask `What has TEST Developer been working on?`. Expected: the same four points.

**L3.3 A person with no finished task.** Ask `What did TEST Lead do this week?`. Expected: the two daily-update lines, "Prepared Pune pilot checklist" and "reviewed yesterday’s blocker". It does **not** say that TEST Lead finished CEO-101 or another task.

**L3.4 "I".** Ask `What did I do this week?`. Expected: the same as L3.3 (you are TEST Lead).

**L3.5 A past week.** Ask `What did TEST Developer finish last week?`. Expected: it does not find work for last week (December 7 to December 13). It does **not** give CEO-101 or the daily updates of this week.

### R. Still works (account C)

**R1.** Ask `What happened in TEST Engineering last week?`. Expected: it does not find activity for December 7 to December 13. No task, no sources.

**R2.** Ask `What is open in TEST Engineering right now?`. Expected: ERR-102 shows as open work.

**R3.** Ask `What did TEST Lead report on December 16?`. Expected: the reviewed blocker and the broken badge printer. One source: TEST Lead's daily update of 16 December.

**R4.** Ask `When does the pilot start?`. Expected: Friday, December 18, 2026 (or "today, Friday, December 18") at 4 PM in Pune, in plain words. No "[=" text.

**R5.** Ask `What is in yolo_training_script.md?`. Expected: sources are yolo_training_script.md pages.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: the test date and weekday, if "not found" answers are one sentence (L1), if they name the kind of record (L2), if all the work of a person shows (L3), the most important open problem, and the counts (Pass / Fail / Unverified).
2. **Results by fix.**

   | Fix | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **GodsEye table.** For each question: step, question, **full answer** (task keys, dates and list points exactly as written), sources with their dates, seconds.
4. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to R5:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
