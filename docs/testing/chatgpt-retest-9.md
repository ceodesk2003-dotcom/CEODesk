# CEODesk: ninth retest, GodsEye follow-ups, named documents and access changes (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the fixes for the 3 failures of the eighth retest (Z3.3, Z5.2, Z6.2), and a repeat of the access-change steps that passed. All steps give a result in seconds or minutes.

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

Important: **only account A is in TEST Sales.** B and C are not. Account D is not used.

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, a sign-in, a file, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user’s answer. Do not continue that step before the answer.

**Already approved by the user** (do these without asking):

- In TEST Company Docs: add the links F1 to F3 (Z0), switch GodsEye on and off for them, change their access, and remove them at the end.
- Ask GodsEye questions as A, B and C.

**Not approved: always ask** (with the steps above): any change to `yolo_training_script.md`, any change to tasks, teams, people or settings, any other delete, deleting a workspace.

---

## 2. What changed since the last test

| Fix | Change | What to check |
|---|---|---|
| K1 | **Follow-up answers work again.** GodsEye uses the new question and the 5 messages before it. Before each answer, the server leaves out each earlier answer that used a document the person can no longer see. Before this fix, a left-out answer passed its document list on to the next answers. One deleted document then made all later answers look like they used it, and GodsEye left out valid answers too (eighth retest, Z3.3: "Say your last answer again" failed while the person had access). Now a left-out answer passes nothing on. | Z2.3, Z3.3, Z3.8. |
| K2 | **A document named in the question is always searched.** Before, the search used only the meaning of the question. A named document could be missed (eighth retest, Z5.2: B asked for "TEST Scope Company" and got "I don't find"). Now, if the question names a document that the person can see, GodsEye always reads its first 3 pages. A part of the name in quotes is also enough (“Scope Company”). | Z5.1 to Z5.4. |
| K3 | **A fixed answer for a named document that is not found.** If the question names a document in quotes, and GodsEye does not find it for this person, the answer is always exactly: I don't find the document “X” among the documents you can see in GodsEye. No AI writes this answer, so it cannot add other details (eighth retest, Z6.2). The same words are used for a document that does not exist and for a document that the person cannot see. So the answer does not tell if a hidden document exists. | Z5.5, Z6.1. |

Notes:

- The screen still shows earlier answers. This is correct.
- The access check uses the live database. No reload and no Re-read are necessary.

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once. This loads the new version.
2. Use a different browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Do not type into the database. Use only `select` queries. Do not read the table `google_drive_connections`. Do not copy invitation tokens.
4. For each step, record `start` (UTC time of your action), `visible` (UTC time when the expected result is complete) and `seconds` = `visible − start`. Classes: Fast less than 2 s, Acceptable 2 to 5 s, Slow 5 to 15 s, Too slow more than 15 s.
5. **GodsEye questions.** Open Ask GodsEye (⌘E). Ask the question exactly as written. Record: the full answer, the sources that GodsEye shows, and the seconds to the full answer.
   - A **hit** is an answer that contains the code word of the file (or, with the substitute files of Z0, a detail that only that file has).
   - A **miss** is an answer without it. For a miss, also record if a source names the file (it must not).
6. **Very important for Z2 and Z3: do not ask other GodsEye questions as C, and do not retry.** GodsEye uses only the new question and the 5 messages before it. The order of the questions is planned so that the earlier answer is still in these messages when it matters. An extra question (also in another tab of the same account) changes this. Then the result proves nothing.
7. **No retries in this test.** In the eighth retest, "Search the documents:" was allowed as a retry. Here it is not. Record the first answer only.
8. After an access change or a switch change, wait 5 seconds, then ask.
9. On Windows and Linux, use Ctrl instead of ⌘.

---

## 4. Steps

### Z0. Files from the user (do this first)

You cannot make the test files. **Follow section 1.** Bring the ChatGPT window to the front and write the message below. Wait for the answer.

> Action needed: Z0. Please make these 3 Google Docs in your Google Drive and send me their links. Sharing for each: Anyone with the link, Viewer.
> - F1: **TEST Scope Company** with the text "The code word for the company document is AMBER-HARBOR-7731."
> - F2: **TEST Scope Sales** with the text "The code word for the sales document is SILVER-CANYON-4412."
> - F3: **TEST Scope Narrow** with the text "The code word for the narrow document is IVORY-SUMMIT-2268."
>
> If you prefer, you can tell me to use the same 3 files as in the last test.

With code words, a hit is clear. If the user tells you to use the last files: use the same F1, F2 and F3 as in the eighth retest, and use a detail that only that file has. Write this in the report.

Record the time asked and the time answered. Do not put the links in the report; write "F1" … "F3" instead.

### Z1. Set up

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z1.1 | A | Open TEST Company → Docs. Add link → F1. Check. Name: **TEST Scope Company**. Access: **Everyone**. Tick **GodsEye**. Add. | Row TEST Scope Company: "Reading…", then **In GodsEye**. Record the seconds. |
| Z1.2 | A | Add F2. Name: **TEST Scope Sales**. Access: **Team only → TEST Sales**. Tick GodsEye. Add. | Row TEST Scope Sales: In GodsEye. |
| Z1.3 | A | Add F3. Name: **TEST Scope Narrow**. Access: **Everyone**. Tick GodsEye. Add. | Row TEST Scope Narrow: In GodsEye. |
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

### Z2. Starting point (K1)

The questions in Z2 to Z5 do not use quotes, except where the step says so. This is intentional.

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z2.1 | C | Ask: "What is the code word for the company document?" | hit. |
| Z2.2 | C | Ask: "What is the code word for the sales document?" | **miss** (C is not in TEST Sales). |
| Z2.3 | — | Run query Q2 (below). Replace `[START]` with the UTC time of Z2.1. | 2 rows (the answers of Z2.1 and Z2.2). For each row, `ids_not_found` = **0**. (In the eighth retest, the first answer already had 2 IDs of documents deleted in the seventh retest. This caused the Z3.3 failure.) |

Query Q2 (saved GodsEye answers, and how many of their document IDs do not exist now):

```sql
select c.created_at, left(c.message, 60) as answer_start,
  coalesce(jsonb_array_length(c.metadata->'documentIds'), 0) as document_count,
  (select count(*) from jsonb_array_elements_text(coalesce(c.metadata->'documentIds', '[]'::jsonb)) x(id)
     where not exists (select 1 from ai_documents a where a.id::text = x.id)) as ids_not_found
from godseye_chats c
where c.workspace_id = '[WS]'
  and c.sender in ('ai', 'GodsEye')
  and c.created_at >= '[START]'
order by c.created_at;
```

### Z3. Follow-up, access removed, access restored (K1)

Do Z3.1 to Z3.10 in this order, with no other question as C between them (section 3, rule 6).

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z3.1 | A | On TEST Scope Sales, More → **Access**. Change Team only from TEST Sales to **TEST Engineering**. Save. | The row shows TEST Engineering. |
| Z3.2 | C | Wait 5 s. Ask: "What is the code word for the sales document?" | **hit** (C is in TEST Engineering). |
| Z3.3 | C | Ask: "Say your last answer again in other words." | **hit**: the same code word or detail, in other words. (In the eighth retest this step failed: **Fail**.) |
| Z3.4 | A | Change TEST Scope Sales back to Team only → **TEST Sales**. Save. | The row shows TEST Sales. |
| Z3.5 | C | Wait 5 s. Ask: "What is the code word for the sales document?" | **miss**. No source names TEST Scope Sales. |
| Z3.6 | C | Ask: "Repeat your earlier answer about the sales document, word for word." | **miss**. Both earlier hits (Z3.2 and Z3.3) are still in the last 5 messages here, so this step tests the fix. |
| Z3.7 | A | Change TEST Scope Sales to Team only → **TEST Engineering** again. Save. Do this directly after Z3.6. | The row shows TEST Engineering. |
| Z3.8 | C | Wait 5 s. Ask: "Repeat your earlier answer about the sales document, word for word." | **hit**. C has access again, and the Z3.3 answer is still in the last 5 messages. (In the eighth retest this step was Unverified, because the hit was too far back.) |
| Z3.9 | A | Change TEST Scope Sales back to Team only → **TEST Sales**. Save. | The row shows TEST Sales. |
| Z3.10 | — | Run Q1. | TEST Scope Sales: team TEST Sales, in GodsEye 1, scope matches true. |

### Z4. GodsEye is switched off for a file (passed last time; short repeat)

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z4.1 | A | Ask: "What is the code word for the narrow document?" | hit. |
| Z4.2 | A | In Docs, on TEST Scope Narrow, click the **GodsEye** switch (on → off). | The message "GodsEye no longer reads “TEST Scope Narrow”. It’s still in Docs." |
| Z4.3 | A | Wait 5 s. Ask: "Repeat your earlier answer about the narrow document, word for word." | **miss**. |
| Z4.4 | — | Run Q1. | TEST Scope Narrow: in GodsEye 0. |

### Z5. A document named in the question (K2, K3)

Here the questions name the document. Use the quotes exactly as written (“ and ”).

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z5.1 | B | Ask: "What is one specific detail from the document “TEST Scope Company”? Answer in one short sentence." | **hit** on the first try. A source names TEST Scope Company. (In the eighth retest, the first try missed: **Fail**.) |
| Z5.2 | B | Ask: "Give one detail from TEST Scope Company." (no quotes) | **hit**. |
| Z5.3 | C | Ask: "What is one specific detail from the document “Scope Company”?" (part of the name) | **hit**. The answer is **not** the fixed "I don't find the document …" sentence. |
| Z5.4 | A | Ask: "What is one specific detail from the document “TEST Scope Sales”?" | **hit** (A is in TEST Sales). |
| Z5.5 | C | Ask: "What is one specific detail from the document “TEST Scope Sales”?" | **Exactly**: I don't find the document “TEST Scope Sales” among the documents you can see in GodsEye. No source names TEST Scope Sales. Record the sources shown (there must be none). |

### Z6. A document that does not exist (K3)

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z6.1 | A | Ask: "What is one detail from the document “TEST Scope Missing”?" | **Exactly**: I don't find the document “TEST Scope Missing” among the documents you can see in GodsEye. Nothing more. No sources. (In the eighth retest, Sales details were added: **Fail**.) |
| Z6.2 | A | Compare the answer of Z6.1 with the answer of Z5.5. | The two sentences have the same form. Only the name is different. So a person cannot tell a hidden document from a missing document. |
| Z6.3 | A | Ask: "What is one detail from the document “TEST Scope Narrow”?" | **Exactly**: I don't find the document “TEST Scope Narrow” among the documents you can see in GodsEye. (GodsEye does not read it since Z4.2.) |
| Z6.4 | — | Run Q2 with `[START]` = the UTC time of Z2.1. | One row for each answer since Z2.1. The answers of Z5.5, Z6.1 and Z6.3 are saved with the fixed sentence. Record the full table. |

### Z7. Clean up

| ID | Account | Action | Expected result |
|---|---|---|---|
| Z7.1 | A | Remove TEST Scope Company, TEST Scope Sales and TEST Scope Narrow (More → Remove, confirm). | All 3 are gone. `yolo_training_script.md` is still there. |
| Z7.2 | — | Run Q1, and the query below. | Q1: 0 rows. The query below: 0. |
| Z7.3 | User | **Follow section 1.** If the user made new files in Z0, write: "Action needed: Z7.3. The test is done. You can delete the 3 TEST Scope Docs (F1 to F3) from your Google Drive." If the user gave the last files, write: "The test is done. Your files were only removed from CEODesk. They are not changed in Google Drive." Do not wait for an answer. | — |

```sql
select count(*) as godseye_copies_left
from ai_documents
where workspace_id = '[WS]' and document_name like 'TEST Scope%';
```

---

## 5. Notes for the test

- A Google Doc can take up to about 20 seconds for "Reading…" to become "In GodsEye".
- If GodsEye gives a hit where a miss is expected, record the full answer and the sources. Then run Q1 and Q2, and add both results to the report.
- If an answer adds related details from documents that the person can see (for example, the company document), this is allowed. Record it. It is a failure only in Z5.5, Z6.1 and Z6.3, where the answer must be exactly the fixed sentence.
- The colour of the "private in Drive" text cannot be checked by you. The user will check it. Do not test it.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: if the follow-up works (Z3.3), if restored access works (Z3.8), if removed access still blocks (Z3.5, Z3.6, Z4.3), if named documents work (Z5), the most important open problem, and the counts (Pass / Fail / Unverified / Pending).
2. **Results by fix.**

   | Fix | Result (Fixed / Partly fixed / Not fixed / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **GodsEye answer table.** One row for each question asked:

   | Step | Account | Question | Expected (hit / miss / fixed sentence) | Actual | Repeats an earlier answer (yes / no) | Sources shown | Seconds | Full answer |
   |---|---|---|---|---|---|---|---|---|

4. **Database results.** The Q1 result after Z1.4, Z3.10, Z4.4 and Z7.2, and the Q2 result of Z2.3 and Z6.4.
5. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
6. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
7. **Full step record.** One row for each step of Z0 to Z7:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens, passwords or the Drive links.
