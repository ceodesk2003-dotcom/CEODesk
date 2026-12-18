# CEODesk: fifteenth retest, GodsEye "last week" and "not found" answers (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the problems found in retest 14, and a short check that the fixes of retest 14 still work. All steps give a result in seconds or minutes.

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
| First records in TEST Company | Tuesday, 15 December 2026. There are no records before that day. |
| "Last week" | The calendar week **before** the current week, **Monday to Sunday**. If you test from Monday 14 to Sunday 20 December 2026, last week is **Monday, December 7 to Sunday, December 13**. On another date, use the Monday-to-Sunday week before the current week. |
| Pilot message | "TEST The pilot starts Friday at 4 PM in Pune." (TEST Lead, 15 December 2026) → **Friday, December 18, 2026** |
| TEST Lead's daily updates | 15 December and 16 December 2026 only |
| CEO-101 | "TEST Build login screen", assigned to **TEST Developer**, Finished |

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

| Fix | Problem in retest 14 | What is different now | Steps |
|---|---|---|---|
| J1 | H2.3: "What happened in TEST Engineering last week?" said "Last week" and used six records from 15 and 16 December (this week) | In GodsEye, "last week" is now the calendar week before this one, Monday to Sunday. The answer names that range with its dates. If no record is in that week, the answer says so with the dates and stops. | J1 |
| J2 | H2.1, H2.5: after "I don't find …", the answer continued with ERR-102 and CEO-101 | An answer that does not find something now says so in one sentence and stops. No other tasks or records follow. | J2 |

Not changed: in ⌘K search, "last week" still means the last 7 days, and the search line says "in the last 7 days". Step R3 checks this.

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
8. Record the date and weekday of the test day (in India time) in the report. The "last week" result depends on it.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the fifteenth retest I only ask GodsEye questions as TEST Lead and search as TEST Developer in TEST Company. GodsEye saves its chat. I do not write or delete anything else, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### J1. "Last week" is the week before this one (account C)

**J1.1 The failed case.** Open Ask GodsEye. Ask `What happened in TEST Engineering last week?`. Expected:
- The answer names the range with its dates, for example "Monday, December 7 to Sunday, December 13".
- TEST Company has no records in that week. So the answer says that it does not find records (or activity) for that range, and stops.
- It does **not** describe the pilot, the badges, the login screen or other records from 15 to 18 December.
- **No "From" section** and no source cards.

If the answer describes events, record every source with its date. Each source must be inside the range that the answer names.

**J1.2 Other wording.** Ask `What did TEST Lead report last week?`. Expected: the same as J1.1. It does not find a report for the range with its dates. No sources. TEST Lead's updates of 15 and 16 December are **not** given.

**J1.3 This week still works.** Ask `What did TEST Developer finish this week?`. Expected: as in retest 14, CEO-101 (TEST Build login screen) and the login spacing fix. Sources from this week only. The answer end and its sources are above the ask line without your action.

### J2. "Not found" answers stop (account C)

**J2.1** Ask `What did TEST Lead report yesterday?`. Expected:
- One sentence that says it does not find a report from TEST Lead for yesterday.
- **Nothing more**: no ERR-102, no CEO-101, no other task or record.
- No "From" section.

**J2.2** Ask `Who approved the TEST marketing budget?`. Expected: one sentence that says it does not find it. Nothing more. No "From" section.

**J2.3 Found answers are still full.** Ask `What did TEST Lead report on December 16?`. Expected: TEST Lead's update of 16 December (the reviewed blocker and the badge printer). One source: TEST Lead's daily update of 16 December.

Record the **full text** of each answer in J1 and J2 (not only the first sentence).

### R. Still works

**R1 (account C).** Ask `When does the pilot start?`. Expected: Friday, December 18, 2026 (or "today, Friday, December 18") at 4 PM in Pune, in plain words. No "[=" text. Sources: the pilot message or the pilot checklist.

**R2 (account C).** Ask `What is in yolo_training_script.md?`. Expected: sources are yolo_training_script.md pages.

**R3 (account D).** ⌘K, type `messages from lead last week`. Expected: the search line says "Messages by TEST Lead in the last 7 days" (or similar with "in the last 7 days"). The pilot message shows. Press Esc.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: the test date and weekday, if "last week" names the right range and uses no records from this week (J1), if "not found" answers stop after one sentence (J2), the most important open problem, and the counts (Pass / Fail / Unverified).
2. **Results by fix.**

   | Fix | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **GodsEye table.** For each question in J1, J2, R1 and R2: step, question, **full answer** (dates exactly as written), sources with their dates, seconds.
4. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to R3:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
