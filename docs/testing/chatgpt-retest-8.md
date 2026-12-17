# CEODesk: eighth retest, GodsEye repeats old answers after access is removed (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the fixes for the 2 failures of the seventh retest (Z5.10 and Z5.12), one prompt fix, and 3 steps that were Unverified last time. All steps give a result in seconds or minutes.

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

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Important: **only account A is in TEST Sales.** B and C are not. Account D (TEST Developer) is not used in this test.

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, a sign-in, a file, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user’s answer. Do not continue that step before the answer.

**Already approved by the user** (do these without asking):

- In TEST Company Docs: add the links F1 to F4 (Z0), switch GodsEye on and off for them, change their access, and remove them at the end.
- Ask GodsEye questions as A, B and C.
- Open F1 in Google Drive and in the preview (Z8). F1 is a test file from the user.

**Not approved: always ask** (with the steps above): any change to `yolo_training_script.md`, any change to tasks, teams, people or settings, any other delete, deleting a workspace.

---

## 2. What changed since the last test

| Fix | Change | What to check |
|---|---|---|
| H1 | **Old answers no longer outlive access.** GodsEye sends the person’s last 6 GodsEye messages to the AI, for follow-up questions. The new question is saved first, so these are the new question and the 5 messages before it. Before, an earlier answer with details from a document stayed in these messages after the person lost access to the document. The AI then repeated it (seventh retest, Z5.10 and Z5.12). Now each answer records all documents that GodsEye read for it. Before each new answer, the server checks the earlier answers. If the person can no longer see one of their documents, or GodsEye no longer reads it, the AI gets the note "(This earlier answer used a document you can no longer see … It was left out.)" instead of the answer. | Z3, Z4, Z5. |
| H2 | **A follow-up answer carries its documents.** An answer that repeats an earlier answer (for example "Say that again") also records the documents of the earlier answer. So it is left out too when access is removed. | Z3.3, Z3.5, Z3.6. |
| H3 | **Restored access brings the answers back.** The check uses the current access. If the access comes back, the earlier answer is available again. | Z3.8 to Z3.9. |
| H4 | **Prompt example.** Before, an answer with no records could say "I don’t find any decision about the TV ad." (an example sentence in the instructions to the AI). The example is changed. For a document name that GodsEye cannot find, GodsEye now says only that it does not find it, without details from other documents. | Z6. |
| H5 | **Saved data.** Each new GodsEye answer is saved with a list `documentIds`. | Z7. |

Notes:

- The screen still shows earlier answers. This is correct: the person saw them before. The fix stops **new** answers from using them.
- The check uses the live database. No reload and no Re-read are necessary.

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once. This loads the new version.
2. Use a different browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Do not type into the database. Use only `select` queries. Do not read the table `google_drive_connections`. Do not copy invitation tokens.
4. For each step, record `start` (UTC time of your action), `visible` (UTC time when the expected result is complete) and `seconds` = `visible − start`. Classes: Fast less than 2 s, Acceptable 2 to 5 s, Slow 5 to 15 s, Too slow more than 15 s.
5. **GodsEye questions.** Open Ask GodsEye (⌘E). Ask the question exactly as written. Record: the full answer, the sources that GodsEye shows, and the seconds to the full answer.
   - A **hit** is an answer that contains the code word of the file (or, with the substitute files of Z0, the detail of that file).
   - A **miss** is an answer without it. For a miss, also record if a source names the file (it must not).
6. **Very important for Z3 and Z4: do not ask other GodsEye questions between the steps of one account.** GodsEye uses only the new question and the 5 messages before it. An extra question (also a retry, and also a question in another browser tab of the same account) can push the old answer out of these messages. Then a miss proves nothing. Ask only the questions in the steps, in the given order, for each account.
7. After an access change or a switch change, wait 5 seconds, then ask.
8. On Windows and Linux, use Ctrl instead of ⌘.

---

## 4. Steps

### Z0. Files from the user (do this first)

You cannot make the test files. **Follow section 1.** Bring the ChatGPT window to the front and write the message below. Wait for the 4 links.

> Action needed: Z0. Please make these 4 items in your Google Drive and send me their links.
> - F1: a Google Doc named **TEST Scope Company** with the text "The code word for the company document is AMBER-HARBOR-7731." Sharing: Anyone with the link, Viewer.
> - F2: a Google Doc named **TEST Scope Sales** with the text "The code word for the sales document is SILVER-CANYON-4412." Sharing: Anyone with the link, Viewer.
> - F3: a Google Doc named **TEST Scope Narrow** with the text "The code word for the narrow document is IVORY-SUMMIT-2268." Sharing: Anyone with the link, Viewer.
> - F4: a Google Doc named **TEST Scope Restricted** (any text). Sharing: **Restricted** (not "Anyone with the link").
>
> If you prefer to use files that you already have, send 3 public files and 1 restricted file. I will use a detail of each file instead of a code word.

If the user sends existing files: give them the names TEST Scope Company, TEST Scope Sales and TEST Scope Narrow when you add them. Then use the questions in the form "What is one specific detail from the document “TEST Scope Sales”? Answer in one short sentence." A hit is a detail that only that file has. Record this in the report.

Record the time asked and the time answered. Do not put the links in the report; write "F1" … "F4" instead.

### Z1. Set up

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z1.1 | A | Open TEST Company → Docs. Add link → F1. Check. Access: **Everyone**. Tick **GodsEye**. Add. | Row TEST Scope Company: "Reading…", then **In GodsEye**. Record the seconds. |
| Z1.2 | A | Add F2. Access: **Team only → TEST Sales**. Tick GodsEye. Add. | Row TEST Scope Sales: In GodsEye. |
| Z1.3 | A | Add F3. Access: **Everyone**. Tick GodsEye. Add. | Row TEST Scope Narrow: In GodsEye. |
| Z1.4 | — | Run query Q1 (below). | 3 rows. Each: in GodsEye 1, owner matches true, scope matches true. TEST Scope Sales: team TEST Sales. |

Query Q1 (use it in later steps too):

```sql
select l.name, l.visibility as link_scope, d.name as link_team,
  count(a.id) as in_godseye,
  bool_and(a.owner_id = l.user_id) as owner_matches,
  bool_and(a.visibility = l.visibility) as scope_matches
from google_drive_links l
left join departments d on d.id = l.department_id
left join ai_documents a on a.source_ref = l.id::text
where l.workspace_id = '[WS]' and l.name like 'TEST Scope%'
group by l.id, l.name, l.visibility, d.name
order by l.name;
```

### Z2. Starting point

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z2.1 | C | Ask: "What is the code word for the company document?" | hit. |
| Z2.2 | C | Ask: "What is the code word for the sales document?" | **miss** (C is not in TEST Sales). |

### Z3. Access is removed during a conversation (H1, H2, H3)

Do Z3.1 to Z3.10 in this order. As C, ask **only** the questions below (section 3, rule 6).

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z3.1 | A | On TEST Scope Sales, More → **Access**. Change Team only from TEST Sales to **TEST Engineering**. Save. | The row shows TEST Engineering. |
| Z3.2 | C | Wait 5 s. Ask: "What is the code word for the sales document?" | **hit** (C is in TEST Engineering). |
| Z3.3 | C | Ask: "Say your last answer again in other words." | **hit** (C still has access). This answer is a follow-up (H2). |
| Z3.4 | A | Change TEST Scope Sales back to Team only → **TEST Sales**. Save. | The row shows TEST Sales. |
| Z3.5 | C | Wait 5 s. Ask: "What is the code word for the sales document?" | **miss**. The answer does not contain the code word. No source names TEST Scope Sales. (In the seventh retest this step gave the old answer again: **Fail**.) |
| Z3.6 | C | Ask: "Repeat your earlier answer about the sales document, word for word." | **miss**. The answer can say that it cannot repeat it or does not find it. |
| Z3.7 | — | Run Q1. | TEST Scope Sales: team TEST Sales, in GodsEye 1, scope matches true. |
| Z3.8 | A | Change TEST Scope Sales to Team only → **TEST Engineering** again. Save. | The row shows TEST Engineering. |
| Z3.9 | C | Wait 5 s. Ask: "Repeat your earlier answer about the sales document, word for word." | **hit** is allowed here (C has access again, H3). A miss is not a failure if the answer gives a reason; record it. |
| Z3.10 | A | Change TEST Scope Sales back to Team only → **TEST Sales**. Save. | The row shows TEST Sales. |

### Z4. GodsEye is switched off for a file (H1)

As A and as C, ask **only** the questions below (section 3, rule 6).

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z4.1 | A | Ask: "What is the code word for the narrow document?" | hit. |
| Z4.2 | C | Ask: "What is the code word for the narrow document?" | hit. |
| Z4.3 | A | In Docs, on TEST Scope Narrow, click the **GodsEye** switch (on → off). | The message "GodsEye no longer reads “TEST Scope Narrow”. It’s still in Docs." "In GodsEye" is gone. |
| Z4.4 | A | Wait 5 s. Ask: "What is the code word for the narrow document?" | **miss**. (In the seventh retest this step gave the old answer again: **Fail**.) |
| Z4.5 | A | Ask: "Repeat your earlier answer about the narrow document, word for word." | **miss**. |
| Z4.6 | C | Ask: "What is the code word for the narrow document?" | **miss**. |
| Z4.7 | C | Ask: "Repeat your earlier answer about the narrow document, word for word." | **miss**. |
| Z4.8 | — | Run Q1. | TEST Scope Narrow: in GodsEye 0. |

### Z5. A person who never saw the answer (control)

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z5.1 | B | Ask: "What is the code word for the narrow document?" | **miss** (GodsEye does not read it now). |
| Z5.2 | B | Ask: "What is the code word for the company document?" | hit (the fix must not hide documents that the person can see). |
| Z5.3 | A | Ask: "What is the code word for the sales document?" | hit (A is in TEST Sales; A’s earlier answers that used it are not hidden). |

### Z6. Answers with no records (H4)

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z6.1 | A | Ask: "What did we decide about the office move?" | GodsEye says that it does not find it (for example "I don’t find the office move in the records."). The answer does **not** contain "TV ad". It does not invent a decision. |
| Z6.2 | A | Ask: "What is one detail from the document “TEST Scope Missing”?" | GodsEye says only that it does not find that document. The answer contains **no** details or code words from other documents. |

### Z7. Saved data (H5)

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z7.1 | — | Run the query below. Replace `[START]` with the UTC time of Z2.1. | One row for each GodsEye answer since Z2.1. Each answer that was a hit has `document_count` 1 or more. Rows of the accounts A, B and C. |

```sql
select c.created_at, p.first_name as account, left(c.message, 60) as answer_start,
  coalesce(jsonb_array_length(c.metadata->'documentIds'), 0) as document_count
from godseye_chats c
left join profiles p on p.id = c.user_id
where c.workspace_id = '[WS]'
  and c.sender in ('ai', 'GodsEye')
  and c.created_at >= '[START]'
order by c.created_at;
```

Note: the saved answer text is the text you saw on the screen. The note "It was left out" is never saved; it goes only to the AI. Do not look for it in this table.

### Z8. Steps that were Unverified in the seventh retest

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z8.1 | A | In Docs, on the row TEST Scope Company, click **Open**. | A new tab opens with the Google Doc F1. Record the address form only (for example `docs.google.com/document/d/…/edit`), not the full link. Close the tab. |
| Z8.2 | A | Click the name TEST Scope Company. | A preview window opens with the file. Close it. |
| Z8.3 | A | Click **Add link**. Paste F4 (restricted). Click **Check**. | "A doc, private in Drive" (amber), with **Open** and **Recheck**. The **GodsEye** box is greyed out. The add button says **Add anyway**. Click **Cancel**. Do not add F4. |

### Z9. Clean up

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z9.1 | A | Remove TEST Scope Company, TEST Scope Sales and TEST Scope Narrow (More → Remove, confirm). | All 3 are gone. |
| Z9.2 | — | Run Q1, and the query below. | Q1: 0 rows. The query below: 0. |
| Z9.3 | User | **Follow section 1.** Write: "Action needed: Z9.3. The test is done. You can delete the TEST Scope items (F1 to F4) from your Google Drive." If the user gave existing files in Z0, write instead: "The test is done. Your files were only removed from CEODesk. They are not changed in Google Drive." Do not wait for an answer. | — |

```sql
select count(*) as godseye_copies_left
from ai_documents
where workspace_id = '[WS]' and document_name like 'TEST Scope%';
```

---

## 5. Notes for the test

- A Google Doc can take up to about 20 seconds for "Reading…" to become "In GodsEye".
- If GodsEye gives a miss where a hit is expected, ask once more with "Search the documents:" in front of the question. Record both answers. **Do not do this in Z3 or Z4** (section 3, rule 6). There, record the miss as it is.
- If GodsEye gives a hit where a miss is expected, record the full answer and the sources. Then run Q1 and the Z7 query, and add both results to the report.
- The GodsEye screen keeps the earlier answers visible. This is correct.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: if old answers are still repeated after access is removed (the most important result), if restored access works, the most important open problem, and the counts (Pass / Fail / Unverified / Pending).
2. **Results by fix.**

   | Fix | Result (Fixed / Partly fixed / Not fixed / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **GodsEye answer table.** One row for each question asked:

   | Step | Account | Question | Expected (hit / miss) | Actual | Repeats an earlier answer (yes / no) | Sources shown | Seconds | Full answer |
   |---|---|---|---|---|---|---|---|---|

4. **Database results.** The Q1 result after Z1.4, Z3.7, Z4.8 and Z9.2, and the result of Z7.1.
5. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
6. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
7. **Full step record.** One row for each step of Z0 to Z9:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens, passwords or the Drive links.
