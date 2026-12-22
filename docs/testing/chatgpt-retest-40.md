# CEODesk: fortieth retest, the demo company (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the new demo company, **Drishti Labs**. People open it from a link with a password, as one of three people: the **CEO**, a **team lead** or a **member**.
1. **The door:** the `/demo` page, the password, and the three choices.
2. **The company:** what each of the three people sees. It must look like a real, busy company.
3. **The limits:** what a visitor cannot change.
4. **Moving around:** switching person, leaving, and two visitors at the same time.

This retest makes **a small number of changes inside the demo company only**. The demo company is rebuilt every night at 00:00 India time, so the changes go away. The user must still approve them at S0.

You do **not** need a Google account for this retest. The demo signs you in.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Window | Who you are in the demo | Use |
|---|---|---|
| W1 | Starts as **Arjun Rao** (CEO). Later **Kavya Iyer** (Team lead), then **Rohan Das** (Member) | Most steps |
| W2 | **Arjun Rao** (CEO) | Part X only: a second visitor at the same time |

Use a **separate private window** (or a separate browser profile) for W1 and W2. Do **not** use a window where you are signed in to TEST Company or another real workspace.

| Fact | Value |
|---|---|
| Demo page | `[APP]/demo`. `[APP]` is the app address. The user gives it at S0. |
| Demo password | The user gives it at S0. **Do not write it in the report.** |
| Demo workspace id | `[DEMO]` = `d5000000-0000-4000-8000-000000000001` |

In this brief:
- **D** is the test day (India time). **D−1** is the day before D.
- The app shows "To do" as **"Pending"**, "Done" as **"Finished"**, and "In review" as **"In Review"**.
- A task key like **CEO-114** or **ERR-120** names one task. Find a task by its key with the search (⌘K) or in the **Tasks** list.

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

**Approved at S0 (if the user says yes), and only these changes, all inside the demo company:**
- one question to GodsEye as the CEO in step G1;
- one try to rename the team **Platform** in step B4 (the app must refuse it);
- approving the task **CEO-114** as the team lead in step L3;
- one private message from Rohan Das to Kavya Iyer in step M5.

**Not approved: always ask** (with the steps above):
- any other change, any other task, comment or message;
- more than one GodsEye question;
- any change in **TEST Company** or any other real workspace;
- any delete, or deleting a workspace (never do this);
- signing in to Google or Google Drive.

---

## 2. What is new

| Item | What is new | Steps |
|---|---|---|
| N1 | **`/demo` page.** "Try the demo". Choose **CEO**, **Team lead** or **Member**, type the demo password, then click **"Open the demo"**. | D1–D4 |
| N2 | **Demo bar.** A thin line at the top of the app: **"Demo company. Changes reset every night."**, then **"View as"** with **CEO**, **Team lead** and **Member**, then **"Leave demo"**. The person you are now shows brighter. | D4, L1, M1, Q1 |
| N3 | **Switching person** from the bar opens the app as that person, without the password, for 8 hours. | L1, M1 |
| N4 | **Limits.** In the demo there is no "Invite people", "Your name" or "Switch workspace" in the menu. The **People** page is view-only. The database refuses team, member and role changes with **"This is turned off in the demo."** | B1–B4 |
| N5 | **GodsEye in the demo.** 10 questions a day for the whole demo company. After that: **"The demo's questions for today are used up. They come back at midnight, India time."** | G1 |
| N6 | **Leave demo** signs out this browser only, and opens `/demo`. Other visitors stay signed in. | Q1–Q3, X1–X3 |
| N7 | **The company.** 12 people, 3 teams (Vision AI, Platform, Field & Partnerships), 3 projects, 32 tasks, channel messages, daily reports, to-dos, notifications and private messages. Recent work is dated from D. | H1–H6, L2–L4, M2–M5 |

---

## 3. Rules and time

1. Before the first step, close all old tabs of the app.
2. Use a window that is **1440 × 860**, except in step M6. Record the real size.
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
7. **"Looks real" checks:** for each list, write if any text looks like test data, placeholder text, a wrong date, a date in the future, or a sentence that does not make sense. Quote it exactly.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the fortieth retest (the demo company, Drishti Labs):
> Please give me (a) the app address for the demo page and (b) the demo password. I will not write the password in the report.
> Inside the demo company only, I will: (1) ask GodsEye one question as the CEO; (2) try once to rename the team "Platform" (the app must refuse); (3) approve the task CEO-114 as the team lead; (4) send one private message from Rohan Das to Kavya Iyer. The demo company is rebuilt at midnight India time, so these changes go away.
> I do not change anything in TEST Company or any other workspace, I do not delete anything, and I do not sign in to Google. Do you approve?

Wait for the answer.

### D. The door (N1, N2)

**D1. Open the page (W1).** Open `[APP]/demo`.

Expected:
- The heading **"Try the demo"**. Below it: "Drishti Labs is a sample company of 12 people building camera software for traffic police. Use it as you would your own. Every change is undone at midnight, India time."
- **"Open it as"** with three choices: **CEO** (Arjun Rao), **Team lead** (Kavya Iyer, Head of Vision AI), **Member** (Rohan Das, ML Engineer). **CEO** is selected.
- A **"Demo password"** field with the cursor in it, and the button **"Open the demo"**.
- **"Back"** in the top left.

Press **Shift+Tab** one time (the focus goes to the choices), then press **↓** two times. Expected: the focus ring and the selection move to **Team lead**, then to **Member**. Press **↑** two times to go back to **CEO**.

**D2. No password (W1).** Leave the password empty. Click **"Open the demo"**.
Expected: the red line **"Enter the demo password."** You stay on the page.

**D3. Wrong password (W1).** Type **wrong-password**. Click **"Open the demo"**.
Expected: the red line **"That password isn't right."** Do this **one time only**. (After 10 wrong tries in 15 minutes the page makes you wait 15 minutes.)

**D4. Right password, as CEO (W1).** Select **CEO**. Type the demo password. Click **"Open the demo"**. Record `start` at the click.

Expected:
- The app opens at `[APP]/workspace/[DEMO]`, on **Home**. Record the seconds until Home shows.
- The workspace name is **Drishti Labs**. The access label says **CEO** (or "Master admin").
- At the top: the demo bar (N2). In it, **CEO** is brighter than the other two.

### H. The company as the CEO (Arjun Rao, N7)

**H1. Home: Today (W1).** Expected under **Today**:
- three to-dos: "Read Priya's re-ID speed results", "Call Meera about the second city agreement", "Decide on the GPU budget";
- the task **"Approve the GPU budget for January–March 2027"** (CEO-117), due today.

A briefing line at the top of Home may be missing on the first day of the demo. Record if it shows, and its text.

**H2. Home: Needs you (W1).** Expected, in some order:
- **CEO-119** "Make car re-ID 2× faster on the edge box", **Waiting for your review**;
- blocked work: **ERR-112** (Silk Board camera), **CEO-118** (data agreement with the second city), **CEO-130** (GPU hours);
- **ERR-120** "Two cars close together get each other's plate numbers", a **critical** bug;
- **CEO-122** "Hire 2 ML engineers", urgent, **No owner**;
- reports that say **Blocked** or **At risk** from yesterday (Imran Shaikh, Ananya Bose, Rohan Das, Meera Pillai). Some can show as a note on a blocked task.

Record every row: flag, title, person.

**H3. Home: Yesterday (W1).** Expected: finished tasks from D−1 (CEO-123, ERR-124 or CEO-124, CEO-125, CEO-126) and reports from D−1. Record the rows.

**H4. Notifications and Inbox (W1).**
1. Open **Notifications**. Expected: "Priya Nair sent CEO-119 for review" and "Nikhil Jain assigned you a task: CEO-117", both new; "Meera Pillai marked CEO-118 as Blocked", already read.
2. Click "Priya Nair sent CEO-119 for review". Expected: the task panel opens at CEO-119, with the comment from Priya Nair ("Down from 84 ms to 39 ms a frame …"). **Do not approve it.** Close with Escape.
3. Open the **Inbox**. Expected: a conversation with **Kavya Iyer**, last message "Yes, if the GPU hours come through. Otherwise the week after." Record the Inbox count. Open the conversation and read it. Do not send anything.

**H5. The story (W1).** Open the **Tasks** list and show finished tasks. Open these tasks one at a time and read the description and the comments. Close each with Escape.
- **CEO-103** "Plan a students' hackathon to collect face photos": the Google Photos plan, **₹5,00,000** for the winner, laptops and cameras for the runner-up, one year of Claude for every participant.
- **CEO-104** "Run the Drishti Hackathon (18–19 Oct)": 1,140 students, 38 colleges, about 2.6 lakh face photos.
- **CEO-102**: ResNet-50 and ImageNet. **CEO-106**: ArcFace, 81% to 94%. **CEO-107**: Real-ESRGAN and GFPGAN.
- **CEO-111** "Hand over TrafficEye v1 …": finished on 20 Mar 2026.

Expected: the finished dates are between September 2025 and March 2026, in a sensible order. Apply rule 7 (looks real).

**H6. Teams, projects, channels (W1).**
1. Open **Teams**. Expected: **Vision AI**, **Platform**, **Field & Partnerships**.
2. Open the projects. Expected: **TrafficEye v1** (Completed), **Signal Pilot (Phase 2)** and **Face clean-up v2** (both active).
3. Open the **Company** channel. Expected: messages from Arjun Rao, among them the hackathon numbers (20 Oct 2025) and "This week: fix the close-cars plate mix-up (#ERR-120) …" from D−1.
4. Open **Reports** (end-of-day reports). Expected: reports from D−1, D−2 and D−3, with **On track**, **At risk** and **Blocked**.

Do not write anything. Apply rule 7.

### B. Limits as the CEO (N4)

**B1. The menu (W1).** Open the menu under your name. Expected:
- **no** "Invite people", **no** "Your name", **no** "Switch workspace";
- **"Leave demo"** where "Sign out" usually is;
- "People and workspace" (or "People") is there.

Do not click "Leave demo" yet. Close the menu with Escape.

**B2. Search for invite (W1).** Press ⌘K and type **invite**. Expected: no "Invite people" result. Close with Escape.

**B3. People page (W1).** Open "People and workspace". Expected:
- 12 people, with their job titles;
- **no** "Invite people" button, **no** role controls, **no** "Remove", **no** "Make master admin", **no** "Delete workspace" part.

Record every button you see on this page.

**B4. Try to rename a team (W1).** Open the team **Platform**. If there is a "Rename" control, use it, type **Platform RT40**, and save.
Expected: a red notice **"This is turned off in the demo."** (or text that says the same), and the name stays **Platform** after a reload (⌘R).
If there is no rename control, write "No rename control" and continue.

### G. GodsEye (N5)

**G1. One question (W1, CEO).** Open **Ask GodsEye**. Ask: **What is blocked right now, and who owns it?** Record `start` at the send.

Expected:
- An answer within 60 s.
- It names real blocked work from the demo, for example the Silk Board camera (Ananya Bose), the second city agreement (Meera Pillai) and the GPU hours (Imran Shaikh).
- It does not name people or tasks that are not in the demo.

Do not ask a second question.

### L. Switch to the team lead (N3)

**L1. Switch (W1).** In the demo bar, click **Team lead**. Record `start` at the click.
Expected:
- The button shows **"Opening…"**, then the app opens again as **Kavya Iyer**, on Home. No password is asked.
- In the demo bar, **Team lead** is brighter.
- The access label says **Team lead** (with Vision AI).

**L2. Lead Home (W1).** Expected:
- **Today:** the to-dos "Look at Sneha's night unblur results" and "Write the first page of the 2027 roadmap".
- **Needs you:** **CEO-114** "Night unblur: test GFPGAN and CodeFormer on 500 night faces", **Waiting for your review**; **CEO-129** "Plan the 2027 roadmap for Vision AI", **Overdue** (Kavya's own); work in **Vision AI** that is blocked or a critical bug (CEO-130, ERR-120). **No** Platform-only or Field-only items, such as ERR-112 or CEO-118.
- **Yesterday:** Vision AI work and reports only.

Record every row.

**L3. Approve CEO-114 (W1).** On Home, use the review buttons on the CEO-114 row, or open CEO-114 and click **"Approve"**. Record `start` at the click.
Expected: CEO-114 shows **Finished**. The Home row goes away within 2 s.

**L4. Lead notifications (W1).** Open **Notifications**. Expected: "Sneha Kulkarni sent CEO-114 for review" and "Imran Shaikh marked CEO-130 as Blocked" (new), and "Rohan Das sent CEO-115 for review" (read). Open **Ask GodsEye**: it must be in the menu for the lead. **Do not ask a question.**

### M. Switch to the member

**M1. Switch (W1).** In the demo bar, click **Member**. Expected: the app opens as **Rohan Das**, on Home. **Member** is brighter in the bar.

**M2. Member Home (W1).** Expected:
- **Today** first: the to-dos "Ask Imran for the Hindi plate images" and "Add night and rain numbers to the model card", and the task **CEO-121** "Label 3,000 rainy night plates" (due today).
- **Needs you:** **CEO-115** "Write the model card for the plate reader", **Changes asked**, with the note "Add the night and rain numbers separately, and list which signals the test images came from."; **ERR-120**, critical; **CEO-113** "Read Hindi and Kannada number plates", **Overdue**; Rohan's own report from D−1 (**At risk**).
- **Only Rohan's own work.** No rows for other people's tasks or reports.

**M3. Member limits (W1).** Expected:
- **Ask GodsEye** is **not** in the menu or the search (⌘K, type **GodsEye**);
- the menu has no "Invite people", "Your name" or "Switch workspace".

**M4. Member notifications (W1).** Expected: "Kavya Iyer sent CEO-115 back", "Divya Menon assigned you an error: ERR-120" and "Divya Menon mentioned you in ERR-120", all new.

**M5. Private message (W1).** Open the **Inbox** and the conversation with **Kavya Iyer**. Expected: Kavya's message "I left notes on the model card. Mostly small things." and Rohan's "Got it. I'll fix it first thing tomorrow." Send **RT40 demo message**.
Expected: the message shows in under 2 s.

**M6. Narrow window (W1).** Make the window **500 px** wide. Expected: the demo bar still shows **View as** with the three choices and **Leave demo** on one line (it can scroll sideways). The text "Demo company. Changes reset every night." can be hidden. Record what shows. Make the window 1440 × 860 again.

### X. Two visitors at the same time (N6)

**X1. Second visitor (W2).** In W2, open `[APP]/demo`, select **CEO**, type the password, and open the demo. Expected: Home as **Arjun Rao**.

**X2. W2 leaves (W2).** In the demo bar, click **Leave demo**. Expected: the `/demo` page opens.

**X3. W1 still works (W1).** In W1 (Rohan Das), reload the page (⌘R). Expected: W1 is **still signed in** as Rohan Das and shows Home. Open **Tasks**: the list loads.

### Q. Leave (N6)

**Q1. Leave (W1).** Click **Leave demo** in the demo bar. Expected: the `/demo` page opens.

**Q2. Signed out (W1).** Open `[APP]/workspace/[DEMO]`. Expected: the app does **not** open the demo. You see the sign-in page (or the landing page).

**Q3. The pass is gone (W1).** Open `[APP]/demo`. Select **Member**. Leave the password **empty**. Click **"Open the demo"**.
Expected: **"Enter the demo password."** (Leaving removed the 8-hour pass.) Do not sign in again.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 4 lines or fewer:
   - D and its weekday;
   - whether the door, the three people, the limits and leaving all worked;
   - whether the company looked real (rule 7): yes, or the number of problems;
   - the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.**
   - For D1: the page text, word for word.
   - For D2 and D3: the red lines.
   - For H1–H3, L2 and M2: every Home row (section, flag, title, person, side text), and the briefing line if it shows.
   - For B1 and B3: every menu item and every button on the People page.
   - For B4: the notice, word for word.
   - For G1: the question and the full answer.
   - Every new notice, word for word.
4. **Looks real.** Each place where text, a date or a number did not look like a real company: step, the exact text, and why.
5. **User actions.** Each time you asked the user (section 1): step, the message (without the password), the time asked, the time answered.
6. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
7. **Full step record.** One row for each step of S0 to Q3:

   | ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|---|

8. **What changed.** In the demo company: the GodsEye question, the result of the rename try, CEO-114's final status, and the private message. In TEST Company: nothing.

Do not include tokens or passwords.
