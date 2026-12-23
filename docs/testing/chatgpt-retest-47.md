# CEODesk: forty-seventh retest, the demo welcome and the rating (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the demo company **Drishti Labs**, after one change.

1. **The welcome.** When a visitor opens the demo, a full screen covers the app. Text types out in the centre, like a reply being written. First it asks the visitor's **first name**. Then it tells the visitor which person they are in the company and gives them **three questions to find the answers to**. It does **not** give the answers. The visitor's name is used in the welcome and in the Home greeting.
2. **The rating.** "Leave demo" now opens a small window first: "How clear is the picture now?", a scale from 1 to 5, and an optional note. The visitor can send the rating and leave, leave without rating, or stay.
3. **You play the visitor.** As the CEO, you try to answer the three questions with the app, and you record how you found each answer. This tells us how well the app helps a new person understand the company.

This retest **changes one thing**: at the end you send **one** rating (step R4). The user must approve it at S0. Nothing else changes.

You do **not** need a Google account. The demo signs you in.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Window | Who you are in the demo | Use |
|---|---|---|
| W1 | Starts as **Arjun Rao** (CEO). Later **Kavya Iyer** (Team lead) and **Rohan Das** (Member) | All steps except N |
| W2, W3 | A **second** and a **third** new private window | Steps N1 and N2 only |

Use **private windows** in Chrome. Do **not** use a window where you are signed in to TEST Company or another real workspace.

| Fact | Value |
|---|---|
| Demo page | `[APP]/demo`. `[APP]` is the app address. The user gives it at S0. |
| Demo password | The user gives it at S0. **Do not write it in the report.** |
| Visitor name to type | `Meera` (step W2), and in W2 a long name (step N1) |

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

**Approved at S0 (if the user says yes):** typing a first name in the welcome, reading the welcome, using the app to find answers (reading pages, opening tasks, reports, teams and projects, typing searches), opening and closing the rating window, and sending **one** rating with the note `Retest 47` (step R4).

**Not approved: always ask** (with the steps above):
- any other change: no saved tasks or errors, no status changes, no messages, no comments, no to-do ticks, no second rating;
- any GodsEye question. **Never click an "Ask GodsEye" row or button**, and do not type in the GodsEye box;
- any change in **TEST Company** or any other real workspace;
- any delete, or deleting a workspace (never do this);
- signing in to Google or Google Drive.

If a form opens, do not type in it. Close it with **Cancel** or **Escape**.

---

## 2. What changed

| Item | What is new | Steps |
|---|---|---|
| F1 | **The name step.** A full screen with the text "Before you walk in," and "what should we call you?". The text types out. Then a field "Your first name" and a **Continue** button show. Continue is off while the field is empty. Enter in the field also continues. | W1, W2 |
| F2 | **The story.** After the name, the story for this person types out: who they are, that the company's work is real with names changed, which demo account they sign in as, and three questions. It never says the answers. The button is **Walk in**. | W3, W4 |
| F3 | **Typing.** While the text types, any key or a click shows all the text at once. When the text is complete, **Enter** or **Escape** walks in (in the story; in the name step, Enter continues). | W3, W5 |
| F4 | **Once per person per window.** The welcome does not show again after a reload. Switching to another person shows that person's story once, and does **not** ask the name again. A new private window asks the name again. | W6, L1, N1 |
| F5 | **The name in Home.** Home says "Hi Meera," (the name you typed), not "Hi Arjun,". | W5, L2 |
| F6 | **The rating window.** "Leave demo" (in the bar at the top, and in the menu under your name) opens it. Escape or a click outside keeps you in the demo. "Leave without rating" leaves. "Send and leave" is off until you choose a number. | R1 to R4 |
| F7 | **Phone width.** The welcome and the rating window fit a 390 px screen. | P1 |
| F8 | **Reduced motion.** With "prefers-reduced-motion: reduce", the text shows at once, with no typing. | P2 |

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
   - For the welcome text, also record how long the typing takes from start to the last letter.
5. On Windows and Linux, use Ctrl instead of ⌘.
6. Record D, the date and weekday of the test day (in India time).
7. **Write what is on the screen word for word**: every line of the welcome, button names, the rating window's text and every new notice.
8. **The word "game".** Check every line of the welcome and the rating window. The word "game" must **not** show anywhere.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the forty-seventh retest (the demo company, Drishti Labs, the new welcome and the rating):
> Please give me (a) the app address for the demo page and (b) the demo password. I will not write the password in the report.
> As the CEO, the team lead and the member, I will type a first name in the welcome, read it, use the app to find answers (pages, tasks, reports, searches), and open and close the rating window. At the end I will send **one** rating with the note "Retest 47"; this adds one row to the demo's ratings. I will not type into any other form, I will not click any "Ask GodsEye" row or button, and I will change nothing else in the demo, in TEST Company or in any other workspace. I will not delete anything and I will not sign in to Google. Do you approve?

Wait for the answer.

### W. The welcome (CEO, desktop)

**W1. Open (W1).** Open `[APP]/demo`. Select **CEO**. Type the demo password. Click **"Open the demo"**. Record `start` at the click. Do not press any key. Wait until the typing stops.

Expected:
- A full screen covers the whole app. The text is in the centre.
- It types out: **"Before you walk in,"** (large), then **"what should we call you?"**. A block caret shows where it is typing.
- After the text: a field **"Your first name"** and a **Continue** button. **Continue is off** while the field is empty.

Record the typing time and a screen description.

**W2. The name.** Click the field. Type `Meera`. Press **Enter**.

Expected: the name step goes away and the story starts to type. (If Enter does nothing, click **Continue**, and write it as a problem.)

**W3. Skip the typing.** While the story is typing, press the **Space** key once.

Expected: all the story text shows at once, and the **Walk in** button shows. Nothing else happens (you do **not** walk in yet).

**W4. Read the story.** Write every line word for word. Expected:

> Welcome to Drishti Labs, Meera.
> From this moment, you are its CEO.
> Drishti Labs makes camera software for traffic police. Everything inside comes from a real company’s work: its tasks, conversations and daily reports, with names changed to protect the people in it. You sign in as Arjun Rao: Arjun is you.
> You have just walked in, and no one will brief you. Your three teams have been busy for months, and not everything is going well. Find out:
> What needs you today?
> Which team is stuck, and on what?
> What is the company betting on next?
> When the picture is clear, press Leave demo at the top and tell us how clear it became.

Also check:
- The three questions are indented, close together, with a thin line on the left.
- The text **does not** name a task, a team that is stuck, or a project. It gives no answer.
- The word "game" does not show.

**W5. Walk in.** Press **Enter**.

Expected: the welcome fades and the app shows: Home as Arjun Rao. The large greeting says **"Hi Meera,"**. The bar at the top says "Demo company. Changes reset every night." with "View as CEO / Team lead / Member" and "Leave demo".

**W6. Reload.** Reload the page.

Expected: **no** welcome. Home again with "Hi Meera,".

### G. Play: answer the three questions (CEO)

You are a new CEO who knows nothing about Drishti Labs. Use the app to answer the three questions from W4. Use **10 minutes or less** in total. You may read Home, Tasks, Teams, Projects, Reports, the Company page and Docs, open tasks and reports, and type searches. Do **not** ask GodsEye. Do **not** change anything.

**G1. "What needs you today?"**
**G2. "Which team is stuck, and on what?"**
**G3. "What is the company betting on next?"**

For each question, record:
- your answer, in one or two sentences;
- **where** you found it (the page, section, row or search words), in the order you looked;
- how many minutes it took;
- how sure you are (Sure / Partly sure / Not sure), and why;
- what made it hard, if anything.

There is no expected answer in this brief. Write what the app showed you. Do not guess.

### R. The rating (CEO)

**R1. Open the rating.** Click **"Leave demo"** at the top right.

Expected: a small window over the app (you are still in the demo):
- **"Meera, how clear is the picture now?"**
- "How well do you understand what is going on at Drishti Labs?"
- Five buttons **1 2 3 4 5**, with "Not at all" under 1 and "Completely" under 5.
- A field "What was hard to find? (optional)".
- **"Leave without rating"** and **"Send and leave"**. **"Send and leave" is off** (no number chosen yet).

Write it word for word.

**R2. Stay.** Press **Escape**.

Expected: the window closes. You are still in the demo, on the same page.

**R3. The menu way.** Click your name at the bottom of the side menu (or the menu that has "Leave demo"). Click **"Leave demo"** in that menu.

Expected: the same rating window opens. Click **outside** the window. Expected: it closes, and you are still in the demo.

Skip to L1 now. You send the rating in R4, at the end.

### L. Other people (same window)

**L1. Team lead.** In the bar at the top, click **"Team lead"**.

Expected: the app reloads as **Kavya Iyer**. The welcome shows again, **without** the name step. It types (press Space to show all). Write every line. Expected:

> Welcome to Drishti Labs, Meera.
> From this moment, you lead Vision AI, the team that trains the models.
> Drishti Labs makes camera software for traffic police. Everything inside comes from a real company’s work: its tasks, conversations and daily reports, with names changed to protect the people in it. You sign in as Kavya Iyer: Kavya is you.
> You have just walked in, and no one will brief you. Your team has been busy for months, and not everything is going well. Find out:
> Who on your team is stuck, and why?
> What is late, and what is it waiting on?
> What does your CEO need from you?
> When the picture is clear, press Leave demo at the top and tell us how clear it became.

Click **Walk in**.

**L2.** Expected: Home as Kavya Iyer, greeting **"Hi Meera,"**.

**L3. Member.** Click **"Member"** in the bar at the top. Expected: the welcome for Rohan Das, without the name step. Write every line. Expected:

> Welcome to Drishti Labs, Meera.
> From this moment, you are an engineer in Vision AI.
> Drishti Labs makes camera software for traffic police. Everything inside comes from a real company’s work: its tasks, conversations and daily reports, with names changed to protect the people in it. You sign in as Rohan Das: Rohan is you.
> You have just walked in, and no one will brief you. Your team has been busy for months. Find out:
> What is on your plate today?
> Who is waiting on you?
> What should you finish first?
> When the picture is clear, press Leave demo at the top and tell us how clear it became.

Press **Escape** (the text must be complete first; if it is still typing, the first Escape only shows all, so press Escape again). Expected: Home as Rohan Das, "Hi Meera,".

**L4. CEO again.** Click **"CEO"** in the bar at the top. Expected: **no** welcome (it was already shown for the CEO in this window). Home as Arjun Rao, "Hi Meera,".

### P. Phone width and reduced motion

**P1. Phone: the rating window.** In W1, open DevTools and use the device toolbar at **390 × 860**. Reload. Click **"Leave demo"**.

Expected: the rating window fits the width; the five buttons are on one line; nothing is cut off. Press **Escape**. Set the window back to 1440 × 860.

(The welcome does not show again in W1. You check the welcome at phone width in a new window, in step N2.)

**P2. Reduced motion (how to set it).** In DevTools, open **Rendering** (⋮ → More tools → Rendering). Set **"Emulate CSS media feature prefers-reduced-motion"** to **reduce**. You set it in the new window in step N1. Do not set it in W1.

### N. A new window (W2)

**N1. New visitor.** Open a **second, new private window** (W2) with DevTools open and prefers-reduced-motion set to **reduce** (see P2; set it in this window). Open `[APP]/demo`, select **CEO**, type the password, click **"Open the demo"**.

Expected:
- The **name step shows again** (this is a new window).
- Because of reduced motion, the text shows **at once**, with no typing.

Type a long name: `Alexandria-Maximiliana Montgomery-Featherstonehaugh`. Write what the field keeps (the field takes **40 letters or fewer**). Click **Continue**. Write the first line of the story word for word, and say if it fits the screen without overlapping.

Click **Walk in**. Then click **Leave demo**, then **"Leave without rating"**. Expected: the "Try the demo" page. No rating was sent from W2. Close W2.

**N2. Phone welcome (W3).** In a third new private window (W3), use the device toolbar at **390 × 860** before you open `[APP]/demo`. Open the demo as **Member**. Expected: the name step fits the width; the field and **Continue** are on one line or Continue goes under the field; nothing is cut off. Type `Meera`, tap **Continue**. Expected: the story fits the width; you can scroll if it is longer than the screen; **Walk in** can be reached. Tap **Walk in**. Then **Leave demo** → **"Leave without rating"**. Close this window.

If the on-screen keyboard cannot be shown, write "Unverified: keyboard".

### R. Send the rating (W1, last step)

**R4. Send.** Go back to W1 (you are the CEO, Arjun Rao). Click **"Leave demo"**. In the rating window:
1. Click **4**. Expected: the 4 is now light with dark text; **"Send and leave"** is now on.
2. In the note field, type exactly: `Retest 47`.
3. Click **"Send and leave"**.

Expected: the button says "Sending…" for a moment, then the "Try the demo" page shows. **No** red notice ("Your rating didn’t send…"). If the red notice shows, write it word for word and click **"Leave without rating"**.

Send **one** rating only.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer:
   - D and its weekday;
   - whether the name step and the story worked, and whether the story gave no answers (W1 to W5);
   - whether the name showed in Home for all three people, and the welcome showed once per person (W5, W6, L1 to L4);
   - your three answers from G, each with Sure / Partly sure / Not sure;
   - the counts (Pass / Fail / Unverified).
2. **Results by item.**

   | Item | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Screen text.**
   - W1, W4, L1, L3, N1: every line of the welcome, word for word, and the typing time.
   - R1: the rating window, word for word.
   - Every new notice, word for word.
   - Did the word "game" show anywhere? (Yes / No)
4. **Play results (G).** For each question: your answer, where you found it (in order), the minutes, how sure you are, and what was hard. Then 3 lines or fewer: what would have made the picture clearer, faster. Write only what you saw.
5. **User actions.** Each time you asked the user (section 1): step, the message (without the password), the time asked, the time answered.
6. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
7. **Full step record.** One row for each step of S0 to R4:

   | ID | Window | Person | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|---|

8. **What changed.** In the demo company: one rating (4, "Retest 47") if R4 passed; nothing else. In TEST Company: nothing.

Do not include tokens or passwords.
