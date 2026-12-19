# CEODesk: nineteenth retest, GodsEye open work and empty weeks (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the two problems noted in retest 18, and a short check that the fixes of retests 14 to 18 still work. All steps give a result in seconds or minutes.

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
| Test date | From Monday 14 to Sunday 20 December 2026. On a later date, stop and follow section 1, because the expected results are different. |
| "Last week" | **Monday, December 7 to Sunday, December 13**. It has no records. |
| "This week" | Monday, December 14 to the test day. |
| Finished task | **CEO-101** "TEST Build login screen", finished 15 December. It is **not** open work. |
| Open error | **ERR-102** "TEST App crashes on save", Pending, TEST Engineering |
| TEST Developer's work this week | CEO-101 (finished). Daily updates: "TEST Checked mobile layout", "TEST Reviewed tablet spacing" (15 December), "RT11 fixed the login spacing, see #CEO-101" (18 December). Comments: on CEO-101 (15 December and 18 December), on ERR-102 (18 December). |
| TEST Lead's daily updates | 15 December and 16 December 2026 only |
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

| Fix | Problem in retest 18 | What is different now | Steps |
|---|---|---|---|
| N1 | R3: "What is open in TEST Engineering right now?" listed CEO-101 (Finished) as open work | GodsEye gets the task list in two groups: open, and finished or canceled. A question about open work ("open", "pending", "what's left", "in progress") gets only the open group. | N1 |
| N2 | R2: "TEST Developer finished no tasks last week" was followed by a point that said the same | When a person did no work in the time asked, the answer is one sentence. | N2 |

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
9. Record the **full text** of each GodsEye answer, with task keys, statuses, dates and list points exactly as written.
10. The first question after the reload can be slower, because the app prepares itself. Record its time, and mark it "first question".

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the nineteenth retest I only ask GodsEye questions as TEST Lead in TEST Company. GodsEye saves its chat. I do not write or delete anything else, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### N1. Open work has no finished task (account C)

For each step in N1: every task in the answer is open (Pending, In Progress, Blocked, In Review or Backlog). **No task with the status Finished or Canceled**, and the answer does not count a finished task.

**N1.1 The failed case.** Ask `What is open in TEST Engineering right now?`. Expected: ERR-102 (Pending, critical). **No CEO-101.**

**N1.2** Ask `What is still pending?`. Expected: open tasks only. Record each task with its status. No CEO-101.

**N1.3** Ask `What's left to do in TEST Engineering?`. Expected: the same as N1.1.

**N1.4 Finished work still shows when asked.** Ask `What did TEST Developer finish this week?`. Expected: CEO-101 and the three daily-update lines, as in retest 18. No comment points.

### N2. A person with no work: one sentence (account C)

For each step in N2: **exactly one sentence**, with the person and the dates December 7 to December 13. No list points, no sources.

**N2.1 The failed case.** Ask `What did TEST Developer finish last week?`.

**N2.2** Ask `What did TEST Lead do last week?`.

**N2.3** Ask `What has TEST Developer been working on last week?`.

### R. Still works (account C)

**R1.** Ask `What has TEST Developer been working on?`. Expected: seven points (CEO-101, three daily-update lines, three comments) and five source cards, all by TEST Developer, as in retest 18.

**R2.** Ask `What did TEST Lead report last week?`. Expected: one sentence, "I don't find a report from TEST Lead for last week (…December 7 to …December 13…)", or similar. No sources.

**R3.** Ask `When does the pilot start?`. Expected: Friday, December 18, 2026 at 4 PM in Pune, in plain words. No "[=" text. (If the test day is after 18 December, "started" or "started yesterday" is correct too.)

**R4.** Ask `What is in yolo_training_script.md?`. Expected: sources are yolo_training_script.md pages.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: the test date and weekday, if open-work answers have no finished task (N1), if a person with no work gets one sentence (N2), the most important open problem, and the counts (Pass / Fail / Unverified).
2. **Results by fix.**

   | Fix | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **GodsEye table.** For each question: step, question, **full answer** (task keys, statuses, dates and list points exactly as written), all source cards with author and date, seconds.
4. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to R4:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
