# CEODesk: forty-fifth run, which search uses which model (instructions for the analysis agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the demo company **Drishti Labs**.

This run is an **analysis**, not a pass/fail test. Search in CEODesk can use up to three engines. Find out, from the network requests the browser sends, **which kind of search starts which engine, and when**. Then write the rules you found, in your own words.

This run **changes nothing**. You only type searches, press Search on Home, read results and clear them. The user must still approve the scope at S0.

You do **not** need a Google account. The demo signs you in.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each search, record the network requests it sent (section 3) and what the screen showed.
3. At the end, write one report in the format of section 6. The most important part is **section 6.2, the rules you found**.

| Window | Who you are in the demo | Use |
|---|---|---|
| W1 | Starts as **Arjun Rao** (CEO). Later **Rohan Das** (Member) | All steps |

Use a **private window** in **Chrome**, with **DevTools open on the Network tab**. Do **not** use a window where you are signed in to TEST Company or another real workspace.

| Fact | Value |
|---|---|
| Demo page | `[APP]/demo`. `[APP]` is the app address. The user gives it at S0. |
| Demo password | The user gives it at S0. **Do not write it in the report.** |

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, or a step that only the user can do):

1. Stop the actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user's answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4). Do not do the steps before the answer.

**Approved at S0 (if the user says yes):** typing searches, pressing Search on Home, reading results and network requests, clearing the search.

**Not approved: always ask** (with the steps above):
- any change: no new tasks, no messages, no comments, no to-do ticks, no status changes;
- any GodsEye question. **Never click "Ask GodsEye about …"** in the results, and never click an "Ask" or "Ask GodsEye" button that Home shows as its answer;
- any change in **TEST Company** or any other real workspace;
- any delete, or deleting a workspace (never do this);
- signing in to Google or Google Drive.

**On Home, press Search only once for the same words.** Pressing it a second time on the same words starts Home's action for them (for example a GodsEye question). Before you search the same words again, clear them with **×** first. If a form or a window opens, close it with Cancel or Escape and do not save.

If you cannot open DevTools or see the Network tab, stop and ask the user (section 1). Without it, this run cannot answer its question.

---

## 2. What to look for

Watch for these three kinds of request in the Network tab. In the filter box, type this (with the slashes) to show only them:

`/search_workspace|search-embed|home\/intent/`

| Engine | The request you see | What it is |
|---|---|---|
| **W — word search** (Postgres) | `POST …/rest/v1/rpc/search_workspace` | Finds the typed words inside tasks, messages, reports, comments and docs. No AI model. |
| **M — meaning search** (Supabase **gte-small** model) | `POST …/functions/v1/search-embed` | Turns the words into a vector with the gte-small model and finds records close in meaning. |
| **G — Home decision** (**gemini-decision-2**) | `POST [APP]/api/home/intent` whose request body has a `query` | Gemini Decision 2 picks which blocks Home shows for the search. |

Notes:
- A `POST /api/home/intent` with `{"warm":true,…}` in its body and status **204** is **not** a Gemini call. It is a sign-in check when Home opens. Record it once, and do not count it as G.
- Names of pages, people, teams and projects are also matched **in the browser** with no request. When results show but no request was sent, write "browser only".
- A request can be **cancelled** when you type more letters. Record cancelled requests too (status "(canceled)").

**Data rules for the Network tab:**
- Record only: the path, the status, the start time, the duration, and, for G, the `query` value and the `Server-Timing` response header (for example `checks;dur=40, decide;dur=900`).
- For M, you may also record the number of `rows` in the response, and `"unavailable": true` if it is there.
- **Do not copy** request headers, cookies, `Authorization` or `apikey` values, tokens, or whole request bodies. They contain secrets and people's lists.

---

## 3. Rules and time

1. Before the first step, close all old tabs of the app.
2. Use a window that is about **1440 × 860**. Record the real size.
3. Database and data rules:
   - Do not type into the database. No database queries are needed.
   - Do not read the table `google_drive_connections`.
   - Do not copy invitation tokens.
   - Never delete a workspace. If a step seems to need it, stop and ask the user.
   - Do not write the demo password in the report.
4. **Type each search at a normal speed**, then wait **5 seconds** before you read the Network tab and the screen. Some requests start only after a short pause in typing.
5. **Clear the Network log** (the ⃠ button) before each search, so each search has its own list.
6. For each search, record:
   - the count of W, M and G requests (and cancelled ones);
   - for each request: status and duration (ms);
   - the result groups the panel or Home showed (for example "Tasks 3, Reports 2"), and the first row of each group.
7. On Windows and Linux, use Ctrl instead of ⌘.
8. Record D, the date and weekday of the test day (in India time).

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the forty-fifth run (the demo company, Drishti Labs: which search uses which model):
> Please give me (a) the app address for the demo page and (b) the demo password. I will not write the password in the report.
> As the CEO and the member, I will type searches, press Search on Home once per search, and read the browser's Network tab. I will record only request paths, status and times, never tokens or headers. I will not click any "Ask GodsEye" button, and I will change nothing in the demo, in TEST Company or in any other workspace. I will not delete anything and I will not sign in to Google. Do you approve?

Wait for the answer.

### D. Open as the CEO

**D1.** Open DevTools on the Network tab, and set the filter (section 2). Open `[APP]/demo`. Select **CEO**. Type the demo password. Click **"Open the demo"**.

Expected: Home as **Arjun Rao**, workspace **Drishti Labs**. Record any `home/intent` request you see now (expected: the warm check, status 204).

### T. Typing only (on the Tasks page)

Do this part on the **Tasks** page, so that no Home decision can start. Click **Tasks** in the side menu. For each row of the table below:

1. Clear the Network log.
2. Click the search bar at the bottom. Type the words exactly as written (the quotes in T8 are part of the search).
3. Wait 5 seconds. Record (rule 6).
4. **Do not press Enter and do not press the Search button.** Press **Escape**, then clear the field with **×** if the words stay.

| ID | Type this | What kind of search it is |
|---|---|---|
| T1 | `s` | one letter |
| T2 | `silk` | one word |
| T3 | `silk board` | two words |
| T4 | `night camera problem` | three words, a description |
| T5 | `blocked` | one filter word |
| T6 | `blocked tasks in Vision AI` | only filter words and a team name |
| T7 | `CEO-114` | a task key |
| T8 | `"silk board"` | exact words in quotes |
| T9 | `camera -silk` | a word with an excluded word |
| T10 | `gpu or electrician` | two words with "or" |
| T11 | `Kavya Iyer` | a person's name |
| T12 | `reports from Platform this week` | filter words plus a team plus a time |
| T13 | `why is the signal pilot late` | a question |
| T14 | `what is waiting on the electrician` | a question with a topic |

**T15.** Type `night camera problem` again, but **slowly, one letter about every second**. Record each request in the order it started, and which letters were in the field at that time (look at the request's start time). This shows when, during typing, each engine starts.

### H. Search on Home

Click **Home** in the side menu. For each row below:

1. Clear the Network log.
2. Click the search bar. Type the words. Wait 2 seconds. Record any requests so far as **"before press"**.
3. Press the **Search** button **once**. Wait 5 seconds.
4. Record the requests after the press, separately, as **"after press"**. For G, record the `query`, the status and the `Server-Timing` header.
5. Record what Home showed in place of the briefing: the block name (for example "Tasks", "Reports", "People", "Search results", "Ask GodsEye"), its chips, and the first 3 rows. **Do not click anything inside it.**
6. Click **×** in the bar to clear. Check the briefing comes back.

| ID | Type this |
|---|---|
| H1 | `silk` |
| H2 | `silk board` |
| H3 | `night camera problem` |
| H4 | `blocked tasks in Vision AI` |
| H5 | `Kavya Iyer` |
| H6 | `reports from Platform this week` |
| H7 | `who leads Platform` |
| H8 | `why is the signal pilot late` |
| H9 | `what is waiting on the electrician` |
| H10 | `projects` |

**H11. The same words again.** Type `night camera problem` again (it was cleared with × after H3). Press Search **once**. Record the requests. Is there a new G request, or not?

**H12. After a reload.** Reload the page (⌘R). Wait for Home. Clear the Network log. Type `night camera problem`, press Search once, and record the requests again.

### R. As the member

**R1.** Switch to **Member** in the bar at the top of the demo ("View as … Member"). Expected: Home as **Rohan Das**. Clear the Network log.

**R2.** On Home, do the H steps (1 to 6) for these words:

| ID | Type this |
|---|---|
| R2a | `night camera problem` |
| R2b | `why is the signal pilot late` |
| R2c | `blocked tasks` |

**R3.** Click **"Leave demo"** at the top right. Expected: the "Try the demo" page.

---

## 5. Queries

No database queries are needed for this run.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 4 lines or fewer: D and its weekday; in one sentence each, when you saw **M (gte-small)** start, and when you saw **G (gemini-decision-2)** start.
2. **The rules you found.** This is the main result. Write them as short rules, each with the IDs that show it. For example: "M starts only when … (T3, T4, not T2)". Answer these questions:
   - Which searches send **W**? Which send none? Is there a minimum number of letters?
   - Which searches send **M**? Does the number of words matter? Do quotes, `-word`, `or`, a task key, filter words or a name stop it?
   - Does typing alone ever send **G**, on Home or on another page?
   - After pressing Search on Home, which searches send **G** and which do not? What do the ones without G have in common (for example, all their words are filters or names)?
   - Does a search on Home also send W and M after the press? Which ones?
   - Does the same search a second time send G again (H11)? And after a reload (H12)?
   - Is the member different from the CEO (R2)?
   - How long does each engine take (ms, from the requests)? How long is Gemini's part (`decide` in `Server-Timing`)?
   - Anything that surprised you, or any search where the engine choice looks wrong for what the person wanted.
3. **Search table.** One row for each of T1 to T15, H1 to H12, and R2a to R2c:

   | ID | Page | Words | W | M | G | Cancelled | Durations (ms) | Screen (groups or Home block, first row) |
   |---|---|---|---|---|---|---|---|---|

   For H and R rows, write the counts as "before press / after press", for example `1 / 1`.
4. **T15 timeline.** The requests in order, each with its start time and the letters in the field.
5. **User actions.** Each time you asked the user (section 1): step, the message (without the password), the time asked, the time answered.
6. **New problems.** Each problem: ID, what you saw, what you expected.
7. **What changed.** In the demo company: nothing. In TEST Company: nothing.

Do not include tokens, headers, cookies or passwords.
