# CEODesk: fourteenth retest, GodsEye scroll, sources and date wording (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the problems found in retest 13, and a short check that the fixes of retest 13 still work. All steps give a result in seconds or minutes.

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
| Pilot message | "TEST The pilot starts Friday at 4 PM in Pune." (TEST Lead, Tuesday 15 December 2026) → **Friday, December 18, 2026** |
| TEST Lead's daily updates | 15 December and 16 December 2026 only |
| CEO-101 | "TEST Build login screen", assigned to **TEST Developer**, Finished |
| C's GodsEye chat | Long. It has old answers with the wrong date "December 19" and three answers with the text "Friday [= Friday, December 18, 2026]" |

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

| Fix | Problem in retest 13 | What is different now | Steps |
|---|---|---|---|
| H1 | G3.1: after the answer came, its sources were under the ask line and below the screen | Only **you** can stop the chat from following new content (mouse wheel, touch, keys, or dragging the scroll bar). Scroll moves made by the app or the browser do not stop it. | H1 |
| H2 | G1.5: "I don't find a report…" showed a task and three doc pages as sources | An answer that says it does not find something shows **no sources**. A question about a time ("yesterday", "last week") shows only records from that time; a doc shows only if the question names it. | H2 |
| H3 | G1.1–G1.3: answers showed "Friday [= Friday, December 18, 2026]" | Answers show the date in plain words: "Friday, December 18, 2026". The three old answers with brackets also show in plain words now. | H3 |

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use a different browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860** (the size used in retest 13), unless a step gives another size.
4. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each step, record `start` (UTC time of your action), `visible` (UTC time when the expected result is complete) and `seconds` = `visible − start`. Classes: Fast less than 2 s, Acceptable 2 to 5 s, Slow 5 to 15 s, Too slow more than 15 s.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. **Scroll checks:** after you press Enter, do **not** touch the mouse wheel, the scroll bar, the trackpad or the keyboard until the answer and its sources are complete. If a tool that you use to read the screen scrolls the page, record that.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the fourteenth retest I only ask GodsEye questions as TEST Lead and search as TEST Developer in TEST Company. GodsEye saves its chat. I do not write or delete anything else, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### H1. Chat follows the answer (account C)

**H1.1 The failed case.** Open Ask GodsEye (the long chat). Ask `Who is CEO-101 assigned to?`. Do not touch anything (rule 7). Expected:
- Your question shows completely above the ask line at once.
- When the answer is complete: the end of the answer, the word **From**, and all shown source cards are **above** the ask line, without your action. No card is under the ask line or below the screen.
- If there is an "and N more" control, it is in view too.

**H1.2** Click "and N more" if it shows. Expected: the extra sources open and stay in view above the ask line. If it does not show, record "no control".

**H1.3 Again, a different answer.** Ask `What did TEST Developer finish this week?`. Expected: the same as H1.1.

**H1.4 Reading old messages.** Scroll up with the mouse wheel or trackpad to the first messages. Wait 10 s. Expected: the chat stays where you scrolled. It does not jump down.

**H1.5 New question after reading.** While scrolled up, type `Repeat that` and press Enter. Expected: the chat goes to the bottom. Your question is fully in view, and then the answer and its sources, as in H1.1.

**H1.6 Scroll up during an answer.** Ask `What is in yolo_training_script.md?`. At once, while GodsEye is answering, scroll up with the wheel or trackpad by about one screen. Expected: when the answer comes, the chat does **not** pull you down (you chose to read). Then scroll to the bottom yourself. Expected: the answer and its sources are there.

**H1.7 Small window.** Make the window **1280 × 720**. Ask `Who is CEO-101 assigned to?`. Expected: the same as H1.1. Make the window 1440 × 860 again.

### H2. Sources match the answer (account C)

**H2.1 The failed case.** Ask `What did TEST Lead report yesterday?`. Expected:
- The answer says that it does not find a report from TEST Lead for yesterday (TEST Lead has updates only for 15 and 16 December).
- **No "From" section** and no source cards under this answer.

If the answer gives a report, record its date and text exactly. Then every source must be a record from yesterday.

**H2.2 A report that exists.** Ask `What did TEST Lead report on December 16?`. Expected: the answer gives TEST Lead's update of 16 December ("TEST reviewed yesterday’s blocker", or similar). Sources: TEST Lead's daily update of 16 December. **No** doc pages and no CEO-101 task.

**H2.3 A time question.** Ask `What happened in TEST Engineering last week?`. Expected: sources are only records from the days that the answer talks about. No yolo_training_script.md pages, because the question does not name the doc. Record every source with its date.

**H2.4 A named doc still has its source.** Ask `What is in yolo_training_script.md?`. Expected: sources are yolo_training_script.md pages.

**H2.5 Not found, other wording.** Ask `Who approved the TEST marketing budget?` (this does not exist). Expected: the answer says that it does not find it. No "From" section, or only records that the answer marks clearly as related. Record the answer's first sentence.

### H3. Dates in plain words (account C)

**H3.1 Old answers.** Scroll up to the three answers from retest 13 about the pilot (asked at about 09:38–09:39 UTC). Expected: they say "Friday, December 18, 2026" in plain words. **No** "[=" and no "]" text. (The older answers that say "December 19" stay as they were saved; record them, but they are not a fail.)

**H3.2 New answer.** At the bottom, ask `When does the pilot start?`. Expected: "Friday, December 18, 2026" (or "Friday") at 4 PM in Pune, in plain words. No "[=". Sources: the pilot message or the pilot checklist.

**H3.3 Reload.** Reload the page (⌘R) and open Ask GodsEye. Expected: the chat opens at the latest messages, and the answers still show no "[=" text.

### R. Still works (account D)

**R1.** ⌘K, `engineering docs`, click yolo_training_script.md. Expected: a new Google Drive tab. Close it.

**R2.** ⌘K, `messages from lead`. Expected: line "Messages by TEST Lead", the pilot message.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: if the chat follows the answer and its sources (H1.1, H1.7), if "not found" answers have no sources (H2.1, H2.5), if dates show in plain words (H3), the most important open problem, and the counts (Pass / Fail / Unverified).
2. **Results by fix.**

   | Fix | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Scroll table.** For each step in H1: was the full question in view (yes/no), were the answer end, "From" and all shown cards above the ask line without your action (yes/no), what was hidden (if any), and did you or a tool scroll (yes/no).
4. **GodsEye table.** For each question in H1, H2 and H3: step, question, first sentence of the answer (dates **exactly as written**), sources with their dates, seconds.
5. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
6. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
7. **Full step record.** One row for each step of S0 to R2:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
