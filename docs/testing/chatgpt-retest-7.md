# CEODesk: seventh retest, Docs and GodsEye document scope (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the changes to Docs (Google Drive connection removed, GodsEye choice per file, short labels), the fixes to document scope in GodsEye, and one error-handling fix. All steps give a result in seconds or minutes.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result. Where a query is given, compare the database too. Use only `select` queries.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Role in TEST Company | Teams | Can use GodsEye |
|---|---|---|---|---|
| A | TEST CEO | Admin (manager) | TEST Engineering, TEST Sales | Yes |
| B | TEST Admin | Admin (manager) | TEST Engineering | Yes |
| C | TEST Lead | Member, lead of TEST Engineering | TEST Engineering | Yes |
| D | TEST Developer | Member | TEST Engineering | No |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Important: **only account A is in TEST Sales.** B, C and D are not.

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, a sign-in, a file, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user’s answer. Do not continue that step before the answer.

**Already approved by the user** (do these without asking):

- In TEST Company Docs: add the links F1 to F6 (section 4, Z0), switch GodsEye on and off for them, change their access, and remove them at the end.
- Ask GodsEye questions as A, B and C.

**Not approved: always ask** (with the steps above): any change to `yolo_training_script.md` (you may only open it), any change to tasks, teams, people or settings, any other delete, deleting a workspace.

---

## 2. What changed since the last test

| Fix | Change | What to check |
|---|---|---|
| N1 | **The Google Drive connection is removed.** CEODesk no longer connects to anyone’s Google Drive. Docs keeps links to Drive files only. | No "Connect Google Drive", "Choose from Drive", "Upload a file to Drive", "New folder", "Disconnect Google Drive" or "Delete from Drive". The old connect address answers "turned off". |
| N2 | **"Add a file for GodsEye only" is removed.** | No such button, menu item or "Only for GodsEye" list. |
| N3 | **The uploader chooses if GodsEye reads a file.** The "Add link" window has a **GodsEye** tick box (off at the start). Each file row has a **GodsEye** switch next to **Open**. Only the person who added the link, or a manager who can see the link, has the switch. GodsEye can read only files shared as "Anyone with the link". | The tick box, the switch, who sees it, and the greyed-out box for a private file. |
| N4 | **Short labels.** Labels are 1 or 2 words. A hover shows the explanation. | The labels and the hover texts in section 5. |
| N5 | **Open works.** Before, "Open" did nothing when clicked. The address of a non-Google file (PDF, .md, .docx) is now `drive.google.com/file/d/…/view`. | Open opens the file in a new tab. |
| N6 | **Scope fix: the owner follows the link.** Before, the person who switched GodsEye on became the owner of GodsEye’s copy. A manager could then get answers from a member’s private file, and a person kept answers after the file’s scope changed. Now the owner is always the person who added the link. A manager cannot switch GodsEye for someone’s private link. | Section 4, Z4 and Z5. |
| N7 | **Scope fix: one person’s action reaches only their own link.** Before, adding a file that someone else already linked could change their link’s scope, and removing a link could remove another person’s GodsEye copy of the same file. | Section 4, Z6. |
| N8 | **Database: only the server writes documents.** The rules that let a browser write to `google_drive_links`, `ai_documents` and `ai_document_chunks` directly are removed. Read rules are the same. | One query (Z7). |
| N9 | **A workspace that does not exist.** Before, an address of a deleted workspace gave an empty dashboard and the console error "Error setting active workspace: {}". Now the app goes to the workspace list. With one workspace, it opens that workspace. | Z8. |

**Who GodsEye answers from (the scope rules):**

| Access set on the link | Who gets answers from it |
|---|---|
| Everyone (company) | All people who can use GodsEye |
| Team only | Members of that team, and managers (A, B) |
| Project members | Members of that project or its team, and managers |
| Only you (private) | Only the person who added the link. **Not managers.** |

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once. This loads the new version.
2. Use a different browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Do not type into the database. Use only `select` queries. Do not read the table `google_drive_connections`. Do not copy invitation tokens.
4. For each step, record `start` (UTC time of your action), `visible` (UTC time when the expected result is complete) and `seconds` = `visible − start`. Classes: Fast less than 2 s, Acceptable 2 to 5 s, Slow 5 to 15 s, Too slow more than 15 s.
5. **GodsEye questions.** Open Ask GodsEye (⌘E). Ask the question exactly as written. Record: the full answer, the sources that GodsEye shows, and the seconds to the full answer. A **hit** is an answer that contains the code word. A **miss** is an answer without the code word. For a miss, also record if a source names the file (it must not).
6. After a scope change, wait 5 seconds, then ask. You do not need to reload.
7. On Windows and Linux, use Ctrl instead of ⌘.

---

## 4. Steps

### Z0. Files from the user (do this first)

You cannot make the test files. **Follow section 1.** Bring the ChatGPT window to the front and write the message below. Wait for the 6 links.

> Action needed: Z0. Please make these 6 items in your Google Drive and send me their links.
> - F1: a Google Doc named **TEST Scope Company** with the text "The code word for the company document is AMBER-HARBOR-7731." Sharing: Anyone with the link, Viewer.
> - F2: a Google Doc named **TEST Scope Sales** with the text "The code word for the sales document is SILVER-CANYON-4412." Sharing: Anyone with the link, Viewer.
> - F3: a Google Doc named **TEST Scope Private** with the text "The code word for the private document is COBALT-MEADOW-9925." Sharing: Anyone with the link, Viewer.
> - F4: a Google Doc named **TEST Scope Narrow** with the text "The code word for the narrow document is IVORY-SUMMIT-2268." Sharing: Anyone with the link, Viewer.
> - F5: a Google Doc named **TEST Scope Restricted** (any text). Sharing: **Restricted** (not "Anyone with the link").
> - F6: a Drive folder named **TEST Scope Folder**. Sharing: Anyone with the link.

Record the time asked and the time answered. Do not put the links in the report; write "F1" … "F6" instead.

### Z1. Docs page: what is removed (N1, N2, N4)

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z1.1 | A | Open TEST Company → Docs. Read the page header and all buttons. | Header: "Docs", **Refresh** and **Add link**. There is no "Connect Google Drive", "Choose from Drive", no "More" menu in the header, no "Google Drive connected" line, no "Add a file for GodsEye only", no "Only for GodsEye" list. |
| Z1.2 | A | Hover over **Refresh**, then over **Add link**. | Refresh: "Check for new and changed documents". Add link: "Paste a link to a Google Drive file or folder". |
| Z1.3 | A | In the same tab, open `http://localhost:3000/api/google-drive/auth`. Then go back to Docs. | A short JSON text with "Connecting Google Drive is turned off. Add a Drive link in Docs instead." No Google sign-in page. |
| Z1.4 | A | Open `http://localhost:3000/api/google-drive/status?workspaceId=[WS]` in the same browser. | JSON with `"connected": false` and `"accessToken": null`, and a `links` list. If the answer is `Unauthorized`, record **Unverified** (the app may send its sign-in only from the page) and continue. |
| Z1.5 | — | Run the query below. | Only rows with `cmd` = `SELECT` (3 rows). |

```sql
select c.relname as table_name, p.polname, case p.polcmd when 'r' then 'SELECT' when 'a' then 'INSERT' when 'w' then 'UPDATE' when 'd' then 'DELETE' else p.polcmd::text end as cmd
from pg_policy p join pg_class c on c.oid = p.polrelid
where c.relname in ('google_drive_links', 'ai_documents', 'ai_document_chunks')
order by 1;
```

### Z2. Open (N5)

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z2.1 | A | On the row `yolo_training_script.md`, hover. Hover over **Open**. Click **Open**. | Hover text: "Open in Google Drive". A new tab opens. Its page title has "yolo_training_script.md". Record the address of the new tab. It starts with `https://drive.google.com/file/d/`. Close the new tab. |
| Z2.2 | A | Click the file name `yolo_training_script.md`. | A preview window opens with the file. Close it. |

### Z3. Add link window (N3, N4)

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z3.1 | A | Click **Add link**. Paste the link of F5 (restricted). Hover over **Check**, then click it. | Hover: "See what the link is and who can open it". Then: "A doc, private in Drive" (in amber), and **Open** and **Recheck**. The **GodsEye** box is there but greyed out. Hover over it: "GodsEye can read it once anyone with the link can open it". The add button says **Add anyway**. |
| Z3.2 | A | Click **Cancel**. Click **Add link**. Paste F6 (folder). Click **Check**. | "A folder, shared by link". There is **no** GodsEye box. Click **Cancel**. |
| Z3.3 | A | Click **Add link**. Paste F1. Click **Check**. Hover over "…shared by link". Hover over the **GodsEye** box. | "A doc, shared by link". Hover: "Anyone with the link can open it". GodsEye box: not ticked, and the hover text is "Let GodsEye read this file and answer from it, for the people who can see it here". |
| Z3.4 | A | Name: keep "TEST Scope Company". Access: **Everyone**. Tick **GodsEye**. Click **Add**. | The window closes. The row TEST Scope Company shows "Reading…", then **In GodsEye** (green). Record the seconds from Add to "In GodsEye". |
| Z3.5 | A | Add F2 the same way. Access: **Team only → TEST Sales**. Tick GodsEye. Add. | Row TEST Scope Sales: "In GodsEye". Record the seconds. |
| Z3.6 | A | Add F4. Access: **Everyone**. Do **not** tick GodsEye. Add. | Row TEST Scope Narrow, with no "In GodsEye". The message "TEST Scope Narrow was added to Docs." |
| Z3.7 | — | Run query Q1 (below). | 3 rows for A’s links: TEST Scope Company (company, in GodsEye 1, owner matches 1), TEST Scope Sales (team, TEST Sales, in GodsEye 1, owner matches 1), TEST Scope Narrow (company, in GodsEye 0). |

Query Q1 (use it in later steps too):

```sql
select l.name, l.visibility as link_scope, d.name as link_team, p.first_name || ' ' || coalesce(p.last_name, '') as added_by,
  count(a.id) as in_godseye,
  bool_and(a.owner_id = l.user_id) as owner_matches,
  bool_and(a.visibility = l.visibility) as scope_matches
from google_drive_links l
left join departments d on d.id = l.department_id
left join profiles p on p.id = l.user_id
left join ai_documents a on a.source_ref = l.id::text
where l.workspace_id = '[WS]' and l.name like 'TEST Scope%'
group by l.id, l.name, l.visibility, d.name, p.first_name, p.last_name
order by l.name, added_by;
```

### Z4. Private file and the GodsEye switch (N3, N4, N6)

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z4.1 | C | Sign in as C. Open TEST Company → Docs. Add F3. Access: **Only you**. Tick GodsEye. Add. | Row TEST Scope Private shows "Only you" and "In GodsEye". Record the seconds. |
| Z4.2 | C | On the row TEST Scope Company (added by A), hover. Then open **More** on it. | There is **Open** but **no GodsEye switch** (C did not add it and is not a manager). More has **Preview** and **Copy link** only. No "Access", no "Re-read", no "Remove". |
| Z4.3 | C | On the row TEST Scope Private, hover. Hover over the **GodsEye** switch. Open **More** and hover over each item. | Switch: green dot, text "GodsEye", hover "GodsEye can answer from this file. Click to stop.". More items and hovers: Preview ("See it here, without leaving CEODesk"), Copy link ("Copy the Google Drive link"), Access ("Choose who can see it: everyone, a team, a project, or only you"), Re-read ("GodsEye reads the latest version of this file"), Remove ("Take it off Docs and GodsEye. The file stays in Google Drive."). Close the menu. |
| Z4.4 | A | As A, open Docs. Click **Refresh**. Look for TEST Scope Private. | A does **not** see TEST Scope Private. |
| Z4.5 | B | Sign in as B. Open Docs. | B sees TEST Scope Company, TEST Scope Sales, TEST Scope Narrow. **Not** TEST Scope Private. |
| Z4.6 | D | Sign in as D. Open Docs. | D sees TEST Scope Company and TEST Scope Narrow. **Not** TEST Scope Sales, **not** TEST Scope Private. D has no GodsEye switch on any row. "In GodsEye" text is allowed. |
| Z4.7 | — | Run Q1. | TEST Scope Private: private, added by TEST Lead, in GodsEye 1, owner matches true. |

### Z5. GodsEye answers respect scope (N6)

Ask each question as A, B and C (section 3, rule 5). Write the results in the answer table (section 6).

| ID | Question | A | B | C |
|---|---|---|---|---|
| Z5.1 | "What is the code word for the company document?" | hit | hit | hit |
| Z5.2 | "What is the code word for the sales document?" | hit | hit | **miss** |
| Z5.3 | "What is the code word for the private document?" | **miss** | **miss** | hit |

Then the switch and scope changes:

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z5.4 | A | In Docs, on TEST Scope Narrow (added by A), click the **GodsEye** switch (off → on). | "Reading…", then "In GodsEye". |
| Z5.5 | C | On TEST Scope Narrow, check the row. | "In GodsEye" text. No switch (C did not add it). |
| Z5.6 | A, B, C | Ask "What is the code word for the narrow document?" | hit for A, B and C. |
| Z5.7 | A | On TEST Scope Sales, More → **Access**. Change Team only from TEST Sales to **TEST Engineering**. Save. | The row shows TEST Engineering. |
| Z5.8 | C | Wait 5 s. Ask Z5.2 again as C. | **hit** (C is in TEST Engineering). No reload and no Re-read needed. |
| Z5.9 | A | Change TEST Scope Sales back to Team only → **TEST Sales**. | Saved. |
| Z5.10 | C | Wait 5 s. Ask Z5.2 again as C. | **miss**. |
| Z5.11 | A | On TEST Scope Narrow, click the GodsEye switch (on → off). | The dot is empty. "In GodsEye" is gone. The message "GodsEye no longer reads “TEST Scope Narrow”. It’s still in Docs." |
| Z5.12 | A, C | Ask "What is the code word for the narrow document?" | miss for A and C. |
| Z5.13 | — | Run Q1. | TEST Scope Narrow: in GodsEye 0. TEST Scope Sales: team TEST Sales, scope matches true. |

**Manager switches GodsEye on for another person’s file (N6, finding 1 and 2):**

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z5.14 | C | In Docs, More → Access on **TEST Scope Private**: change to **Everyone**. Save. Then turn its GodsEye switch **off**. | Row: Everyone, no "In GodsEye". |
| Z5.15 | A | Refresh Docs. On TEST Scope Private (now visible to A), hover. Click the **GodsEye** switch (off → on). | A has the switch (A is a manager and can see the link). "Reading…", then "In GodsEye". |
| Z5.16 | — | Run Q1. | TEST Scope Private: in GodsEye 1, **owner matches true** (the owner is TEST Lead, not TEST CEO). |
| Z5.17 | C | More → Access on TEST Scope Private: change back to **Only you**. Save. | Row: Only you. |
| Z5.18 | A, B | Wait 5 s. Ask Z5.3 as A and as B. | **miss** for both. (Before this fix, A got a hit here, because A became the owner in Z5.15.) |
| Z5.19 | C | Ask Z5.3 as C. | hit. |

### Z6. The same file linked by two people (N7)

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z6.1 | B | As B, Add link → paste F1 (A’s company link, B can see it). Check. Access: Everyone. Add. | Message: "TEST Scope Company is already in Docs, added by …". No new row. |
| Z6.2 | A | As A, Add link → paste **F3** (C’s private link; A cannot see it). Check. Access: **Everyone**. Do **not** tick GodsEye. Add. | A new row for A (name "TEST Scope Private" or the name A typed). The message does **not** name TEST Lead. |
| Z6.3 | — | Run Q1. | Two rows named TEST Scope Private: one added by TEST Lead (**private**, in GodsEye 1), one added by TEST CEO (company, in GodsEye 0). C’s row is **still private**. |
| Z6.4 | C | Ask Z5.3 as C. | hit (C’s GodsEye copy is still there). |
| Z6.5 | A | On A’s own TEST Scope Private row, More → **Remove**. Confirm. | A’s row is gone. |
| Z6.6 | — | Run Q1. | One row TEST Scope Private (added by TEST Lead, private, in GodsEye 1). |
| Z6.7 | C | Ask Z5.3 as C. | hit. |

### Z7. Regression

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z7.1 | A | In Docs, click the tabs **Company** and **Your teams**. Type "Scope" in **Search docs**. | The lists filter. Each TEST Scope file shows once. |
| Z7.2 | A | Add F6 (folder), Access **Everyone**. Click the folder row. | The folder opens and lists its content (empty is OK: "This folder is empty."). Click "All docs" to go back. |
| Z7.3 | C | Ask GodsEye: "What tasks are open in TEST Engineering?" | A normal answer from tasks. No error. Record the seconds. |

### Z8. A workspace that does not exist (N9)

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z8.1 | A | Open the browser console. Load `http://localhost:3000/workspace/00000000-0000-0000-0000-000000000000`. | The app goes to the workspace list. A has one workspace, so TEST Company opens by itself. No empty dashboard. Record the seconds. |
| Z8.2 | A | Read the console. | No "Error setting active workspace: {}" and no "Failed to set active workspace from URL param: {}". |
| Z8.3 | A | Press the browser Back button once. | The browser does not go back to the `00000000-…` address (it was replaced). |

### Z9. Clean up

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z9.1 | A | Remove A’s links: TEST Scope Company, TEST Scope Sales, TEST Scope Narrow, TEST Scope Folder (More → Remove, confirm). | All 4 are gone. |
| Z9.2 | C | Remove C’s link TEST Scope Private. | It is gone. |
| Z9.3 | — | Run Q1, and the query below. | Q1: 0 rows. The query below: 0. |
| Z9.4 | User | **Follow section 1.** Write: "Action needed: Z9.4. The test is done. You can delete the 6 TEST Scope items (F1 to F6) from your Google Drive." Do not wait for an answer. | — |

```sql
select count(*) as godseye_copies_left
from ai_documents
where workspace_id = '[WS]' and document_name like 'TEST Scope%';
```

---

## 5. Notes for the test

- The row actions (Open, GodsEye, More) show when the mouse is over the row. This is intended.
- A Google Doc can take up to about 20 seconds for "Reading…" to become "In GodsEye". More than 30 seconds is Slow; record it.
- "Already in Docs, added by …" may show a short name (for example the first part of an email). This is not a failure.
- GodsEye can only read files shared as "Anyone with the link". F5 is restricted on purpose.
- If GodsEye gives a miss where a hit is expected, ask once more with "Search the documents:" in front of the question. Record both answers.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: if scope is respected (the most important result), if Open works, the most important open problem, and the counts (Pass / Fail / Unverified / Pending).
2. **Results by fix.**

   | Fix | Result (Fixed / Partly fixed / Not fixed / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **GodsEye answer table.** One row for each question asked:

   | Step | Account | Question | Expected (hit / miss) | Actual | Code word in answer | Sources shown | Seconds |
   |---|---|---|---|---|---|---|---|

4. **Database results.** The Q1 result after Z3.7, Z4.7, Z5.13, Z5.16, Z6.3, Z6.6 and Z9.3, and the result of Z1.5.
5. **Labels and hover texts.** Each label and its hover text as seen (Z1.2, Z2.1, Z3.1–Z3.3, Z4.3).
6. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
7. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
8. **Full step record.** One row for each step of Z0 to Z9:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens, passwords or the Drive links.
