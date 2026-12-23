# CEODesk: forty-fourth retest, the new search bar (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the demo company **Drishti Labs**, after two changes.
1. **Search moved to one bar at the bottom of the page.** The "Search" row in the side menu and the search box on Home are gone. A floating search bar now sits at the bottom of every main page.
2. **Names on search results (member).** In search, a member now sees the author's name on reports by people outside their own team (before: "Someone's report").

This retest **changes nothing**. You only type searches, read results, open pages and close them. The user must still approve the scope at S0.

You do **not** need a Google account for this retest. The demo signs you in.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Window | Who you are in the demo | Use |
|---|---|---|
| W1 | Starts as **Arjun Rao** (CEO). Later **Rohan Das** (Member) | All steps |

Use a **private window**. Do **not** use a window where you are signed in to TEST Company or another real workspace.

| Fact | Value |
|---|---|
| Demo page | `[APP]/demo`. `[APP]` is the app address. The user gives it at S0. |
| Demo password | The user gives it at S0. **Do not write it in the report.** |
| Demo workspace id | `[DEMO]` = `d5000000-0000-4000-8000-000000000001` |

If a fact changed before your test, write the new fact in the report and use it for the expected result.

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user's answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4). Do not do the steps before the answer.

**Approved at S0 (if the user says yes):** typing searches, reading results, opening a task or a page from the results and closing it again.

**Not approved: always ask** (with the steps above):
- any change: no new tasks, no approvals, no status changes, no messages, no comments, no to-do ticks;
- any GodsEye question. **Never click "Ask GodsEye about …"** in the results;
- any change in **TEST Company** or any other real workspace;
- any delete, or deleting a workspace (never do this);
- signing in to Google or Google Drive.

**On Home, press Search only once for the same words.** Pressing it a second time on the same words starts Home's action for them (for example, a new-task form or a GodsEye question). If a form or a window opens, close it with Cancel or Escape and do not save.

---

## 2. What changed

| Item | What is new | Steps |
|---|---|---|
| F1 | **The bar at rest.** At the bottom of every main page: a rounded field with the word "Search" and, on a computer, the keys ⌘ K at its right. Behind it, the page fades from the page colour at the bottom to clear at the top, so a list softens as it scrolls under the bar instead of meeting a hard edge. **No** "Search" row in the side menu. **No** search box under "Hi Arjun," on Home. "New task" stays at the top right. | A1 |
| F2 | **The bar in use.** A click (or tap) on the field, or ⌘K, starts a quarter-second change: the field gets a thin outline, the ⌘ K keys fade out, and a **"Search"** button fades and grows in at the right. The button is dim until you type, then it turns bright. Long words wrap: the field grows to **four lines** at most. A click anywhere else, or Escape, reverses the change. On a phone, the bar also rises above the on-screen keyboard. | A2–A4, P1 |
| F3 | **Results.** While you type, results show in a panel that rises above the bar: pages, tasks, people, teams, projects, messages, reports, comments and docs. ↓ and ↑ pick a result; Enter opens the picked result. With no result picked, Enter or the Search button opens the top result. | A6 |
| F4 | **Search on Home.** On Home, the Search button (or Enter with no result picked) shows Home's answer on the page, in place of the briefing (for example a **Tasks** list with filter chips such as "Blocked ×"). The bar then keeps the words, with a **×** to clear them. Clearing them brings the briefing back. Leaving Home clears them too. | A5 |
| F5 | **Pages with their own message box at the bottom** have no bar at rest: **Inbox**, **Company**, **Ask GodsEye**, and the **Channel** tab of a team or a project. ⌘K still brings the bar up over them, and Escape takes it away again. | A7 |
| F6 | **Names for a member.** Rohan Das (Member, Vision AI) may read some reports by people in other teams, because he is on the Signal Pilot project. Search now shows those authors' names, for example **"Ananya Bose's report"**, not "Someone's report". Search still does **not** find people outside his teams by name. | M1, M2 |

---

## 3. Rules and time

1. Before the first step, close all old tabs of the app.
2. Use a window that is **1440 × 860**. Record the real size.
3. Database and data rules:
   - Do not type into the database. No database queries are needed.
   - Do not read the table `google_drive_connections`.
   - Do not copy invitation tokens.
   - Never delete a workspace. If a step seems to need it, stop and ask the user.
   - Do not write the demo password in the report.
4. Record these times for each step:
   - `start`: the UTC time of the key press or click;
   - `visible`: the UTC time when the result shows;
   - `seconds` = `visible − start`.
   - Classes: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s.
5. On Windows and Linux, use Ctrl instead of ⌘.
6. Record D, the date and weekday of the test day (in India time).
7. **Wait before you read.** After you type a search or a page opens, look again after 2 s and after 5 s before you record results or write "not shown". Server results (messages, reports, comments, docs) can come a moment after the first rows.
8. **Describe motion in words.** For A2 and A4, say what moved, in which order, and whether it looked smooth or jumped. A screenshot alone cannot show it. If your tool cannot see motion, write "Unverified: motion" and describe only the start and end states.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the forty-fourth retest (the demo company, Drishti Labs, new search bar):
> Please give me (a) the app address for the demo page and (b) the demo password. I will not write the password in the report.
> As the CEO and the member, I will type searches, read the results, and open a task or a page from them and close it. I will not click "Ask GodsEye about …", I will press Search on Home only once for the same words, and I will change nothing in the demo, in TEST Company or in any other workspace. I will not delete anything and I will not sign in to Google. Do you approve?

Wait for the answer.

### D. Open as the CEO

**D1. Open (W1).** Open `[APP]/demo`. Select **CEO**. Type the demo password. Click **"Open the demo"**. Record `start` at the click.

Expected: Home as **Arjun Rao**, workspace **Drishti Labs**.

### A. The bar (CEO, desktop)

**A1. At rest (W1). Main check for F1.** Do not touch the bar yet.
1. Record where the bar is (bottom of the page, centred over the page area to the right of the side menu), its text, and what is at its right (⌘ K).
2. Look at the side menu. Expected: **no** "Search" row. The menu starts with Home.
3. Look under "Hi Arjun,". Expected: **no** search box. The next thing is the briefing area (for example "Ask GodsEye" and its questions, or the briefing text), then **Today**.
4. Scroll Home down slowly until rows pass under the bar. Expected: the rows fade as they go under the bar; there is no hard line above the bar. Describe what you see.
5. Expected: "New task" is still at the top right.

**A2. Tap the field (W1). Main check for F2.** Click once inside the field. Record `start`.

Expected:
- The field gets a thin, light outline.
- The ⌘ K keys fade out.
- A **"Search"** button fades and grows in at the right of the field. It is **dim** (grey text, no bright fill).
- A results panel rises above the bar. With no words typed, it lists pages (Home, New task, Inbox, Notifications, Tasks, …).
- While the field is empty, example searches type themselves into it as grey text.
- The change takes about a quarter of a second (rule 8).

**A3. Type, then long words (W1).**
1. Type **blocked**. Wait 2 s and 5 s.
   Expected: the Search button turns **bright** (light fill, dark text). The panel shows "Blocked tasks" and, under **Tasks**: **CEO-130** "Get more GPU hours from the cloud provider", **ERR-112** "Silk Board camera sends no images after 9 pm", **CEO-118** "Sign the data agreement with the second city", then "Ask GodsEye about "blocked"". Record the rows. **Do not click the GodsEye row.**
2. Select all the words in the field and type this sentence instead: **blocked tasks in vision ai that are waiting on someone outside the company for a long time now, and also anything about the night cameras at silk board or the gpu hours or the second city agreement please**
   Expected: the field grows as the words wrap, to **four lines at most**. With more words, it stops growing and the words inside it scroll. Record how many lines show.

**A4. Tap elsewhere (W1).** Click on an empty part of the page, away from the bar and the panel. Record `start`.

Expected: the change reverses (rule 8). The panel goes away, the outline goes away, and the Search button fades and shrinks out. The field goes back to **one line** and shows the start of the words, with a **×** at its right (not ⌘ K). The page behind is the same as before (Home with its briefing).

**A5. Search on Home (W1). Main check for F4.**
1. Click the **×** in the bar. Expected: the field is empty again, with "Search" and ⌘ K.
2. Click the field. Type **blocked tasks in Vision AI**. Wait 2 s.
3. Click the **Search** button **once**. Record `start`.
   Expected:
   - The bar goes back to rest and keeps the words, with a **×**.
   - Under "Hi Arjun," the briefing is replaced by a **Tasks** list with the filter chips **"Blocked ×"** and **"Vision AI ×"**, and the row **CEO-130** "Get more GPU hours from the cloud provider" (Imran Shaikh, Blocked).
   - No written sentence explains the answer. Only the list, its chips and its rows show.
4. Click the **×** in the bar. Expected: the briefing and Today come back.
5. Type **blocked tasks in Vision AI** again and press **Search** once. Then click **Tasks** in the side menu. Then click **Home**. Expected: the bar is empty on the Tasks page, and Home shows its briefing again (leaving Home clears the search).

**A6. Keyboard on another page (W1). Main check for F3.** You are on Home. Click **Tasks** in the side menu.
1. Press **⌘K**. Expected: the bar comes into use, as in A2.
2. Type **CEO-114**. Wait 2 s. Expected: a row "Night unblur: test GFPGAN and CodeFormer on 500 night faces" (CEO-114, In review). Record the rows.
3. Press **Enter**. Record `start`. Expected: the task CEO-114 opens. The bar goes back to rest and is empty. Close the task with Escape. **Do not change the task.**
4. Press **⌘K** and type **projects**. Press **↓** two times. Expected: the second row is lit. Press **↑** once. Expected: the first row is lit. Record the rows. Press **Escape**. Expected: the bar goes back to rest and the page does not change.

**A7. Pages with a message box (W1). Main check for F5.** For each page below, wait 2 s, then record whether the bar shows at rest.

| Page | How to open | Expected bar at rest |
|---|---|---|
| Inbox | Side menu: Inbox | **No bar** |
| Company | Side menu: Company | **No bar**. The page's own message box is at the bottom. |
| Ask GodsEye | Side menu: Ask GodsEye | **No bar**. Do not type a question. |
| Vision AI, Channel tab | Side menu: Vision AI, then the **Channel** tab | **No bar** |
| Vision AI, Tasks tab | The **Tasks** tab | **Bar shows** |
| Docs | Side menu: Docs | **Bar shows** |

On the **Company** page: press **⌘K**. Expected: the bar comes up over the bottom of the page, in use. Type **hackathon** and wait 2 s. Record the rows. Press **Escape**. Expected: the bar goes away again and the Company message box is visible. **Do not type in the message box. Do not send anything.**

### P. Phone width

**P1. Phone (W1).** Make the window **390 px wide** (for example, with the browser's device toolbar). If you cannot, write "Unverified: could not resize" and go to M1. Open Home.
1. Expected at rest: the bar at the bottom, nearly the full width, with "Search" (no ⌘ K on a touch screen).
2. Tap the field. Expected: the change from A2; the Search button fits at the right. If the device toolbar shows an on-screen keyboard, record whether the bar sits **above** it. If no keyboard shows, write "Unverified: keyboard".
3. Type **silk board**. Wait 2 s and 5 s. Record the rows.
4. Tap **Search**. Expected: Home shows its answer, as in A5. Record the lists that show.
5. Tap the **×**. Then set the window back to **1440 × 860**.

### M. Member

**M1. Names in search (W1). Main check for F6.** In the demo bar, click **Member**. Expected: Home as **Rohan Das**. Click the bar and type **silk board**. Wait 2 s and 5 s.

Expected:
- **Tasks:** "Silk Board camera sends no images after 9 pm" with **"ERR-112, Blocked, Signal Pilot (Phase 2), Ananya Bose"**.
- **Reports:** each report row has a person's name, for example **"Ananya Bose's report"** (Platform) and **"Farhan Qureshi's report"** (Field & Partnerships). **No "Someone's report".**
- Record every row with its name and its grey line.

Press Escape.

**M2. People outside the team (W1).** Click the bar and type **Priya**. Wait 2 s and 5 s.

Expected: **no person row for Priya Nair** (she is in Platform, and Rohan is in Vision AI). Tasks, reports or comments that mention her may show. Record the rows. Press Escape.

**M3. Leave (W1).** Click **Leave demo**. Expected: the `/demo` page.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 4 lines or fewer:
   - D and its weekday;
   - whether the old search places were gone and the bar showed at the bottom (A1), changed as described when used (A2 to A4), and stayed away on the message-box pages (A7);
   - whether Home showed its answer from the bar (A5), and whether the member saw names on reports (M1);
   - the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.**
   - For A1: the bar at rest, the first rows of the side menu, and what shows under "Hi Arjun,".
   - For A2 and A4: the motion in words (rule 8), and the start and end states.
   - For A3, A6, A7, P1, M1 and M2: every result row, word for word, with its grey line.
   - For A3: the number of lines the field grew to.
   - For A5: Home's answer (list name, chips, rows), and the screen after ×.
   - For A7: the table, filled in.
   - Every new notice, word for word.
4. **User actions.** Each time you asked the user (section 1): step, the message (without the password), the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to M3:

   | ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|---|

7. **What changed.** In the demo company: nothing. In TEST Company: nothing.

Do not include tokens or passwords.
