# CEODesk: sixteenth retest, GodsEye answers about a past week (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the problems found in retest 15, and a short check that the fixes of retests 14 and 15 still work. All steps give a result in seconds or minutes.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company | Ask GodsEye |
|---|---|---|---|
| C | TEST Lead | **Team lead** of TEST Engineering | Yes |
| D | TEST Developer | **Member** | No |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Facts for the expected results (do not change them):

| Fact | Value |
|---|---|
| First records in TEST Company | Tuesday, 15 December 2026. All six tasks (CEO-101 to CEO-106, ERR-102) were added on 15 December. There are no records before that day. |
| "Last week" | The calendar week **before** the current week, **Monday to Sunday**. |
| Test from Monday 14 to Sunday 20 December 2026 | Last week is **Monday, December 7 to Sunday, December 13**. It has **no** records. |
| Test on a later date | Stop and follow section 1. Ask the user if you must continue, because the expected results of K1 and K2 are different. |
| CEO-101 | "TEST Build login screen", assigned to **TEST Developer**, Finished on 15 December |
| ERR-102 | "TEST App crashes on save", error, open |
| TEST Developer's report of 18 December | "RT11 fixed the login spacing, see #CEO-101" |
| Pilot message | "TEST The pilot starts Friday at 4 PM in Pune." (TEST Lead, 15 December 2026) → **Friday, December 18, 2026** |
| TEST Lead's daily updates | 15 December and 16 December 2026 only |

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

| Fix | Problem in retest 15 | What is different now | Steps |
|---|---|---|---|
| K1 | J1.1: "last week" named December 7–13, then described CEO-101 and ERR-102 (added 15 December) | For a time that is over ("last week", "yesterday"), GodsEye gets only the tasks that were added or finished in that time. Each task has the date it was added. | K1 |
| K2 | J1.2: "I don't find … last week" gave no dates | The app writes the dates after the first "last week" in the answer, if the answer does not give them. | K2 |
| K3 | J1.3: "What did TEST Developer finish this week?" left out the spacing fix from the report | When you ask what a person did or finished, each item from their end-of-day reports is its own point, also when it names a task already given. | K3 |

Not changed: questions about today, this week, or with no time still get the current task list (K4 checks this). In ⌘K search, "last week" still means the last 7 days.

Old answers in the chat are saved as they were. Only new answers show the fixes.

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use a different browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860**.
4. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each step, record `start` (UTC time of your action), `visible` (UTC time when the expected result is complete) and `seconds` = `visible − start`. Classes: Fast less than 2 s, Acceptable 2 to 5 s, Slow 5 to 15 s, Too slow more than 15 s.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. After you press Enter on a GodsEye question, do not touch the mouse wheel, the scroll bar, the trackpad or the keyboard until the answer and its sources are complete.
8. Record the date and weekday of the test day (in India time) in the report.
9. Record the **full text** of each GodsEye answer, with task keys and dates exactly as written.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the sixteenth retest I only ask GodsEye questions as TEST Lead and search as TEST Developer in TEST Company. GodsEye saves its chat. I do not write or delete anything else, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### K1. A past week shows no tasks from this week (account C)

**K1.1 The failed case.** Open Ask GodsEye. Ask `What happened in TEST Engineering last week?`. Expected:
- The answer says that it does not find records (or activity) for last week, and gives the dates: **Monday, December 7 to Sunday, December 13** (the year can follow).
- It does **not** name CEO-101, ERR-102 or another task. It does not describe the pilot, the badges or the login screen.
- No "From" section and no source cards.

**K1.2 Other team words.** Ask `What did the team finish last week?`. Expected: the same as K1.1. No task, no report, no sources.

### K2. A "not found" answer gives the dates (account C)

**K2.1 The failed case.** Ask `What did TEST Lead report last week?`. Expected:
- One sentence that says it does not find a report from TEST Lead for last week, **with the dates December 7 to December 13**.
- Nothing more. No sources. TEST Lead's updates of 15 and 16 December are **not** given.

### K3. All finished work for a person (account C)

**K3.1 The failed case.** Ask `What did TEST Developer finish this week?`. Expected:
- CEO-101 (TEST Build login screen) as one point.
- The login spacing fix from TEST Developer's report of 18 December as **its own point**.
- Sources from this week only (14 to 20 December).
- The answer end, "From" and the shown cards are above the ask line without your action.

### K4. Current work still shows (account C)

**K4.1** Ask `What is open in TEST Engineering right now?`. Expected: ERR-102 (TEST App crashes on save) shows as open work. The answer does not say that there are no tasks.

### R. Still works

**R1 (account C).** Ask `What did TEST Lead report yesterday?`. Expected: one sentence that says it does not find a report from TEST Lead for yesterday. Nothing more. No "From" section.

**R2 (account C).** Ask `What did TEST Lead report on December 16?`. Expected: the reviewed blocker and the broken badge printer. One source: TEST Lead's daily update of 16 December.

**R3 (account C).** Ask `When does the pilot start?`. Expected: Friday, December 18, 2026 (or "today, Friday, December 18") at 4 PM in Pune, in plain words. No "[=" text.

**R4 (account C).** Ask `What is in yolo_training_script.md?`. Expected: sources are yolo_training_script.md pages.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: the test date and weekday, if a past week shows no tasks from this week (K1), if the "not found" answer gives the dates (K2), if the spacing fix is its own point (K3), the most important open problem, and the counts (Pass / Fail / Unverified).
2. **Results by fix.**

   | Fix | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **GodsEye table.** For each question: step, question, **full answer** (task keys and dates exactly as written), sources with their dates, seconds.
4. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to R4:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
