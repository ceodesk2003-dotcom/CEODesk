# CEODesk: forty-eighth retest, one role per visit (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the demo company **Drishti Labs**, after these changes:

1. **One role per visit.** Inside the demo you can no longer change role. The bar at the top no longer has "View as CEO / Team lead / Member". It says which role you have, for example "You are the CEO.", and has "Leave demo". To try another role, you leave and come in again with the password.
2. **The role choice shows no names.** On the demo page, each role has a short line about the role only. It does not name the demo people (no "Arjun Rao", "Kavya Iyer" or "Rohan Das").
3. **Leaving forgets the visitor.** After "Leave demo", the next entry in the same window asks the first name again.
4. **Fixes from run 47:**
   - Space (or any key, or a click) while the welcome types now shows all the text, and it stays.
   - "Walk in" cannot be reached with Tab before the text is complete.
   - Home no longer shows "Hi Arjun," for a moment: only the visitor's name.

This retest **changes nothing**. You do **not** send a rating: you always choose **"Leave without rating"**. The user must still approve the scope at S0.

You do **not** need a Google account. The demo signs you in.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Window | Use |
|---|---|
| W1 | **One** private Chrome window for all steps |

**Use only one private window at a time.** All private windows of Chrome share one sign-in. If you leave the demo in one private window, the others are signed out too (this caused the lost window in run 47). Do not open a second private window during this test.

Do **not** use a window where you are signed in to TEST Company or another real workspace.

| Fact | Value |
|---|---|
| Demo page | `[APP]/demo`. `[APP]` is the app address. The user gives it at S0. |
| Demo password | The user gives it at S0. **Do not write it in the report.** |
| Visitor names to type | `Meera` (CEO visit), `Kiran` (team lead visit), `Asha` (member visit) |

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

**Approved at S0 (if the user says yes):** entering the demo three times (once for each role), typing a first name in the welcome, reading the welcome and Home, opening the menus, opening the rating window and leaving **without rating**.

**Not approved: always ask** (with the steps above):
- any change: no saved tasks or errors, no status changes, no messages, no comments, no to-do ticks, **no rating sent**;
- any GodsEye question. **Never click an "Ask GodsEye" row or button**;
- any change in **TEST Company** or any other real workspace;
- any delete, or deleting a workspace (never do this);
- signing in to Google or Google Drive.

If a form opens, do not type in it. Close it with **Cancel** or **Escape**.

---

## 2. What changed

| Item | What is new | Steps |
|---|---|---|
| F1 | **The role choice.** The demo page says "Your role" and lists: **CEO**: "Runs the company. Sees all of it." **Team lead**: "Leads Vision AI. Sees the team and its projects." **Member**: "An engineer in Vision AI. Sees only their own work." No person's name shows. | D1, B1, C1 |
| F2 | **Skip the typing.** While the welcome types, Space (or another key, or a click) shows all the text at once. The text **stays** complete. You do not walk in yet. | A2, A4, B2, C2 |
| F3 | **Walk in only when ready.** While the text types, Tab does not reach "Walk in". | A3 |
| F4 | **The greeting.** Home says "Hi" and the name you typed. It never shows the demo account's name ("Hi Arjun,", "Hi Kavya,", "Hi Rohan,"), not even for a moment after a reload. | A5, A6, B3, C3 |
| F5 | **No role change inside.** The top bar shows "Demo company. Changes reset every night.", the role text, and "Leave demo". There is no "View as", and no "CEO / Team lead / Member" words to click. The menu under your name has no role change either. | A7 |
| F6 | **Leaving forgets the visitor.** "Leave demo" opens the rating window. "Leave without rating" goes to the demo page. The next entry asks the first name again. | A8, B1, C1 |

The role text in the top bar:

| Role | Text |
|---|---|
| CEO | You are the CEO. |
| Team lead | You lead Vision AI. |
| Member | You are an engineer in Vision AI. |

---

## 3. Rules and time

1. Before the first step, close all old tabs of the app and all other private windows.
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
   - The welcome types on purpose. For a typing step, record the time but write "typing" in the Inference column, not a speed class.
5. On Windows and Linux, use Ctrl instead of ⌘.
6. Record D, the date and weekday of the test day (in India time).
7. **Write what is on the screen word for word.**
8. **To see a short flash**, use what you can: a screen recording, DevTools → Performance with screenshots, or reading the page text many times in the first 3 s. Write which method you used.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the forty-eighth retest (the demo company, Drishti Labs, one role per visit):
> Please give me (a) the app address for the demo page and (b) the demo password. I will not write the password in the report.
> I will enter the demo three times in one private window (as CEO, team lead and member), type a first name each time, read the welcome and Home, open the menus, and open the rating window. I will always choose "Leave without rating": I will not send a rating. I will change nothing in the demo, in TEST Company or in any other workspace. I will not click any "Ask GodsEye" row or button, delete anything or sign in to Google. Do you approve?

Wait for the answer.

### D. The demo page

**D1. (W1)** Open `[APP]/demo`. Do not enter yet.

Expected: the label **"Your role"** and the three roles with the lines from F1, word for word. **No** person's name ("Arjun Rao", "Kavya Iyer", "Rohan Das" or another) shows anywhere on this page. Write the page text word for word.

### A. CEO visit

**A1. Enter.** Select **CEO**. Type the demo password. Click **"Open the demo"**.

Expected: the welcome covers the app and types "Before you walk in," and "what should we call you?". Then the field "Your first name" and **Continue**. Type `Meera`. Press **Enter**.

Expected: the CEO story starts to type, "Welcome to Drishti Labs, Meera.".

**A2. Skip.** While the first lines type, press **Space** once. Record `start`.

Expected: all the story shows at once, with **Walk in** under it. Wait **5 s** and look again: the text is still complete (it does **not** go back to typing). You are still on the welcome.

**A3. Tab before ready.** This step needs a new welcome, so do it in the team lead visit (step B2). Write "see B2" here.

**A4. The story.** Write every line word for word. Expected: the same CEO story as run 47 (from "Welcome to Drishti Labs, Meera." to "When the picture is clear, press Leave demo at the top and tell us how clear it became."). Also check: it does **not** name a task, a stuck team or a project.

**A5. Walk in.** Press **Enter**.

Expected: Home with the greeting **"Hi Meera,"**. Record any other greeting you see, even for a moment.

**A6. Reload.** Reload the page. Watch the greeting from the first frame (rule 7 and rule 8).

Expected: **no** welcome. The greeting is "Hi Meera," from the first frame. "Hi Arjun," **never** shows. Do this reload **three times**. Write the method and the result of each reload.

**A7. No role change.** Look at the bar at the top. Then open the menu under your name (bottom of the side menu).

Expected:
- the top bar: "Demo company. Changes reset every night." · **"You are the CEO."** · "Leave demo". **No** "View as", no "Team lead", no "Member";
- the "You are the CEO." text is not a button (a click does nothing);
- the menu under your name: write every item. There is **no** way to change role. Close the menu with **Escape**.

**A8. Leave.** Click **"Leave demo"**. Expected: the rating window, with the heading **"Meera, how clear is the picture now?"**. Click **"Leave without rating"**.

Expected: the demo page (D1).

### B. Team lead visit (same window)

**B1. Enter again.** On the demo page, select **Team lead**. Type the password. Click **"Open the demo"**.

Expected: the welcome asks the name **again** ("Before you walk in,"). It does **not** say "Meera". Type `Kiran`. Click **Continue**.

**B2. Tab, then a click.** While the team lead story types:
1. Press **Tab** twice. Record what has the focus outline, if anything. Expected: "Walk in" does **not** get the focus, and nothing opens.
2. Then **click** once on the text. Expected: all the story shows at once, and it stays complete after 5 s.

Write the story word for word. Expected: the team lead story from run 47, with "Kiran" in the first line and "You sign in as Kavya Iyer: Kavya is you.".

**B3. Walk in.** Click **Walk in**.

Expected: Home with **"Hi Kiran,"**. The top bar says **"You lead Vision AI."** and has no "View as". "Hi Kavya," never shows. Reload once and check the greeting from the first frame again.

**B4. Leave.** Click **"Leave demo"** → the rating window says **"Kiran, how clear is the picture now?"** → **"Leave without rating"**. Expected: the demo page.

### C. Member visit (same window)

**C1. Enter again.** Select **Member**. Type the password. Click **"Open the demo"**.

Expected: the name step again. Type `Asha`. Press **Enter**.

**C2. Another key.** While the member story types, press the **A** key once.

Expected: all the story shows at once and stays complete. No letter "a" is typed anywhere. Write the first line word for word (expected: "Welcome to Drishti Labs, Asha.").

**C3. Walk in.** Press **Escape**.

Expected: Home with **"Hi Asha,"**. The top bar says **"You are an engineer in Vision AI."** with no "View as".

**C4. Leave.** Click **"Leave demo"** → **"Leave without rating"**. Expected: the demo page.

### P. Phone width

**P1.** In DevTools, use the device toolbar at **390 × 860**. On the demo page, write the role list as you see it (no names). Enter as **CEO**, type `Meera`, tap **Continue**, tap the story once (all text shows), tap **Walk in**.

Expected:
- the top bar shows "You are the CEO." and "Leave demo" and fits the width (the line "Demo company. Changes reset every night." may be hidden at this width);
- the greeting is "Hi Meera,".

Then **Leave demo** → **"Leave without rating"**. Set the window back to 1440 × 860.

If the on-screen keyboard cannot be shown, write "Unverified: keyboard".

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 4 lines or fewer:
   - D and its weekday;
   - whether Space, a click and another key each kept the full text (A2, B2, C2), and whether Tab reached "Walk in" early (B2);
   - whether any demo account's name showed in a greeting or on the demo page (D1, A5, A6, B3, C3), and whether the role could be changed inside (A7);
   - the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.**
   - D1: the demo page, word for word.
   - A4, B2: every line of the story.
   - A7: the top bar and the menu under your name, word for word.
   - A6 and B3: the method used to watch the first frames, and every greeting seen.
   - A8, B4: the rating heading.
   - Every new notice, word for word.
4. **User actions.** Each time you asked the user (section 1): step, the message (without the password), the time asked, the time answered.
5. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
6. **Full step record.** One row for each step of S0 to P1:

   | ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|---|

7. **What changed.** In the demo company: nothing (no rating sent). In TEST Company: nothing.

Do not include tokens or passwords.
