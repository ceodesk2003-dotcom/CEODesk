# CEODesk: eighteenth retest, GodsEye keeps the person and shows a source for each point (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the problems found in retest 17, and a short check that the fixes of retests 14 to 17 still work. All steps give a result in seconds or minutes.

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
| TEST Developer's finished task | **CEO-101** "TEST Build login screen", finished 15 December. |
| TEST Developer's daily updates | 15 December: "TEST Checked mobile layout" and "TEST Reviewed tablet spacing". 18 December: "RT11 fixed the login spacing, see #CEO-101". |
| TEST Developer's comments on tasks | 15 December on CEO-101: "TEST Login layout checked on mobile and tablet." 18 December on ERR-102: "RT11 same cause as #CEO-101 on save". 18 December on CEO-101: "RT11 notes in @yolo_training_script.md". |
| TEST Lead's daily updates | 15 December: "TEST Prepared Pune pilot checklist". 16 December: "TEST reviewed yesterday’s blocker". No finished task. |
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

| Fix | Problem in retest 17 | What is different now | Steps |
|---|---|---|---|
| M1 | L2.1: "I don't find a report from **TEST Engineering** …" for a question about TEST Lead | If the question names a person and a "not found" answer puts a team in the person's place, the app puts the person back. | M1 |
| M2 | L3.2: a fifth point about ERR-102 had no source card | For "What has <person> been working on" or "What did <person> do", the person's **comments on tasks** are now part of their work. The source cards are the person's own daily updates and comments: one card for each, so each point can be checked. "Finish" questions do not include comments. | M2 |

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
9. Record the **full text** of each GodsEye answer, with task keys, dates and list points exactly as written. Open "and N more" after the visibility check and record **all** source cards.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the eighteenth retest I only ask GodsEye questions as TEST Lead in TEST Company and open source cards. GodsEye saves its chat. I do not write or delete anything else, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### M1. "Not found" keeps the person (account C)

For each step in M1: one sentence. It names **the person in the question** (not a team), the kind of record, and the dates December 7 to December 13. No sources.

**M1.1 The failed case.** Ask `What did TEST Lead report last week?`. Expected: "I don't find a report from **TEST Lead** for last week (…December 7 to …December 13…)", or similar.

**M1.2** Ask `What did TEST Developer report last week?`. Expected: the same, with **TEST Developer**.

**M1.3** Ask `Did TEST CEO post any messages last week?`. Expected: the same, with **TEST CEO** and **messages**.

### M2. Each point has its source (account C)

**M2.1 The failed case.** Ask `What has TEST Developer been working on?`. Expected:
- These points (the words can be a little different; each is its own point):
  1. CEO-101, TEST Build login screen (finished)
  2. Checked mobile layout
  3. Reviewed tablet spacing
  4. Fixed the login spacing (18 December)
  5. Comment on CEO-101: login layout checked on mobile and tablet (15 December)
  6. Comment on ERR-102: same cause as CEO-101 on save (18 December)
  7. Comment on CEO-101: notes in yolo_training_script.md (18 December)
- **No other point** about TEST Developer's work.
- Source cards (after "and N more"): **five** cards, all by TEST Developer: two daily updates (15 and 18 December) and three comments (CEO-101 on 15 December, ERR-102 on 18 December, CEO-101 on 18 December). No card by another person.
- The answer end, "From" and the shown cards are above the ask line without your action.

**M2.2 Open a comment card.** In the sources of M2.1, click the ERR-102 comment card. Expected: task ERR-102 opens. Close it and go back to Ask GodsEye.

**M2.3 "Finish" has no comments.** Ask `What did TEST Developer finish this week?`. Expected: points 1 to 4 of M2.1 only. **No** comment points. Source cards: the two daily updates of TEST Developer (15 and 18 December).

**M2.4 A person with only daily updates.** Ask `What did TEST Lead do this week?`. Expected: "Prepared Pune pilot checklist" and "reviewed yesterday’s blocker". No task. Source cards: TEST Lead's two daily updates (15 and 16 December) only.

### R. Still works (account C)

**R1.** Ask `What did TEST Lead report yesterday?`. Expected: one sentence, no sources.

**R2.** Ask `What did TEST Developer finish last week?`. Expected: it does not find work for December 7 to December 13. No CEO-101, no sources.

**R3.** Ask `What is open in TEST Engineering right now?`. Expected: ERR-102 shows as open work.

**R4.** Ask `When does the pilot start?`. Expected: Friday, December 18, 2026 (or "today, Friday, December 18") at 4 PM in Pune, in plain words. No "[=" text.

**R5.** Ask `What is in yolo_training_script.md?`. Expected: sources are yolo_training_script.md pages.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: the test date and weekday, if "not found" answers keep the person (M1), if each point has its source card (M2), the most important open problem, and the counts (Pass / Fail / Unverified).
2. **Results by fix.**

   | Fix | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **GodsEye table.** For each question: step, question, **full answer** (task keys, dates and list points exactly as written), **all** source cards with author and date, seconds.
4. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to R5:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
