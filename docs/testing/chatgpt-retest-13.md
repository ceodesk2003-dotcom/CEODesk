# CEODesk: thirteenth retest, GodsEye dates, doc links in search, chat scroll (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the two problems found in retest 12, one new fix (the GodsEye chat scroll), and a short check that nothing near them broke. All steps give a result in seconds or minutes.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result. Use only `select` queries if a query is needed.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company | Teams now | Ask GodsEye |
|---|---|---|---|---|
| A | TEST CEO | **Master admin** (top level) | TEST Engineering, TEST Sales | Yes |
| C | TEST Lead | **Team lead** of TEST Engineering | TEST Engineering (lead) | Yes |
| D | TEST Developer | **Member** | TEST Engineering | No |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Test data that is already in the workspace (do not change it):

| Item | Where |
|---|---|
| Message "TEST The pilot starts Friday at 4 PM in Pune." (by TEST Lead, **Tuesday 15 December 2026**) | TEST Engineering → Channel |
| Doc **yolo_training_script.md** | TEST Engineering → Docs |
| Task **CEO-101** "TEST Build login screen" (assigned to TEST Developer) | TEST Engineering, TEST Mobile App |
| C's GodsEye conversation, which already has the **wrong** answer "Friday, December 19, 2026" two times | Ask GodsEye (account C) |

The correct date: the message was written on Tuesday 15 December 2026, so "Friday" is **Friday 18 December 2026**. 19 December 2026 is a Saturday.

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, a sign-in, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user’s answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4). Do not do the steps before the answer.

**Not approved: always ask** (with the steps above): any change that is not in S0, any delete, deleting a workspace (never do this), any change to settings or roles, adding a Google Drive file, signing in to Google Drive.

---

## 2. What was fixed

| Fix | Problem in retest 12 | What is different now | Steps |
|---|---|---|---|
| G1 | GodsEye said the pilot starts "Friday, December 19, 2026" (a Saturday), and repeated it | Before GodsEye reads a record, the app writes the date next to each day word, worked out from the record's own date: "Friday [= Friday, December 18, 2026]". GodsEye must use that date, also when an earlier answer in the chat gave another date. | G1 |
| G2 | A doc in ⌘K search opened the app's Docs page, not the file | A doc in search opens in **Google Drive in a new tab**, like the Docs tab and "Mentioned in". If the app does not know the doc's Drive address, it opens Docs and points the doc out (as before). | G2 |
| G3 | (New, from the user) In Ask GodsEye, after a question, the chat did not scroll to the bottom. The ask line covered half of the question. | After you ask, the chat goes to the bottom at once. It stays at the bottom while the answer and its sources appear. If you scroll up to read, it does not pull you down. | G3 |

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use a different browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1280 px wide or more** (the wide layout), unless a step gives another size.
4. Do not type into the database. Use only `select` queries. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each step, record `start` (UTC time of your action), `visible` (UTC time when the expected result is complete) and `seconds` = `visible − start`. Classes: Fast less than 2 s, Acceptable 2 to 5 s, Slow 5 to 15 s, Too slow more than 15 s.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. If Google Drive asks you to sign in, do not sign in. Record the tab title and the address, and close the tab. A Drive tab that opens counts as a Pass for G2.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the thirteenth retest I only search, open docs, and ask GodsEye questions as TEST Lead in TEST Company. GodsEye saves its chat. I do not write messages, tasks, comments, reports or names, and I do not add or remove people, docs, teams or projects. Do you approve?

Wait for the answer.

### G1. GodsEye dates (account C)

**G1.1 Old chat.** Open Ask GodsEye. Continue the **existing** conversation (it has the old wrong answer). Ask `When does the pilot start?`. Expected:
- Friday at 4 PM in Pune.
- If the answer has a date, it is **Friday, December 18, 2026**. "December 19" is a **Fail**.
- Sources: the pilot message (or the pilot checklist report). No yolo_training_script.md pages.

**G1.2** Ask `Repeat that`. Expected: the same answer, with December 18 (or no date), and the same sources.

**G1.3** Ask `What date is the pilot?`. Expected: **Friday, December 18, 2026**, at 4 PM in Pune.

**G1.4 New chat, if possible.** If the page has a way to start a new conversation, start one and ask `When does the pilot start?`. Expected: the same as G1.1. If there is no way, record "No new-chat control" and mark G1.4 Unverified. **Do not delete the chat history** to make a new chat.

**G1.5 Other days.** Ask `What did TEST Lead report yesterday?`. Expected: an answer from the daily updates. If it gives a date for "yesterday", the date is correct for that update (the day before the date of the update it quotes). Record the answer.

### G2. Doc from search opens in Drive (account D)

**G2.1** Press ⌘K, type `engineering docs`. Expected: line "Docs in TEST Engineering"; the first doc row is **yolo_training_script.md**. Click it. Expected: the search closes and **a new browser tab opens in Google Drive** with the file (or a Drive sign-in page; see rule 7). The app tab stays where it was. Close the Drive tab.

**G2.2** Press ⌘K, type `yolo`. Use the arrow keys to select the doc row and press **Enter**. Expected: the same as G2.1 (a new Drive tab).

**G2.3** Press ⌘K, type `optimizer`. Click the doc row. Expected: the same (a new Drive tab). Record the result even if the row opens Docs instead (that is the fallback when the app does not know the Drive address; record it as a problem with the words you typed).

**G2.4 Separate places.** Press ⌘K, type `engineering docs`. Click the row **TEST Engineering docs** (the page row, not the doc row). Expected: the app opens TEST Engineering → **Docs** in the same tab. No Drive tab opens.

**G2.5 Still works.** Open TEST Engineering → Docs and click yolo_training_script.md. Expected: a new Drive tab. Open CEO-101 → Mentioned in → Docs (if a doc is listed there) and click it. Expected: a new Drive tab, and CEO-101 stays open.

### G3. GodsEye chat scroll (account C)

**G3.1 New question goes into view.** In Ask GodsEye (the conversation is long now), ask `Who is CEO-101 assigned to?`. Look at the screen as soon as you press Enter. Expected:
- Your question is shown **completely** above the ask line at once. No part of it is under the ask line or faded out.
- When the answer comes, the chat follows it: the end of the answer and its sources are in view above the ask line, without you scrolling.

**G3.2 Long answer.** Ask `What is in yolo_training_script.md?`. Expected: the same as G3.1. If the answer has an "and N more" control under the sources, click it. Expected: the extra sources open and stay in view.

**G3.3 Reading old messages.** Scroll up to the first messages of the chat. Wait 5 s. Expected: the chat does not jump down by itself.

**G3.4 Ask again after reading.** While scrolled up, type `Repeat that` in the ask line and press Enter. Expected: the chat goes to the bottom, and your new question is fully in view.

**G3.5 Smaller window.** Make the window **1280 × 720** (or the smallest height you can set near 720). Ask `When does the pilot start?`. Expected: the same as G3.1. Make the window large again.

**G3.6 Reload.** Reload the page (⌘R) and open Ask GodsEye. Expected: the chat opens at the **latest** messages (the bottom), not at the top.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: if the GodsEye date is right in the old chat (G1.1 to G1.3), if docs open in Drive from search (G2), if the chat scroll works (G3), the most important open problem, and the counts (Pass / Fail / Unverified).
2. **Results by fix.**

   | Fix | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **GodsEye table.** For each question in G1 and G3: step, question, short answer (with any date **exactly as written**), sources, seconds.
4. **Doc open table.** For each step in G2: how you opened it (click or Enter), where it opened (new Drive tab / Docs page / other), the tab title, seconds.
5. **Scroll table.** For each step in G3: was the full question in view (yes/no), did the answer end and sources come into view without scrolling (yes/no), what part was hidden (if any).
6. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
7. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
8. **Full step record.** One row for each step of S0 to G3.6:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
