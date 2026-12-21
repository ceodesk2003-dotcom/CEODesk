# CEODesk: thirty-ninth retest, panel focus, the Inbox count and the person card (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the three things retest 38 found or could not check.
1. **Panel focus (retest 38, R7).** After **"Send for review"**, **"Send back"** or **"Approve"** in the task panel, one Escape must close the panel.
2. **Inbox count (retest 38, I3).** When a message is deleted while the other person's window is in the background, their Inbox count must be correct when they come back. It must not count the deleted message.
3. **Person card (retest 38, I5, not checked).** A @name in a chat opens a person card with a **"Message [first name]"** button.

This retest **creates one task** (RT39), **changes it**, **sends private messages**, and **writes one message in the Company channel**. The user must approve this at S0.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company |
|---|---|---|
| A | TEST CEO | Master admin (role admin), in TEST Engineering and TEST Sales |
| B | TEST Developer | Member of TEST Engineering |
| C | TEST Lead | Lead of TEST Engineering |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

In this brief:
- **D** is the test day (India time). **D+2** is two days after D.
- The app shows "To do" as **"Pending"**, "Done" as **"Finished"**, and "In review" as **"In Review"**.

If a fact changed before your test, write the new fact in the report and use it for the expected result.

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, a sign-in, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user's answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4). Do not do the steps before the answer.

**Approved at S0 (if the user says yes), and only these changes:**
- creating the task RT39 in step E1;
- the status changes, the send-back and the approval of RT39 in steps E2 to E5;
- the private messages in step C2: two messages, and the delete of one of them;
- one message in the Company channel in step P1.

If your browser asks for one more confirmation just before the delete in C2, follow section 1 again. The user approved this delete at S0.

**Not approved: always ask** (with the steps above):
- any other change, any other task or project, or a comment written by hand;
- sending a question to GodsEye;
- any other delete, or deleting a workspace (never do this);
- any change to settings or roles;
- signing in to Google Drive.

---

## 2. What changed since retest 38

| Item | What is new | Steps |
|---|---|---|
| F2 | **Task panel.** After "Send for review", "Send back" or "Approve" in the panel, the clicked button goes away. The focus now goes back to the panel, so **one Escape closes it**. | E2–E5 |
| F3 | **Inbox count.** When a window comes back to the front, the Inbox reloads its counts. A message deleted while the window was in the background is not counted. | C1–C4 |
| N2 | **"Message [first name]"** in the person card (from retest 38, not yet checked). | P1–P3 |

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use one browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860**. Record the real size.
4. Database and data rules:
   - Do not type into the database. No database queries are needed.
   - Do not read the table `google_drive_connections`.
   - Do not copy invitation tokens.
   - Never delete a workspace. If a step seems to need it, stop and ask the user.
5. Record these times for each step:
   - `start`: the UTC time of the key press or click;
   - `visible`: the UTC time when the result shows;
   - `seconds` = `visible − start`.
   - Classes: Fast less than 1 s, Acceptable 1 to 2 s, Slow 2 to 5 s, Too slow more than 5 s.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. Record D, the date and weekday of the test day (in India time).
8. **Escape checks in this retest:** after a click on a panel button, do **not** click anywhere else. Press Escape **one time**, wait 1 s, then look. If you must click somewhere to give the window the focus, write it in the report.
9. **Count checks in this retest:** look at the count every 0.5 s, and record the first time it shows the expected number.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the thirty-ninth retest in TEST Company:
> (1) As TEST Lead I create one task, "RT39 Check the panel focus", for TEST Developer, with the review tick on. TEST Developer sends it for review, TEST Lead sends it back with "RT39: check Escape", TEST Developer sends it again, and TEST Lead approves it. At the end the task is Finished.
> (2) TEST Developer sends TEST Lead two private messages in the Inbox and deletes one of them.
> (3) TEST Developer writes one message in the Company channel: "RT39 person card check @TEST Lead". TEST Lead gets a mention notice for it.
>
> I do not change anything else, I do not delete anything else, I do not send a question to GodsEye, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### E. Panel focus (fix F2)

**E1. Create the task (account C, TEST Lead).** Open the **New task** window. Fill in:

| Field | Value |
|---|---|
| Title | **RT39 Check the panel focus** |
| Owner | **TEST Developer** |
| Due | **D+2** |
| Team | **TEST Engineering** |
| Project | **Mobile App Launch** |

Tick **"I check it before it's finished"**. Create the task. Record its key. The rest of this brief calls it **RT39**.

Then open RT39 in the task panel. Expected (retest 38, R2, not checked by eye):
- the status **Pending** shows with a **down arrow** on its right;
- the **Review** row shows **"Needs review"**, ticked.

Describe the status control exactly. Close the panel with Escape.

**E2. Send for review, then Escape (account B, TEST Developer).**
1. Open RT39 from **Notifications** ("TEST Lead assigned you a task: RT39"). This is how retest 38 opened it in R7.
2. Click **"Send for review"** in the Review row. Expected: the status shows **In Review**, and the button goes away.
3. Do not click anything else. Press **Escape** one time. Record `start` at the key press.

Expected: the panel **closes** within 1 s.

**E3. Send back from the panel, then Escape (account C, TEST Lead).**
1. Open RT39 in the task panel (from the **Tasks** list, not from Home).
2. Click **"Send back"** in the Review row. Expected: the window **"What needs to change?"**.
3. Type **RT39: check Escape**. Keep the due date. Click **"Send back"**.
4. Expected: the window closes, and the status shows **In Progress**.
5. Press **Escape** one time.

Expected: the panel **closes** within 1 s. One Escape is enough: the first Escape must not only close an invisible layer.

**E4. Send again (account B).** Open RT39 from the **Tasks** list. Click **"Send for review"**. Press **Escape** one time.

Expected: the status was **In Review** before the Escape, and the panel closes within 1 s.

**E5. Approve from the panel, then Escape (account C).**
1. Open RT39 from the **Tasks** list.
2. Click **"Approve"** in the Review row. Expected: the status shows **Finished**, and the "Approve" and "Send back" buttons go away.
3. Press **Escape** one time.

Expected: the panel closes within 1 s.

**E6. Tab stays in the panel (account C).** Open RT39 again. Press **Tab** 3 times. Record which control has the focus after each press. Expected: each focus is a control **inside the panel**, not the side menu or the page behind it. Close the panel with Escape.

### C. Inbox count after a delete (fix F3)

**C1. Start (accounts B and C).**
1. As TEST Lead (C): open **Home**. Record the **Inbox** count in the side menu. If TEST Lead has unread messages from TEST Developer, open the Inbox, open that conversation so the count goes away, then go back to **Home**.
2. Record: TEST Lead's Inbox count is now **none**.
3. **Minimize TEST Lead's browser window** (or move it fully behind another window). Keep it open. Do not reload it.
4. Wait **60 s**. This lets the background window become idle, as in retest 38.

**C2. Send and delete (account B, TEST Developer).**
1. Open the **Inbox** and the conversation with **TEST Lead**.
2. Send **RT39 first message**.
3. Send **RT39 to delete**.
4. Delete **RT39 to delete** (the message menu, then **Delete**). Confirm.

Expected: only "RT39 first message" stays in the conversation.

**C3. Come back (account C, TEST Lead). This is the main check.**
1. Wait 10 s after the delete.
2. Bring TEST Lead's window back to the front. Record `start` at the moment the window shows. Do not reload. Do not open the Inbox.
3. Look at the **Inbox** count in the side menu every 0.5 s for 10 s.

Expected:
- The count shows **1** (only "RT39 first message").
- If it shows **2** for a moment, record how long. It must show **1** within **2 s** of the window coming to the front.

**C4. Read it (account C).**
1. Open the **Inbox**. Expected: **TEST Developer** at the top, last message **"RT39 first message"**, count **1**.
2. Open the conversation. Record `start` at the click.
3. Look at the count on the row and in the side menu every 0.5 s.

Expected: both counts go away within **2 s** (retest 38, I3, not confirmed). "RT39 to delete" does not show.

### P. Person card (N2)

**P1. Write a message with a @name (account B, TEST Developer).**
1. Open the **Company** channel.
2. Type **RT39 person card check @**, then choose **TEST Lead** from the list that opens.
3. Send the message.

Expected: the message shows, with **@TEST Lead** in it as a link.

**P2. Open the person card (account B).** Click **@TEST Lead** in the message.

Expected: a person card for TEST Lead, with a **"Message TEST"** button (the button uses the first name). Record the exact button text and the other text in the card.

**P3. Go to the Inbox (account B).** Click the **"Message …"** button.

Expected:
- The **Inbox** opens at the conversation with **TEST Lead**.
- The conversation shows "RT39 first message".
- Do not send anything.

**P4. Your own card (account B).** If the Company channel has a @name for **TEST Developer**, click it and check that the card has **no** "Message" button. If there is no such @name, write "No own @name found" and skip this step. Do not write a new message for it.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 3 lines or fewer:
   - D and its weekday;
   - whether one Escape closed the panel after each of the three review buttons;
   - TEST Lead's Inbox count when the window came back (expected: 1), and the seconds;
   - the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.**
   - For E1: the status control, described exactly.
   - For E2 to E5: what the panel showed before the Escape, and what showed after it.
   - For E6: the three focused controls.
   - For C1 to C4: each count, with its time.
   - For P1 to P3: the message text, the person card text, and the Inbox screen.
   - Every new notice, word for word.
4. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to P4:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

7. **What changed.** The RT39 key, its final status and due date, the private messages left in the conversation, and the Company channel message.

Do not include tokens or passwords.
