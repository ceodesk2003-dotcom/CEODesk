# CEODesk: full application test (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: all functions that give a result in seconds or minutes. Do not do tests that need one or more days.

---

## 0. Your task

1. Test the CEODesk web application from the start (new account) to the end (workspace deletion).
2. Use the real user interface in a web browser for each action.
3. Use the Supabase database only to **read** and examine data. Do not change data in the database.
4. Record the time of each step.
5. For each step, write what the result shows (the "inference").
6. At the end, write one report in the format of section 9.

Do the phases in the given order. Later phases use data from earlier phases.

---

## 1. Data that the user gives you before the test

Get these items from the user. Do not start without them.

| Item | Value |
|---|---|
| App URL | `[APP_URL]` (example: `http://localhost:3000`) |
| Supabase project ID | `bhpxltmaisvrbvyorvqu` |
| Google account A (owner, CEO) | `[EMAIL_A]` |
| Google account B (admin) | `[EMAIL_B]` |
| Google account C (team lead) | `[EMAIL_C]` |
| Google account D (member) | `[EMAIL_D]` |
| One small PDF file (1 to 5 pages, text) | `[PDF_FILE]` |

**Important:**
- The app has sign-in with Google only. There is no password sign-in. Each person needs a real Google account.
- Use a different browser profile (or a private window) for each account. Keep account A and one other account open at the same time when a step says "two sessions".
- The database is empty at the start. There are no users and no workspaces.

---

## 2. Rules

### 2.1 General rules
1. Do one action at a time. Wait for the result before the next action.
2. Use only the words and buttons that you see on the screen. If the screen is different from this document, record the difference. Do not guess.
3. If a step fails, record the failure, take a screenshot, and continue with the next step. Do not stop the full test for one failure.
4. Do not send more than 40 questions to GodsEye in one hour for one account. The limit is 60 per hour.
5. Put the text `TEST` in the names of the things that you create.

### 2.2 Database rules (Supabase)
1. Use only `select` queries.
2. Do not use `insert`, `update`, `delete`, `alter`, `drop` or `truncate`.
3. Do not read the table `google_drive_connections`. It contains access tokens.
4. Do not copy invitation tokens into the report. Write `[token]` instead.
5. If a query gives an error, record the error and continue.

---

## 3. How to record time

### 3.1 Times for each step
For each step, record:

| Field | How to get it |
|---|---|
| `start` | The clock time (UTC, to the second) when you click or press the key. |
| `visible` | The clock time when the result is fully visible on the screen. |
| `ui_seconds` | `visible − start`, in seconds. |
| `db_time` | If the step makes a database row: the `created_at` (or `updated_at`) of that row. |
| `server_seconds` | If there is a `db_time`: `db_time − start`, in seconds. |

Get the database clock with this query at the start of the test, and compare it with your clock:

```sql
select now() as database_utc;
```

Record the difference between the two clocks. Correct all `server_seconds` values with this difference.

### 3.2 Speed classes
Give each step one class from its `ui_seconds`:

| Class | `ui_seconds` |
|---|---|
| Fast | less than 1 |
| Acceptable | 1 to 3 |
| Slow | 3 to 10 |
| Too slow | more than 10 |

GodsEye answers are an exception. For GodsEye: less than 10 is Fast, 10 to 20 is Acceptable, 20 to 40 is Slow, more than 40 is Too slow.

### 3.3 AI inference data (GodsEye)
After each GodsEye question, run this query. Replace `[WS]` with the workspace ID and `[START]` with the `start` time of the question:

```sql
select operation_type, model_name, input_tokens, created_at
from ai_usage_logs
where workspace_id = '[WS]' and created_at >= '[START]'
order by created_at;
```

Record:
- `answer_seconds`: time from send to the visible answer.
- `chat_answer` rows: the input tokens of the answer.
- `memory_embed` rows: the AI memory work done before the answer (this can be 0 rows).
- `query_embed` rows: the question fingerprint.

---

## 4. Result record (one row for each step)

Use this table for each step:

| ID | Account | Action | Expected result | Actual result | Pass / Fail | start | visible | ui_seconds | server_seconds | Class | Inference |
|---|---|---|---|---|---|---|---|---|---|---|---|

**Inference:** one or two sentences. Say what the result shows about the app. Examples:
- "The task appears in the second session in 1 s without a reload. Realtime updates for tasks operate."
- "The member can open the URL of the People page, but the page shows nothing. The access rule operates in the UI. The database query in step X also returns 0 rows, so the rule also operates in the database."

---

## 5. Useful database queries

After phase P2, get the workspace ID:

```sql
select id, name, created_at from workspaces order by created_at;
```

People and roles:

```sql
select p.email, m.role, m.job_title, m.created_at
from workspace_members m join profiles p on p.id = m.user_id
where m.workspace_id = '[WS]' order by m.created_at;
```

Teams and team members:

```sql
select d.name as team, p.email, dm.is_lead
from department_members dm
join departments d on d.id = dm.department_id
join profiles p on p.id = dm.user_id
where dm.workspace_id = '[WS]' order by d.name, p.email;
```

Tasks:

```sql
select issue_key, issue_type, title, status, priority, severity, due_date, completed_at, created_at, updated_at
from issues where workspace_id = '[WS]' order by created_at;
```

Status history:

```sql
select i.issue_key, e.from_status, e.to_status, e.created_at
from issue_status_events e join issues i on i.id = e.issue_id
where e.workspace_id = '[WS]' order by e.created_at;
```

Notifications for one person:

```sql
select n.type, n.title, n.is_read, n.created_at
from notifications n join profiles p on p.id = n.user_id
where n.workspace_id = '[WS]' and p.email = '[EMAIL]' order by n.created_at;
```

AI memory waiting list and memory pieces:

```sql
select status, operation, count(*) from ai_index_queue where workspace_id = '[WS]' group by 1, 2;
select source_type, count(*), max(updated_at) from ai_memory_chunks where workspace_id = '[WS]' group by 1;
```

---

## 6. Test phases

### P1. Public pages (no account)

| ID | Action | Expected result |
|---|---|---|
| P1.1 | Open `[APP_URL]/`. | The landing page opens. It has the buttons "Get started" and "Sign in". The page does not show the word "data". |
| P1.2 | Click "Sign in". | The sign-in page opens. It shows "Continue with Google". There is no password field. |
| P1.3 | Open `[APP_URL]/this-page-does-not-exist`. | A "not found" page opens. The app does not crash. |
| P1.4 | Open `[APP_URL]/dashboard` without an account. | The app sends you to the sign-in page. |
| P1.5 | Open `[APP_URL]/auth/signup?token=abc`. | The app shows "This invitation link is not valid. Ask for a new invite." (or a similar message about an invalid invitation). |

### P2. First account and first workspace (account A)

| ID | Action | Expected result |
|---|---|---|
| P2.1 | Click "Get started" or "Sign in". Click "Continue with Google". Sign in with account A. | Google sign-in completes. The app shows "Set up your profile" with the fields "Name" and "Title". |
| P2.2 | Type a name and the title `CEO`. Click "Continue". | The app shows "Create a workspace" with the field "Company name". |
| P2.3 | Type `TEST Company`. Click "Create workspace". | The app opens the workspace. The left navigation shows Home, Notifications, Tasks, Teams, Projects, Channels, Reports, Docs, Ask GodsEye. |
| P2.4 | Run the "workspaces" and "people and roles" queries. | 1 workspace. Account A has the role `ceo`. Record the workspace ID as `[WS]`. |
| P2.5 | Sign out (name menu → "Sign out" → confirm). Sign in again with account A. | The app opens the workspace directly. The app does **not** show the "Choose a workspace" page, because A has only one workspace. |

### P3. Shell and navigation (account A)

| ID | Action | Expected result |
|---|---|---|
| P3.1 | Click each item in the left navigation, one at a time. | Each page opens. The full browser page does not reload (no white flash; the navigation stays). The address bar changes to `?view=...`. |
| P3.2 | Click the browser Back button 3 times. | The app goes back to the previous pages in the correct order. |
| P3.3 | Press F5 (reload) on the Reports page. | After the reload, the Reports page opens again (not Home). |
| P3.4 | Press ⌘K (Mac) or Ctrl+K (Windows). | The search box opens with the text "Go to or do…". Type `Reports` and press Enter. The Reports page opens. |
| P3.5 | Press ⌘/ or Ctrl+/. | The keyboard shortcuts list opens. Record all shortcuts in the list. |
| P3.6 | Test each shortcut: ⌘O Home, ⌘U Notifications, ⌘I Tasks, ⌘G Teams, ⌘P Projects, ⌘J Reports, ⌘D Docs, ⌘E Ask GodsEye, ⌘A new task, ⌘B "Report an error" (a new Error task). Use Ctrl on Windows. | Each shortcut opens the correct page or window. Record each shortcut that the browser takes instead of the app (example: the browser opens "print" or "bookmark"). |
| P3.7 | Click in a text field. Press ⌘A or Ctrl+A. | The text in the field is selected. The "new task" window does not open. |
| P3.8 | Open the name menu. | It shows People, Invite people, Search, Keyboard shortcuts, Switch workspace, Report a bug (if available), Sign out. |
| P3.9 | Visit Home, then Reports, then Home again within 1 minute. | The second visit to Home shows the content immediately, with no loading skeleton. |

### P4. Teams and projects (account A)

| ID | Action | Expected result |
|---|---|---|
| P4.1 | In the navigation, at Teams, click "New team". Type `TEST Engineering`. Click "Create Team". | The team appears under Teams in the navigation. |
| P4.2 | Make a second team: `TEST Sales`. | The second team appears. |
| P4.3 | Open `TEST Engineering`. | The team page has the tabs Tasks, Projects, Channel, People. |
| P4.4 | Open Projects. Click "New project". Type the name `TEST Mobile App`, a description, choose the team `TEST Engineering`. Click "Create project". | The project appears in the list and in the navigation under Projects. |
| P4.5 | Make a project `TEST Sales Pipeline` in team `TEST Sales`. | The project appears. |
| P4.6 | Run the "teams and team members" query and a query on `projects`. | 2 teams, 2 projects, all in `[WS]`. |

### P5. Invitations and new members

Make 3 invitations from account A. Use the invite links (not email), because email can be off.

| ID | Action | Expected result |
|---|---|---|
| P5.1 | Name menu → "Invite people". | The "Invite people" window opens. Record the role options. Account A (CEO) must see: member, lead, admin, ceo (the labels can be different). |
| P5.2 | Add a row: `[EMAIL_B]`, role admin, position `Operations`, no team. | — |
| P5.3 | Add a row: `[EMAIL_C]`, role lead, position `Tech Lead`, team `TEST Engineering`. | — |
| P5.4 | Add a row: `[EMAIL_D]`, role member, position `Developer`, team `TEST Engineering`. Click "Send 3 invites". | The window shows "Invite links (3)" and "Copy all links". Record if the app says the email was sent or that email is off. |
| P5.5 | Run: `select email, role, status, department_ids, lead_department_ids, expires_at from workspace_invitations where workspace_id='[WS]';` | 3 rows with status `pending`. C has `TEST Engineering` as a lead team. |
| P5.5b | In a new browser profile, open the invite link of C, but sign in with account D. | The app does not accept. It shows "This invitation was sent to `[EMAIL_C]`. Sign in with that Google account to accept it." Sign out of D after this step. |
| P5.6 | In a new browser profile, open the invite link of B. Click "Accept and continue with Google". Sign in with account B. | The app shows "Set up your profile". The Title field is filled from the invitation and you cannot change it ("Set by your invitation."). |
| P5.7 | Complete the profile. | B goes into `TEST Company` directly. |
| P5.8 | Do P5.6 and P5.7 for C and for D. | C and D go into the workspace. |
| P5.9 | As account D, open the invite link of D again, after it was used. | The app does not add D again. It shows "This invitation has already been accepted. Ask for a new invite." (or very similar text). |
| P5.10 | Run the "people and roles" and "teams and team members" queries. | B = admin. C = member role, and lead of `TEST Engineering`. D = member of `TEST Engineering`. Invitations now have status `accepted`. |
| P5.11 | As account A, make a 4th invitation to any test address, then revoke it on the People page ("Revoke invitation"). | The invitation status changes to `revoked` in the UI and in the database. |

### P6. Access by role (what each person can see)

| ID | Account | Action | Expected result |
|---|---|---|---|
| P6.1 | D (member) | Look at the navigation. | No "Ask GodsEye". Teams shows only `TEST Engineering`. No `TEST Sales`. |
| P6.2 | D | Open `[APP_URL]/workspace/[WS]?view=godseye`. | The GodsEye page does not give answers to D. If D can send a question, the answer must be the message "GodsEye is available to the master admin, CEO, admins and team leads." |
| P6.3 | D | Open `?view=team` (People). | D cannot manage people. Record what the page shows. |
| P6.4 | C (lead) | Look at the navigation. | "Ask GodsEye" is visible. Teams shows `TEST Engineering` only. |
| P6.5 | C | Name menu → "Invite people". | Role options: member only. A team is required. |
| P6.6 | B (admin) | Look at the navigation and People. | B sees both teams. Invite role options: member and lead (not admin, not ceo). |
| P6.7 | A | Open People. | A sees "Delete workspace". B must not see "Delete workspace". |

### P7. Tasks, errors and todos

Use two sessions: account A and account D. Keep both on the Tasks page.

| ID | Account | Action | Expected result |
|---|---|---|---|
| P7.1 | A | Press ⌘A (or click the new task button). Choose "Task". Title `TEST Build login screen`. Owner: D. Team: `TEST Engineering`. Project: `TEST Mobile App`. Priority: high. Click "Create task". | The task appears with the key `CEO-101`. |
| P7.2 | D | Look at the Tasks page. Do not reload. | The task appears in D's list without a reload. Record the delay in seconds. D gets a notification (type `issue_assigned`). |
| P7.3 | A | New → "Error". Title `TEST App crashes on save`. Add an error message. Severity: critical. Team: `TEST Engineering`. Click "Report error". | Key `ERR-102`. (The number continues from the task number.) |
| P7.4 | A | New → "Todo". Title `TEST Call the bank`. Click "Add todo". | A key that starts with `CEO-`. |
| P7.5 | A | Make a task in `TEST Sales`: `TEST Sales deck`. | Key `CEO-104` (or the next number). |
| P7.6 | D | Look for `TEST Sales deck`. | D does **not** see it. |
| P7.7 | D | Run the tasks query (you are the tester, so you see all rows). Compare with D's screen. | D's screen shows only the tasks of `TEST Engineering` and tasks for D. |
| P7.8 | D | Open `CEO-101`. Change the status: Pending → In Progress → In Review → Finished. | Each change is saved. The "Status history" query shows 3 or more events. `completed_at` is set when the status is Finished. |
| P7.9 | D | Change the status of `CEO-101` back to In Progress. | `completed_at` becomes empty again. |
| P7.10 | A | Open `CEO-101`. Set the Due date to today. | The date is saved (check `due_date`). |
| P7.11 | A | In the task panel, write a comment that mentions D with `@`. Send it. | D gets a notification (`mention` or `issue_comment`). The comment appears for D without a reload. |
| P7.12 | D | Reply to A's comment. | A gets a `reply` notification. The reply shows the quoted comment. |
| P7.13 | D | Edit your own comment within 5 minutes. | The comment changes and shows an "edited" mark. |
| P7.14 | D | Open task `CEO-101` (A made it). Look for "Delete task". | Only the person who made a task can delete it. D does not see "Delete task" on `CEO-101`. |
| P7.14b | B | Open task `CEO-101`. Look for "Delete task". | B (admin) also does not see "Delete task", because A made the task. Record this as a design observation, not a failure. |
| P7.15 | A | Delete `TEST Call the bank` ("Delete task"). | The task disappears for A and also for D (if visible), without a reload. |
| P7.16 | A | Two sessions (A and B): both make one task at the same second. | Each task gets a different key. No error. |

### P8. Channels and chat

Use two sessions: A and C. Both open `TEST Engineering` → Channel.

| ID | Account | Action | Expected result |
|---|---|---|---|
| P8.1 | A | Type a message and press Enter. | The message appears once for A. It appears for C within a few seconds, without a reload. Record the delay. |
| P8.2 | C | Point at A's message, click "Reply", and send a reply. | The reply shows the quoted message. A gets a `reply` notification. |
| P8.3 | A | Write a message with `@` and choose C. | C gets a `mention` notification. |
| P8.4 | A | Write a message with `#` and choose `CEO-101`. | The message has a link to the task. Clicking the link opens the task. |
| P8.5 | A | Edit your message within 5 minutes. | The message changes and shows "edited" for both sessions. |
| P8.6 | A | Delete a message. | It disappears for both sessions. A reply to it shows "Replying to a message that was removed". |
| P8.7 | D | Open `TEST Engineering` → Channel. | D sees the same messages. |
| P8.8 | D | Look for the channel of `TEST Sales` (Channels page). | D does not see the `TEST Sales` channel. |
| P8.9 | A | Open the Channels page. | A sees the channels of both teams and of the projects. |
| P8.10 | A | Wait more than 5 minutes after a message. Look for the edit option on it. | The edit option is not available after 5 minutes. (Optional: do this step while you do other steps.) |

Do not test "Show earlier messages". It needs more than 200 messages.

### P9. End-of-day reports

| ID | Account | Action | Expected result |
|---|---|---|---|
| P9.1 | D | Open Reports. Fill "What you finished" (2 lines), "Next", leave "Anything in your way" empty. Mood: "On track". Click "Send update". | The app shows "You sent today’s update." and "Edit it". The report appears in today's list. |
| P9.2 | C | Send an update with mood "At risk" and text in "Anything in your way". | A and B get a notification (type `eod_alert`) within a few seconds. |
| P9.3 | A | Look at Reports. Do not reload. | The reports of C and D appear without a reload. |
| P9.4 | D | Click "Edit it". Change the text. Click "Save update". | The report changes. There is still only 1 report for D for today (check `eod_reports`). |
| P9.5 | A | Look at Reports. | `CEO-101` appears as a finished task for today only if its status is Finished now. (It was moved back in P7.9. Set it to Finished again and check that it appears without a reload.) |
| P9.6 | D | Delete your report, then send it again. | The report disappears, then appears again. |
| P9.7 | Tester | Check `eod_reports.report_date`. | The date is today's date in the user's time zone (default Asia/Kolkata), not the UTC date. Write down both dates. |

### P10. Notifications

| ID | Account | Action | Expected result |
|---|---|---|---|
| P10.1 | D | Look at the number next to Notifications. | The number is equal to the unread rows in the notifications query for D. |
| P10.2 | D | Open Notifications. Click one notification about a task. | The task opens. |
| P10.3 | A | Click the `eod_alert` notification. | The Reports page opens and points to C's report. |
| P10.4 | D | Read all notifications. | The number disappears. `is_read` is true in the database. |

### P11. Home

| ID | Account | Action | Expected result |
|---|---|---|---|
| P11.1 | A | Open Home. | Home shows the sections for the last day, "Needs you" and "Today". There is no nightly briefing yet (it is made at 00:30 IST). The page must not show an error. |
| P11.2 | A | Read "Needs you". | It shows the critical error `ERR-102`, C's "At risk" report, and the task due today, if A can act on them. Each row opens the correct item. |
| P11.3 | D | Open Home. | D sees only D's own work and team work. D does not see `TEST Sales` items. |
| P11.4 | A | Use the "Ask GodsEye" line on Home (if visible). | An answer appears on Home. "Continue in GodsEye" opens the full GodsEye page. |

### P12. GodsEye (AI) and AI memory

Do these steps as account A unless the step says another account. Record the AI inference data (section 3.3) for each question.

| ID | Account | Question or action | Expected result |
|---|---|---|---|
| P12.1 | Tester | Run the AI memory queries (section 5). | Some rows in `ai_index_queue` with status `pending` (from the chats, comments and reports). 0 rows in `ai_memory_chunks`. |
| P12.2 | A | Wait 1 minute. Then ask: `What is the status of the login screen work?` | The answer talks about `CEO-101`, its owner D and its status. It shows sources. Clicking a source opens the task. |
| P12.3 | Tester | Run the AI memory queries again. | Pending items older than 45 seconds are gone. `ai_memory_chunks` now has rows. `ai_usage_logs` has `memory_embed` rows from just before the answer. |
| P12.4 | A | Ask: `Who is at risk today and why?` | The answer names C and gives C's reason from the report. |
| P12.5 | A | Ask, with other words than the chat: (use a fact from your P8 chat messages, with different words) | The answer finds the chat message. |
| P12.6 | A | Ask: `What happened in TEST Sales?` | The answer mentions `TEST Sales deck`. |
| P12.7 | C (lead) | Ask: `What happened in TEST Sales?` | The answer does **not** show `TEST Sales` details, because C is not in that team. |
| P12.8 | A | Ask the same question 2 times. | The second answer is not much slower. Compare `answer_seconds`. |
| P12.9 | A | Paste a question with more than 4,000 characters. | The app shows: "That question is too long…". |
| P12.10 | A | Ask about something that does not exist: `What did the marketing team decide about the TV ad?` | GodsEye says it does not find this. It must not invent an answer. |
| P12.11 | A | Leave GodsEye, open Tasks, come back within 1 minute. | The conversation shows immediately, with no loading skeleton. |

### P13. Docs

**P13.A: file for GodsEye only (no Google Drive needed)**

| ID | Account | Action | Expected result |
|---|---|---|---|
| P13.1 | A | Open Docs. Click "More" (top right), then "Add a file for GodsEye only". Choose `[PDF_FILE]`. | The app shows "Adding for GodsEye…", then the file appears. |
| P13.2 | Tester | Run: `select document_name, visibility, indexing_status, total_pages, error_message, created_at, updated_at from ai_documents where workspace_id='[WS]';` | Status changes to `indexed`. Record the time from upload to `indexed` (`updated_at − created_at`). |
| P13.3 | A | Ask GodsEye a question about a fact in the PDF. | The answer uses the PDF and shows it as a source with the page number. |
| P13.4 | D | Ask (if D cannot use GodsEye, skip) or look at Docs. | D sees the document only if its visibility allows it. Record the visibility. |

**P13.B: Google Drive (optional; do only if the user agrees)**

| ID | Account | Action | Expected result |
|---|---|---|---|
| P13.5 | A | Click "Connect Google Drive". Allow the access. | The app comes back to Docs and shows that Drive is connected. |
| P13.6 | A | Click "More" → "Upload a file to Drive". Choose a small file. | The file appears in the list. |
| P13.7 | A | Click "Add a link". Paste a link to a Drive file that is shared. Click "Add to Docs". | The file appears in the list. |
| P13.8 | A | Remove a linked file. | It disappears from the list. Its row in `ai_documents` (if any) is removed. |

### P14. People and team management

| ID | Account | Action | Expected result |
|---|---|---|---|
| P14.1 | A | Team `TEST Engineering` → People → "Add people". Add B. | B is now in the team (`team_added` notification for B). |
| P14.2 | A | Click "Make lead" for D. Then click "Remove as lead". | The label changes each time. `department_members.is_lead` changes. |
| P14.3 | C (lead) | Try to remove D from `TEST Engineering` ("Remove from team"). | Allowed, because C leads this team. Then A adds D again. |
| P14.4 | A | People page: change B's role from admin to member. Confirm. | The role changes in the UI and in the database. B loses the "Delete workspace" and management options after a reload. Change B back to admin. |
| P14.5 | B (admin) | Try to change A's role. | Not allowed. |
| P14.6 | A | Remove D from the workspace ("Remove"). | D disappears from the list. In D's session, D loses access. |
| P14.7 | A | Invite D again and accept again (repeat P5 for D). | D comes back as a member. |

Do **not** use "Make master admin" in this test. It moves the owner rights to another account.

### P15. Bug report

| ID | Account | Action | Expected result |
|---|---|---|---|
| P15.1 | A | Name menu → "Report a bug". (Note: ⌘B is a different action. It opens "Report an error", which makes an Error task.) | A bug report form opens. Send one report with the text `TEST report from the test agent`. Record if a confirmation appears. If "Report a bug" is not in the menu, record that. |

### P16. Several workspaces, switching and deletion

| ID | Account | Action | Expected result |
|---|---|---|---|
| P16.1 | A | Name menu → "Switch workspace". | The "Choose a workspace" page opens with 1 workspace and "Create another workspace". It does **not** go back into the workspace automatically. |
| P16.2 | A | Click "Create another workspace". Make `TEST Second Company`. | The new workspace opens. |
| P16.3 | A | In `TEST Second Company`: make 1 task, send 1 chat message, ask GodsEye 1 question. | All operate. The data of `TEST Company` is not visible here. |
| P16.4 | A | Sign out. Sign in. | Now the "Choose a workspace" page opens (2 workspaces). |
| P16.5 | Tester | Get the ID of `TEST Second Company` as `[WS2]`. Run: `select (select count(*) from ai_index_queue where workspace_id='[WS2]') q, (select count(*) from ai_memory_chunks where workspace_id='[WS2]') m, (select count(*) from ai_usage_logs where workspace_id='[WS2]') u, (select count(*) from issues where workspace_id='[WS2]') i;` | Record the numbers (some are above 0). |
| P16.6 | A | Open `TEST Second Company` → People → "Delete workspace". Confirm. | The workspace is deleted. The app shows the workspace list or opens `TEST Company`. |
| P16.7 | Tester | Run the P16.5 query again. Also run: `select count(*) from workspaces where id='[WS2]';` | All numbers are 0. This shows that the AI data was removed with the workspace. |
| P16.8 | A | Sign out. Sign in. | The app opens `TEST Company` directly (only 1 workspace again). |
| P16.9 | B (admin) | Try "Delete workspace" in `TEST Company`. | Not available, or the app shows "Only the master admin or the CEO can delete this workspace." |

**Do not delete `TEST Company`.** The user wants to look at it after the test.

---

## 7. Things that you must not test (they need days)

- The nightly Home briefing text (made at 00:30 IST, from the data of the previous day).
- Tasks that become overdue on the next day.
- Invitations that expire.
- Reports and "Yesterday" lists for earlier days.
- GodsEye memory for messages older than 3 days.

---

## 8. Things to watch during all phases

Record each time that one of these occurs:
1. A page shows an error message, an empty white page, or a loading skeleton for more than 5 seconds.
2. The same item appears 2 times (example: a message that shows 2 times).
3. An item from another team is visible to a person who is not in that team.
4. A button does nothing.
5. A text is cut, overlaps other text, or is not readable.
6. The browser console shows red errors (if you can see the console). Copy the first line of each error.

---

## 9. Final report format

Write the report in this order:

1. **Summary**: number of steps, number passed, number failed, number skipped.
2. **Failures**: one row for each failed step: ID, what you did, expected, actual, screenshot name, how severe (critical / major / minor).
3. **Security and access findings**: all results of P6, P7.6, P8.8, P11.3, P12.7, P13.4, P16.9.
4. **Speed table**: all steps with `ui_seconds`, `server_seconds` and class. Put the 10 slowest steps first.
5. **GodsEye inference table**: for each question: question, `answer_seconds`, `chat_answer` input tokens, number of `memory_embed` rows, number of sources, correct (yes / no / partly), and the inference.
6. **Realtime table**: for each "without a reload" step: the delay in seconds between the two sessions.
7. **Full step record**: the table of section 4 for all steps.
8. **Recommendations**: the 5 most important problems to fix first, with the reason.
