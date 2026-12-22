# CEODesk: forty-second retest, the demo company fixes (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the demo company **Drishti Labs**, after the fixes from retest 41.
1. **"All teams" and "All projects" in the side menu (retest 41, B1).** In retest 41, the Teams page and the Projects page opened only with a keyboard shortcut. Now a row in the side menu opens each page.
2. **Source cards in GodsEye (retest 41, G1).** Each task that an answer names now has its own source card.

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
- any other change: no approvals, no status changes, no messages, no comments, no to-do ticks, no new projects;
- more than one GodsEye question;
- any change in **TEST Company** or any other real workspace;
- any delete, or deleting a workspace (never do this);
- signing in to Google or Google Drive.

Do **not** click "New project", "New task", "Approve" or "Send back" in this retest.

---

## 2. What changed since retest 41

| Item | What is new | Steps |
|---|---|---|
| F1 | **"All teams".** A new row in the side menu, under the teams and before "New team". It opens the Teams page (every team, with its people, lead, work and reports). It shows only to people who can see that page: the CEO, not the team lead or the member. While the Teams page is open, the row is lit. In the demo, "New team" does not show. | N1, N3, L1, M1 |
| F2 | **"All projects".** A new row in the side menu, under the projects and before "New project". It opens the Projects page with every project, including the finished **TrafficEye v1**, which the side menu does not list. While the Projects page is open, the row is lit. | N2, N3, L1, M1 |
| F3 | **Source cards for named tasks.** When an answer names a task (for example CEO-130), a source card for that task shows under the answer. Before, only the records that shared many words with the question showed. | G1 |

The heading words **"Teams"** and **"Projects"** still open and close their lists. That is correct, and it is not a failure.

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
7. **Wait before you read.** After a page opens or a list changes, look again after 2 s and after 5 s before you write "not shown".
8. **Use the mouse** for N1 to N3, L1 and M1. Do not use the keyboard shortcuts or search in these steps. These steps check that the pages open without a keyboard.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the forty-second retest (the demo company, Drishti Labs):
> Please give me (a) the app address for the demo page and (b) the demo password. I will not write the password in the report.
> Inside the demo company only, I will ask GodsEye one question as the CEO. I will not change anything else: no approvals, messages, comments, to-do ticks or new projects. I will not change TEST Company or any other workspace, I will not delete anything, and I will not sign in to Google. Do you approve?

Wait for the answer.

### D. Open as the CEO

**D1. Open (W1).** Open `[APP]/demo`. Select **CEO**. Type the demo password. Click **"Open the demo"**. Record `start` at the click.

Expected: Home as **Arjun Rao**, workspace **Drishti Labs**.

### N. The side menu rows (CEO, mouse only)

**N1. All teams (W1). Main check for F1.**
1. Look at the side menu under **Teams**. If the list is closed, click the word **Teams** once to open it. Record every row in order.
   Expected: the three teams (Vision AI, Platform, Field & Partnerships, in any order), then **"All teams"**. **No** "New team".
2. Click **"All teams"**. Record `start`.
   Expected:
   - The **Teams** page opens with three teams. Each team shows its people, its lead, its open tasks and its reports.
   - The "All teams" row is lit (brighter than the rows near it). Describe how it looks.
   - The page has **no** "New team" button.
3. On the Teams page, click **Platform**. Expected: the Platform team page opens. The "All teams" row is no longer lit, and "Platform" is lit.

**N2. All projects (W1). Main check for F2.**
1. Look at the side menu under **Projects**. Record every row in order.
   Expected: **Face clean-up v2**, **Signal Pilot (Phase 2)**, **"All projects"**, then **"New project"**. **TrafficEye v1** is not in the side menu.
2. Click **"All projects"**. Record `start`.
   Expected:
   - The **Projects** page opens. It lists all three projects: **TrafficEye v1** (finished), **Signal Pilot (Phase 2)** and **Face clean-up v2**. Record each project with the status, progress or other text that shows for it.
   - The "All projects" row is lit.
3. Click **TrafficEye v1** on the Projects page. Expected: the TrafficEye v1 project page opens. While it is open, TrafficEye v1 shows in the side menu, under Projects, and is lit. Record the side menu rows under Projects.
4. Click **Home**. Expected: TrafficEye v1 is no longer in the side menu.

Do not click "New project".

**N3. Phone width (W1).** Make the window **390 px wide** (for example, with the browser's device toolbar). If you cannot do this, write "Unverified: could not resize" and go to G1.
1. Click **Menu** at the top right. Record every row under the Teams and Projects headings.
   Expected: under Teams, the three teams, then **"All teams"**. Under Projects, the two active projects, then **"All projects"**, then "New project".
2. Click **"All teams"**. Expected: the Teams page opens.
3. Open **Menu** again. Click **"All projects"**. Expected: the Projects page opens.
4. Set the window back to **1440 × 860**.

### G. GodsEye sources (F3)

**G1. One question (W1, CEO).** Open **Ask GodsEye**. Ask: **Who owns the blocked work, and what is each person waiting for?** Record `start` at the send.

Expected:
- An answer within 60 s. It names **Imran Shaikh** (GPU hours), **Ananya Bose** (Silk Board camera) and **Meera Pillai** (second city agreement). Every name is spelled as on the People page.
- **Under the answer, there is one source card for each task that the answer names.** For example, if the answer names CEO-130, ERR-112 and CEO-118, there are cards for all three. Other cards can also show.
- Record each task key in the answer and, for each card, its title, person, time and text, word for word.
- Click one card that is **not** CEO-118. Expected: that task or record opens. Record what opens. Close it with Escape.

Do not ask a second question.

### L. Team lead

**L1. Switch (W1, mouse only).** In the demo bar, click **Team lead**. Expected: Home as **Kavya Iyer**, with no password asked.

Look at the side menu:
- Under **Teams**: only **Vision AI**. **No** "All teams" (a team lead has no Teams page) and no "New team".
- Under **Projects**: Kavya's projects, then **"All projects"**. Record the rows.

Click **"All projects"**. Expected: the Projects page opens. Record the projects it lists. Do not click "New project".

### M. Member

**M1. Switch (W1, mouse only).** Click **Member** in the demo bar. Expected: Home as **Rohan Das**.

Look at the side menu:
- Under **Teams**: only Rohan's team. **No** "All teams" and no "New team".
- Under **Projects**: Rohan's projects, then **"All projects"**. Record the rows.

Click **"All projects"**. Expected: the Projects page opens. Record the projects it lists.

**M2. Leave (W1).** Click **Leave demo**. Expected: the `/demo` page.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 4 lines or fewer:
   - D and its weekday;
   - whether "All teams" and "All projects" opened their pages with the mouse, and at phone width (N1 to N3);
   - whether GodsEye showed a card for each task it named (G1);
   - the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.**
   - For N1, N2, L1 and M1: the side menu rows under Teams and Projects, word for word and in order.
   - For N1: the Teams page, team by team.
   - For N2, L1 and M1: the Projects page, project by project.
   - For N3: the phone menu rows.
   - For G1: the question, the full answer, each task key in it, and every source card.
   - Every new notice, word for word.
4. **User actions.** Each time you asked the user (section 1): step, the message (without the password), the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to M2:

   | ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|---|

7. **What changed.** In the demo company: the GodsEye question only. In TEST Company: nothing.

Do not include tokens or passwords.
