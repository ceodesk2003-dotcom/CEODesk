# CEODesk: forty-first retest, the demo company fixes (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the demo company **Drishti Labs**, after the fixes from retest 40.
1. **"and N more" on Home (retest 40, H1 and H2).** The link now opens the rest of the list on Home. It does not go to another page.
2. **The CEO's side menu (retest 40, H6).** Arjun Rao is now in all three teams and on the two active projects. The side menu lists them.
3. **Names in GodsEye answers (retest 40, G1).** A name in an answer must be spelled as in the records.
4. **Team controls in the demo (retest 40, B4).** "Rename", "Delete team" and "New team" are not shown in the demo.
5. **Checks that retest 40 could not finish** (B2, H4, D4).

This retest makes **one change inside the demo company only**: one GodsEye question. The demo company is rebuilt every night at 00:00 India time. The user must still approve it at S0.

You do **not** need a Google account for this retest. The demo signs you in.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Window | Who you are in the demo | Use |
|---|---|---|
| W1 | Starts as **Arjun Rao** (CEO). Later **Kavya Iyer** (Team lead), then **Rohan Das** (Member) | All steps |

Use a **private window**. Do **not** use a window where you are signed in to TEST Company or another real workspace.

| Fact | Value |
|---|---|
| Demo page | `[APP]/demo`. `[APP]` is the app address. The user gives it at S0. |
| Demo password | The user gives it at S0. **Do not write it in the report.** |
| Demo workspace id | `[DEMO]` = `d5000000-0000-4000-8000-000000000001` |

In this brief:
- **D** is the test day (India time). **D−1** is the day before D.
- The app shows "To do" as **"Pending"**, "Done" as **"Finished"**, and "In review" as **"In Review"**.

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

**Approved at S0 (if the user says yes), and only this change:**
- one question to GodsEye as the CEO in step G1, inside the demo company.

**Not approved: always ask** (with the steps above):
- any other change: no approvals, no status changes, no messages, no comments, no to-do ticks;
- more than one GodsEye question;
- any change in **TEST Company** or any other real workspace;
- any delete, or deleting a workspace (never do this);
- signing in to Google or Google Drive.

The Home review buttons ("Approve", "Send back") and the late-task buttons change data. **Do not click them** in this retest.

---

## 2. What changed since retest 40

| Item | What is new | Steps |
|---|---|---|
| F1 | **"and N more" on Home** opens the rest of that list in place. The link text then changes to **"Show fewer"**. Clicking it again folds the list back to 5 rows. This is the same for every list on Home: due today, shared plans, Needs you and the last day. (The to-do link still opens the To-do page.) | H2, H3, L2 |
| F2 | **CEO side menu.** Under **Teams**: Field & Partnerships, Platform, Vision AI. Under **Projects**: Face clean-up v2, Signal Pilot (Phase 2). The finished project TrafficEye v1 is not listed in the menu. | H4 |
| F3 | **Names in GodsEye answers** are checked against the company's people. A name that is one or two letters wrong is written with the record's spelling. | G1 |
| F4 | **Demo team controls.** No "Rename", no "Delete team", no "New team" anywhere in the demo. "New project" stays. | B1–B3 |
| R | **Nightly rebuild.** The changes from retest 40 are gone: CEO-114 is **In Review** again, and "RT40 demo message" does not exist. | H5, M2 |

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
7. **Wait before you read.** After a page opens or a list changes, look again after 2 s and after 5 s before you write "not shown". In retest 40, H4 and B2 were read too early.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the forty-first retest (the demo company, Drishti Labs):
> Please give me (a) the app address for the demo page and (b) the demo password. I will not write the password in the report.
> Inside the demo company only, I will ask GodsEye one question as the CEO. I will not change anything else: no approvals, messages, comments or to-do ticks. I will not change TEST Company or any other workspace, I will not delete anything, and I will not sign in to Google. Do you approve?

Wait for the answer.

### D. Open as the CEO

**D1. Open (W1).** Open `[APP]/demo`. Select **CEO**. Type the demo password. Click **"Open the demo"**. Record `start` at the click.

Expected: Home as **Arjun Rao**, workspace **Drishti Labs**. In the demo bar, **CEO** is brighter than "Team lead" and "Member" (retest 40, D4, not confirmed). Describe how CEO looks next to the other two.

### H. CEO Home and side menu

**H1. Count the rows (W1).** On Home, record for each section (**Today**, **Needs you**, and the last-day section, for example **Yesterday**):
- the number of rows shown;
- the text of each "and … more" link.

Expected: each list shows at most 5 rows of that kind, then its link. Example: **"and 5 more people shared plans"**, **"and 3 more waiting"**, **"and 9 more"**. The numbers can differ a little. Record the real numbers.

**H2. Needs you, all rows (W1). Main check for F1.**
1. Click **"and N more waiting"**. Record `start`.
2. Expected:
   - You **stay on Home**. No other page opens.
   - The Needs you list now shows **all** its rows (5 + N).
   - Among the new rows: **ERR-120** "Two cars close together get each other's plate numbers" (Critical bug) and **CEO-122** "Hire 2 ML engineers" (Urgent, No owner). Some report rows can also show (At risk or Blocked).
   - The link now reads **"Show fewer"**.
3. Record every row: flag, title, person.
4. Click **"Show fewer"**. Expected: the list goes back to 5 rows, and the link shows "and N more waiting" again.

Do not click "Approve" or "Send back" on any row.

**H3. Plans and the last day (W1).**
1. Click **"and N more people shared plans"** under Today. Expected: you stay on Home, and the plans of all 10 people show (Arjun has no plan of his own). The link reads "Show fewer". Record the names.
2. Click **"and N more"** under the last-day section. Expected: you stay on Home, and all finished tasks and reports of that day show. Record the number of rows.
3. Click both **"Show fewer"** links. Expected: each list folds back to 5 rows.

**H4. Side menu (W1). Main check for F2.** Look at the side menu. If **Teams** or **Projects** is folded, unfold it.

Expected:
- Under **Teams**: **Field & Partnerships**, **Platform**, **Vision AI**. **No** "New team" row (F4).
- Under **Projects**: **Face clean-up v2**, **Signal Pilot (Phase 2)**, then **"New project"**.

Click **Platform** in the menu. Expected: the Platform team page opens. Then click **Signal Pilot (Phase 2)** in the menu. Expected: the project page opens.

**H5. Inbox and the rebuild (W1).**
1. Open the **Inbox** and the conversation with **Kavya Iyer**. Wait 2 s.
   Expected (retest 40, H4, not confirmed): two messages show. Arjun: "Can we show the face clean-up v2 results to the second city next week?" Kavya: "Yes, if the GPU hours come through. Otherwise the week after." Do not send anything.
2. Open **CEO-114** (⌘K, type **CEO-114**). Expected: status **In Review** (approved in retest 40, now rebuilt). Close with Escape. Do not approve it.

### B. Team controls in the demo (F4)

**B1. Teams page (W1).** Click the **Teams** heading in the side menu. Expected: the Teams page with three teams. **No** "New team" button at the top right or on the page. Record every button.

**B2. A team page (W1).** Open **Platform**. Look at the page header and every menu on the page (for example a "⋯" or "More" button). Expected: **no** "Rename" and **no** "Delete team". Record every control in the header and in its menus.

**B3. Search (W1).** Press ⌘K. Type **invite**. Wait 2 s, then 5 s (rule 7). Expected: **no** "Invite people" result. "Ask GodsEye about …" can show. Record the final list. Then clear the field, type **team**, and wait 5 s. Expected: **no** "New team" result. Record the final list. Close with Escape.

### G. GodsEye names (F3)

**G1. One question (W1, CEO).** Open **Ask GodsEye**. Ask: **Who owns the blocked work, and what is each person waiting for?** Record `start` at the send.

Expected:
- An answer within 60 s.
- It names **Meera Pillai** (second city agreement), **Imran Shaikh** (GPU hours) and **Ananya Bose** (Silk Board camera).
- **Every person's name is spelled exactly as on the People page.** Compare each name in the answer, letter by letter, with the People page and the source cards. Record each name as written.

Do not ask a second question.

### L. Team lead

**L1. Switch (W1).** In the demo bar, click **Team lead**. Expected: Home as **Kavya Iyer**, with no password asked.

**L2. Lead lists (W1).**
1. Expected in Needs you: **CEO-114** "Waiting for your review" (rebuilt), and **CEO-129** Overdue.
2. If any list has an "and N more" link, click it. Expected: the rest of the list shows on Home, and only Vision AI work shows in it. Click **"Show fewer"**.
3. Side menu: under **Teams**, only **Vision AI**. **No** "New team" row.

Do not approve CEO-114.

### M. Member

**M1. Switch (W1).** Click **Member** in the demo bar. Expected: Home as **Rohan Das**.

**M2. Rebuild check (W1).** Open the **Inbox** and the conversation with **Kavya Iyer**. Expected: the last message is Rohan's "Got it. I'll fix it first thing tomorrow." **"RT40 demo message" does not show.** Do not send anything.

**M3. Leave (W1).** Click **Leave demo**. Expected: the `/demo` page.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 4 lines or fewer:
   - D and its weekday;
   - whether "and N more" stayed on Home and showed every row (H2, H3);
   - whether the CEO side menu listed the three teams and two projects (H4), and whether the team controls were hidden (B1–B3);
   - whether every name in the GodsEye answer was spelled right (G1);
   - the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.**
   - For H1: each section's row count and link text.
   - For H2: every row after the expand (flag, title, person), and the link text before and after.
   - For H3: the names in the plans and the row count of the last day.
   - For H4: the side menu under Teams and Projects, word for word.
   - For B1–B3: every button and menu item, and the final search lists.
   - For G1: the question, the full answer, and each name as written.
   - Every new notice, word for word.
4. **User actions.** Each time you asked the user (section 1): step, the message (without the password), the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to M3:

   | ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|---|

7. **What changed.** In the demo company: the GodsEye question only. In TEST Company: nothing.

Do not include tokens or passwords.
