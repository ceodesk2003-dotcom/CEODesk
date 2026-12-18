# CEODesk: twelfth retest, fixes after retest 11 (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: only the problems found in retest 11, and a short check that nothing near them broke. All steps give a result in seconds or minutes.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result. Where a query is given, compare the database too. Use only `select` queries.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company | Teams now | Projects now | Ask GodsEye |
|---|---|---|---|---|---|
| A | TEST CEO | **Master admin** (top level) | TEST Engineering, TEST Sales | TEST Mobile App (lead), TEST Sales Pipeline (lead) | Yes |
| B | TEST Admin | **Admin** | TEST Engineering | none | Yes |
| C | TEST Lead | **Team lead** of TEST Engineering | TEST Engineering (lead) | none | Yes |
| D | TEST Developer | **Member** | TEST Engineering | TEST Mobile App | No |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Test data that is already in the workspace (do not change it):

| Item | Where |
|---|---|
| Task **CEO-101** "TEST Build login screen" (Finished, assigned to D) | TEST Engineering, TEST Mobile App |
| Task **CEO-103** "TEST Call the bank" | no team, **A only** |
| Task **CEO-104** "TEST Sales deck" | TEST Sales |
| Message "TEST The pilot starts Friday at 4 PM in Pune." (by TEST Lead, Tuesday 15 Dec 2026) | TEST Engineering → Channel |
| Message "@TEST Lead TEST Bring 12 blue badges to Pune." (by TEST CEO) | TEST Engineering → Channel |
| Message "RT11 wrong key #CEO-1010" (by TEST Developer) | TEST Engineering → Channel |
| Message "RT11 the walrus costume is in locker nine" (by TEST Developer) | TEST Engineering → Channel |
| Doc **yolo_training_script.md** | TEST Engineering → Docs |

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, a sign-in, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user’s answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4). Do not do the steps before the answer.

**Not approved: always ask** (with the steps above): any change that is not in S0, any delete, deleting a workspace (never do this), any change to settings or roles, adding a Google Drive file, creating a project.

---

## 2. What was fixed

| Fix | Problem in retest 11 | What is different now | Steps |
|---|---|---|---|
| F1 | "messages this week" and "reports from last week" found nothing | A search with only filter words now finds messages, reports, comments and docs too, not only tasks. "last week" means the last 7 days, and the line under the box says so. | F1 |
| F2 | "messages from lead" searched the word "lead" | After "by" or "from", a name word that only one person has finds that person ("lead" → TEST Lead). A word that several people share (all four are "TEST") finds no person. | F1 |
| F3 | "engineering docs" did not find the doc | One word that only one team or project has means that team or project ("engineering" → TEST Engineering, "mobile" → TEST Mobile App). | F1 |
| F4 | D could not open the full Projects page | ⌘K → "Projects" and ⌘P now work for every position. | F2 |
| F5 | People showed A and B as "Member" | Team and project People show **Master admin**, **CEO** or **Admin** next to the name, with Team lead or Project lead where that applies. | F3 |
| F6 | `#CEO-1010` showed as a `#CEO-101` chip and a "0" | A task key ends where its letters and digits end. | F4 |
| F7 | Doc passages showed `&nbsp;`; the bottom of letters was cut in the search box; one-word searches showed unrelated reports | Passages show plain characters. The box has room for g, p, y. Search by meaning runs only for two words or more. | F5 |
| F8 | GodsEye said the pilot starts "Friday, December 19, 2026" (a Saturday) and showed unrelated doc pages as sources | GodsEye works out "Friday" from the message's own date with a calendar, or gives no date. For a narrow question it shows only sources close to the best one. | F6 |

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use a different browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1280 px wide or more** (the wide layout).
4. Do not type into the database. Use only `select` queries. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each step, record `start` (UTC time of your action), `visible` (UTC time when the expected result is complete) and `seconds` = `visible − start`. Classes: Fast less than 2 s, Acceptable 2 to 5 s, Slow 5 to 15 s, Too slow more than 15 s.
6. Anything that you write in the app starts with `RT12`.
7. On Windows and Linux, use Ctrl instead of ⌘.
8. For each search: press ⌘K, type the words, wait 2 s, record the line under the box (if any) and the first 5 rows (icon kind, title, place). Press Esc to close.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the twelfth retest I only search and ask GodsEye questions as C in TEST Company. Searches that find nothing are saved as words for admins, and GodsEye saves its chat. I do not write messages, tasks, comments, reports or names, and I do not add or remove people, docs, teams or projects. Do you approve?

Wait for the answer.

### F1. Search filters (account D, unless the step says otherwise)

**F1.1** `messages this week`. Expected: line "Messages this week". Rows: messages from Monday of this week or later only (compare with Q1). If Q1 has rows, the list is **not** empty.

**F1.2** `messages from lead`. Expected: line "Messages by TEST Lead". Rows: only messages **written by** TEST Lead, for example "TEST The pilot starts Friday at 4 PM in Pune." **Not** the badges message (TEST CEO wrote it; it only mentions TEST Lead).

**F1.3** `messages from test`. Expected: no "by …" in the line (four people have "TEST" in their name). Rows may be messages that contain the word "test".

**F1.4** `reports from last week`. Expected: line "Reports in the last 7 days". Rows: daily updates dated in the last 7 days only (compare with Q2).

**F1.5** `engineering docs`. Expected: line "Docs in TEST Engineering". Rows: **yolo_training_script.md**. Click it. Expected: it opens (in Drive, in a new tab). Close that tab.

**F1.6** `mobile tasks`. Expected: line "Tasks in TEST Mobile App". Rows include CEO-101.

**F1.7 A:** `sales deck`. Expected: line "Results in TEST Sales" (or similar, with "deck"). Rows include **CEO-104 TEST Sales deck**.

**F1.8 Still works.** Record each one:
- `finished tasks` → line "Finished tasks", CEO-101.
- `open errors` → line "Open errors", ERR-102.
- `my tasks` → line "Your tasks", tasks assigned to D only.
- `blocked tasks` → line "Blocked tasks"; rows only tasks with status Blocked, or "Nothing matches".

### F2. Projects page

**F2.1 D:** ⌘K, type `projects`, press Enter. Expected: the full **Projects** page opens (not Docs). It lists TEST Mobile App. **No "New project"** button (members cannot create projects).

**F2.2 D:** open Home, then press ⌘P. Expected: the Projects page.

**F2.3 C:** open Home, then press ⌘P. Expected: the Projects page. "New project" may show (team leads can create projects); do not click it. Record which projects C sees.

### F3. Positions in People

**F3.1 C:** open TEST Engineering → People. Expected, next to each name:
- TEST CEO: **Master admin**
- TEST Admin: **Admin**
- TEST Lead (you): **Team lead**
- TEST Developer: **Member**

The line under each name does not repeat "Admin".

**F3.2 D:** open TEST Mobile App → People. Expected: TEST CEO shows **Project lead, Master admin**. TEST Developer shows **Member**.

### F4. Task keys in a channel

**F4.1 D:** open TEST Engineering → Channel and find "RT11 wrong key #CEO-1010". Expected: `#CEO-1010` is plain text. There is **no** coloured `#CEO-101` chip and no separate "0".

**F4.2 D:** in the same channel, find "#CEO-101 TEST Review before the pilot. TEST QA check." Expected: `#CEO-101` is still a coloured chip. Click it. Expected: CEO-101 opens.

### F5. Search box and passages (account D)

**F5.1** Type `typography gyp` in ⌘K. Expected: the bottoms of the letters g, y and p are fully visible in the box. Then clear it.

**F5.2** `optimizer`. Expected: yolo_training_script.md with a short passage. The passage shows **no** `&nbsp;`, `&amp;` or other `&…;` text. Do the same check for any doc passage that you see in F1 or F5.

**F5.3** `shortcuts`. Expected: the page **Keyboard shortcuts**. **No** daily report ("Reviewed tablet spacing") in the list.

**F5.4** `daily report`. Expected: the page **My report**. **No** unrelated report such as "badge printer is broken".

**F5.5 Still works (meaning, two words or more):**
- `when is the trip` → "TEST The pilot starts Friday at 4 PM in Pune."
- `where is the animal outfit` → "RT11 the walrus costume is in locker nine".
- `pizza recipe` → "Nothing matches …".

**F5.6 Still works (words):** `badges` → the badges message. `walrus` → the walrus message.

**F5.7 Privacy still works.** D: `bank payment` and `call the bank` → no CEO-103. A: the same two → **CEO-103 TEST Call the bank**.

### F6. GodsEye (account C)

Start a **new conversation** in Ask GodsEye if the page has that option. Else continue the old one and record that.

**F6.1** Ask `When does the pilot start?`. Expected:
- The answer says Friday at 4 PM in Pune. If it adds a date, the date must be **Friday 18 December 2026** (the Friday after the message of Tuesday 15 December). **"19 December" is a Fail.**
- Sources: the pilot message ("TEST The pilot starts Friday at 4 PM in Pune."). Other pilot records (the pilot checklist report, the pilot review message) are acceptable. **No yolo_training_script.md pages.**

**F6.2** Ask `Repeat that`. Expected: the same answer, and the same sources as F6.1.

**F6.3** Ask `What is in yolo_training_script.md?`. Expected: an answer about YOLO training. Sources: yolo_training_script.md pages only. No pilot messages.

**F6.4** Ask `Say your last answer again`. Expected: the same answer and the same sources as F6.3.

**F6.5** Ask `Who is CEO-101 assigned to?`. Expected: TEST Developer. Sources: no yolo_training_script.md pages.

---

## 5. Queries (select only)

**Q1. Messages from Monday of this week (compare with F1.1).**

```sql
select m.created_at, m.sender_name, left(m.message, 60) as text
from chat_messages m
where m.workspace_id = '[WS]' and m.created_at >= date_trunc('week', now())
order by m.created_at desc;
```

Note: the app counts the week in the browser's own time zone. A message near midnight on Monday can differ by one row.

**Q2. Daily updates from the last 7 days (compare with F1.4).**

```sql
select r.report_date, p.first_name || ' ' || coalesce(p.last_name, '') as author, left(coalesce(r.done_summary, ''), 60) as done
from eod_reports r join profiles p on p.id = r.user_id
where r.workspace_id = '[WS]' and r.report_date >= current_date - 7
order by r.report_date desc;
```

**Q3. Searches that found nothing (last 10).**

```sql
select created_at, query from search_misses
where workspace_id = '[WS]' order by created_at desc limit 10;
```

Run Q3 once at the end. Expected: none of the searches in F1, F2 and F5 that had results are in it.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: which fixes work, which do not, the most important open problem, and the counts (Pass / Fail / Unverified).
2. **Results by fix.**

   | Fix | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Search table.** One row for each search: account, words, the line under the box, the first 5 rows (icon kind, title, place), seconds.
4. **GodsEye table.** For F6.1 to F6.5: question, short answer (with any date exactly as written), sources.
5. **Database results.** Q1 (with F1.1), Q2 (with F1.4), Q3 (at the end).
6. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
7. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
8. **Full step record.** One row for each step of S0 to F6.5:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
