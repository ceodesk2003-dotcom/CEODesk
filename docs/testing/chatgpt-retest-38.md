# CEODesk: thirty-eighth retest, task review and the Inbox (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope:
1. **Task review.** The person who gives a task can tick "I check it before it's finished". Then the owner can't mark the task Finished. The owner sends it for review, and the giver approves it or sends it back with what needs to change.
2. **Inbox.** Private conversations between two people. Only those two people can read them.

This retest **creates one task** (RT38), **changes it**, and **sends private messages**. The user must approve this at S0.

Run this retest after retest 37 or before it: they use different tasks.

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
- **D** is the test day (India time). **D+2** is two days after D, and **D+4** is four days after D.
- Dates show as "24 Dec" in notices.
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
- creating the task RT38 in step R1;
- the status changes, the send-back and the approval of RT38 in steps R3 to R8;
- the private messages in steps I1 to I4: one edit and one delete of your own message.

**Not approved: always ask** (with the steps above):
- any other change, any other task or project, or a comment written by hand;
- sending a question to GodsEye;
- any other delete, or deleting a workspace (never do this);
- any change to settings or roles;
- signing in to Google Drive.

---

## 2. What changed since retest 37

| Item | What is new | Steps |
|---|---|---|
| V1 | **New task** window: when the owner is someone else, a **Review** row with the tick **"I check it before it's finished"**. When the owner is you, the row is not shown. | R1 |
| V2 | **Task panel**, for a task with review: a **Review** row. The giver and the leads see the tick **"Needs review"**. The owner sees **"Needed"** and a **"Send for review"** button. The owner's status menu has **no "Finished"**. | R2, R3 |
| V3 | **Home "Needs you"** of the giver: **"Waiting for your review"** with **"Approve"** and **"Send back"** on the row. | R4 |
| V4 | **Send back** asks **"What needs to change?"** (required) and shows the due date, which can be moved. The words are saved as the comment "Changes asked: …". The owner's Home shows **"Changes asked"** with the words. | R5, R6 |
| V5 | **History** in the panel: "Sent for review 21 Dec · Sent back 21 Dec · Approved 21 Dec". | R8 |
| V6 | Notices: "… sent RT38 for review" goes to the giver. "… sent … back" goes to the owner, with the words. "… approved …" goes to the owner. | R3–R8 |
| N1 | **Inbox** in the side menu, under Notifications, with a count of new messages. Everyone in the company is listed. People you talked with are at the top, newest first. A click opens the conversation. | I1–I4 |
| N2 | **"Message [name]"** in the person card that opens from a @name in a chat or a comment. | I5 |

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
8. Press Escape one time per check, and wait 1 s before you look.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the thirty-eighth retest in TEST Company:
> (1) As TEST Lead I create one task, "RT38 Check the review flow", for TEST Developer, with the review tick on.
> (2) TEST Developer sends it for review. TEST Lead sends it back with "RT38: add a screenshot" and moves the due date two days. TEST Developer sends it again, and TEST Lead approves it. At the end the task is Finished.
> (3) TEST Developer and TEST Lead send each other private messages in the Inbox. TEST Developer edits one of their own messages and deletes one.
>
> I do not change anything else, I do not delete anything else, I do not send a question to GodsEye, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### R. Task review

**R1. Create the task (account C, TEST Lead).**
1. Open the **New task** window.
2. Keep yourself as the owner for a moment. Expected: **no Review row**.
3. Fill in these fields:

   | Field | Value |
   |---|---|
   | Title | **RT38 Check the review flow** |
   | Owner | **TEST Developer** |
   | Due | **D+2** |
   | Team | **TEST Engineering** |
   | Project | **Mobile App Launch** |

   Expected: when the owner is TEST Developer, the **Review** row shows, with the tick **"I check it before it's finished"**, not ticked.
4. Tick it, then create the task.
5. Record the new task key (for example CEO-109). The rest of this brief calls it **RT38**.

**R2. The giver's panel (account C).** Open RT38.

Expected:
- The **Review** row shows the tick **"Needs review"**, ticked.
- The status is **Pending**, with an arrow.

Record the order of the rows.

**R3. The owner sends it for review (account B, TEST Developer).** Open RT38.

Expected:
- The **Review** row says **"Needed"**, followed by a **"Send for review"** button.
- No tick.
- Open the status menu: **"Finished" is not in the list**. Close the menu with Escape, without choosing.

Then click **"Send for review"**. Expected: the status shows **In Review**, and the **"Send for review"** button goes away.

**R4. The giver's Home (account C).** Open **Home**.

Expected, in "Needs you":
- RT38 shows with the red words **"Waiting for your review"**.
- On the right of the row: **"Approve"** and **"Send back"**.
- In **Notifications**: **"TEST Developer sent RT38 for review"**.

**R5. Send back (account C, from the Home row).**
1. Click **"Send back"**. Expected: a window **"What needs to change?"** with the task name, a text field, and a **Due** date field that shows **D+2**.
2. Click **"Send back"** in the window with the text field empty. Expected:
   - the window stays open;
   - the field is underlined red;
   - the text **"Write what needs to change."** shows.
3. Type **RT38: add a screenshot** and set Due to **D+4**.
4. Click **"Send back"**.

Expected:
- A message shows: **"RT38 sent back."**
- RT38 leaves the giver's "Needs you".
- In RT38's panel: the status is **In Progress**, the due date is **D+4**, and there is a comment **"Changes asked: RT38: add a screenshot"**.

**R6. The owner's Home (account B).** Open **Home**.

Expected, in "Needs you":
- RT38 shows with the red words **"Changes asked"**.
- Under the title: **"RT38: add a screenshot"** (in quotes).
- In **Notifications**: **"TEST Lead sent RT38 back"**, with the body **"RT38 Check the review flow: RT38: add a screenshot"**.

**R7. Send again (account B).** Open RT38. Click **"Send for review"**.

Expected:
- The status is **In Review**.
- On Home, the "Changes asked" row is gone.

**R8. Approve (account C).**
1. Open RT38 in the task panel.
   - Expected: the Review row shows **"Approve"** and **"Send back"**.
   - Expected: the history line shows **"Sent for review [D] · Sent back [D] · Sent for review [D]"**.
2. Click **"Approve"**.

Expected:
- The status is **Finished**.
- The history line ends with **"Approved [D]"**.
- In TEST Developer's **Notifications**: **"TEST Lead approved RT38"**.

**R9. No review buttons for others (account A, TEST CEO).** Open **Home**. Record every row in "Needs you". Expected: no row shows **"Approve"** or **"Send back"**, because no task waits for TEST CEO's review.

### I. Inbox

**I1. The list (account B, TEST Developer).** Click **Inbox** in the side menu.

Expected:
- The title is **"Inbox"**, with **"Private conversations. Only the two people read them."** under it.
- Below is a list of everyone in TEST Company except TEST Developer, each with a face and their job title.
- On the right: **"Choose someone to message."**

Record the order of the names.

**I2. Send (account B).**
1. Click **TEST Lead**. Expected:
   - the right side shows TEST Lead's name, with **"Only you and TEST Lead can read this conversation."**;
   - a message box with the placeholder **"Message TEST Lead. # for a task"**.
2. Send **RT38 hello from Developer**.
3. Send **RT38 second message**.
4. Edit the second message to **RT38 second message, edited**. Expected: it shows as edited.
5. Send **RT38 to delete**, then delete it.

Expected:
- TEST Lead moves to the **top** of the list, with the last message and the time.

**I3. The other person (account C, TEST Lead).** Look at the side menu.

Expected:
- **Inbox** shows a count, **2**: the two messages that were not deleted.
- Open the Inbox: **TEST Developer** is at the top, with the last message and a count.
- Open the conversation. Expected:
  - the messages "RT38 hello from Developer" and "RT38 second message, edited" show;
  - "RT38 to delete" does not show;
  - the count goes away within 2 s.
- Reply **RT38 reply from Lead**. Expected: on TEST Developer's screen, the Inbox count shows **1** within 3 s, without a reload.

**I4. Nobody else reads it (account A, TEST CEO).** Open the **Inbox**.

Expected:
- TEST Developer and TEST Lead are in the list.
- TEST CEO has **no conversation** with them: no last message and no count.
- Click TEST Developer. Expected: an empty conversation that says **"Only you and TEST Developer can read this conversation."** Do not send anything.

Then type **RT38** in the search palette (⌘K) and in Home search. Record the results. Expected: **no** Inbox message shows in any result.

**I5. "Message" on a person card (account B).**
1. Open the **Company** channel.
2. Find a message that has a @name. If there is none, write "No @name found" and skip this step.
3. Click the @name. Expected: the person card shows a **"Message [first name]"** button.
4. Click it. Expected: the Inbox opens at the conversation with that person. Do not send anything.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 3 lines or fewer:
   - D and its weekday;
   - whether the owner could not finish RT38, and whether the giver could approve and send it back;
   - whether TEST CEO could read the private conversation (expected: no);
   - the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.**
   - For R4, R6 and R9: the "Needs you" rows, with the words under the title and the buttons on the right.
   - For R5: the window text and the error text.
   - For R8: the history line, word for word.
   - Every new notice, word for word.
   - For I1 to I4: the list order and the counts.
4. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to I5:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

7. **What changed.** The RT38 key, its final status and due date, and the messages left in the conversation.

Do not include tokens or passwords.
