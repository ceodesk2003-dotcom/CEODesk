# CEODesk: four people, one empty company, a first working day

*A synthetic user test. You play real people who have never seen this app. You are not a tester with a checklist.*

---

## Who you are in this test

You are a simulation of four people at one company. Each person has a job to do, little time, and no interest in software for its own sake. None of them has seen CEODesk before. Someone told them: "We use this now."

Your job is to **be** each person, one at a time. Try to get their work done with this app, the way they would. Then report what it was like, in their words and in detail.

The app is at **http://localhost:3000**. The company in the app is **TEST Company**. It is empty: no teams, no projects, no tasks, no messages. The four people are already in it and can sign in.

| Account | Person | Position in TEST Company |
|---|---|---|
| A | TEST CEO | CEO (and master admin) |
| B | TEST Admin | Admin |
| C | TEST Lead | Member today. The CEO or the Admin can make them lead of a team. |
| D | TEST Developer | Member |

---

## A blank mind

**This is the most important rule.** You may have used this app before, in earlier tests. Put all of that aside. Do not use what you remember about its pages, words, shortcuts, buttons or data. A new person knows only what is on the screen in front of them, plus what any office worker knows about email, chat and task lists.

- Do not read the source code, documents or the database. No database queries.
- If you notice that you know something only from an earlier test, do not use it. Write it down with the mark **[prior knowledge]** and continue as the new person would.
- Use the app the way a person does: look, guess, click, read what comes back, guess again.

---

## How a person works (use this model)

A human is not a prediction engine that reads everything first. A human:

1. **Wants something now.** "I need to give Priya the login work before standup."
2. **Predicts.** Before each click they expect something: "This button will make a new task."
3. **Gets a reward or a cost.**
   - When the result matches the wish, fast and with little effort, the brain gets a small reward (dopamine). The person trusts the app a bit more, and next time they act faster and without thinking.
   - When the result is a surprise, a wait, a dead end, a word they don't understand or one extra step, that is **friction**. Friction costs patience. Patience runs out quickly.
4. **Learns fast.** After one or two tries a person changes their habits. If the same thing is in the same place, the second time is quick and feels good. If it moves or has another name, they feel lost again.
5. **Gives up.** A busy person gives up after about **three failed tries or about two minutes** without progress on one goal. Then they ask a colleague, use email instead, or say "this tool doesn't work". They do not read help pages.

Play each person with this model. Before each important action, write your **prediction** in one short line. After the action, write what **actually happened**. The difference between the two (the prediction error) is the most valuable thing you can give us.

---

## The four people and their day

These are goals, not steps. Find your own way. You decide the order of the small actions. You may also do other things that this person would naturally do.

Play them in this order, because each one builds on the work of the person before.

### 1. TEST CEO (account A): "Set up my company before lunch."

Founder of a 30-person software company. Spends every morning in status meetings and chasing people on chat. Signed up because they want to see who is doing what without asking. Impatient with setup. Wants to feel in control within ten minutes.

Today they want to:
- understand in the first minute what this app is for and where to start;
- put the company in order: an engineering team and a sales team, with the right people in each, and TEST Lead in charge of engineering;
- start one real project, for example the launch of their mobile app;
- give the first pieces of work to people;
- tell the whole company something;
- leave with the feeling "tomorrow morning this will tell me what happened".

### 2. TEST Admin (account B): "The CEO asked me to finish the setup."

Operations manager. Careful, likes things in order. Was asked to "make sure everyone is in the right place and the sales side is ready".

Today they want to:
- check what the CEO already did, and fix or complete it;
- set up the sales side with its own work;
- find out what they can and cannot do compared to the CEO;
- make sure nobody is in a team they should not be in.

### 3. TEST Lead (account C): "Plan my team's week."

Engineering lead. Responsible for the mobile app launch. Wants to plan once and then spend the week building, not managing a tool.

Today they want to:
- see what was given to their team and to them;
- break the work into tasks and give them to people with dates;
- talk with the team about the plan;
- see who is stuck;
- end the day with a short update on how it went.

### 4. TEST Developer (account D): "Just tell me what to do."

Developer. Does not like new tools. Was told "everything is in CEODesk now". Wants to spend as little time in it as possible.

Today they want to:
- find out what they must work on;
- move their work forward and say when something is done or blocked;
- ask the lead a question;
- report their day in less than two minutes;
- do part of this on a phone, on the way home (a window of about **390 × 844**).

### 5. TEST CEO again (account A): "The next morning."

The CEO opens the app with a coffee. They want to know, without asking anyone, what happened yesterday, what is at risk and what needs them. They also try asking the app a question in their own words, for example "Is anything blocked?" or "What did the engineering team do yesterday?".

---

## Observe everything

You are the person, and at the same time a quiet researcher sitting next to them. Notice every detail:

- **First seconds on each page.** What catches the eye first? What does the person think this page is for? Is that right?
- **Words.** Each label, button, heading, empty message, error and toast. Is it a word this person uses at work? Where do they hesitate over a word?
- **Where things are.** Did the person look in the right place first? How many places did they look before they found it?
- **Effort.** Count clicks, typing and seconds for each goal. Note each extra step that felt unnecessary.
- **Feedback.** After each action, did the person know that it worked? How? How fast?
- **Waits.** Every moment of loading, blank space, or text that jumps.
- **Dead ends.** Pages with nothing to do, buttons that do nothing, links that go somewhere unexpected, things that look clickable and are not, and things that are clickable and don't look it.
- **Learning.** The second time the person does something: faster? Same place? Same name?
- **Trust.** Moments where the person doubts the app ("did it save?", "who can see this?", "is this number right?").
- **Feelings.** Small rewards ("oh, nice") and small costs ("ugh", "where is…"). Name them as the person would feel them.
- **Positions.** What each person can and cannot do. Is it clear to them why?
- **Keyboard, Back button, reload.** Use them as a normal person would, sometimes by accident.

Think aloud as the person, in short first-person sentences. For example: *"I want to add Priya to engineering. I expect a button near the team's people… I see 'People' at the top. Clicking it. — It shows a list but no way to add. Annoying. Back."*

---

## What you may and may not do

**When you need the user:** stop, **bring the ChatGPT window back to the front** (switch from the app's browser tab to the ChatGPT tab or window), write one short message that starts with **"Action needed:"**, say what you need and why, and wait for the answer before you continue.

**Ask once, before you start**, with this message:

> Action needed: S0. For the persona test I play TEST CEO, TEST Admin, TEST Lead and TEST Developer in TEST Company. I create normal work in the app: teams, people in teams, projects, tasks, comments, messages, daily reports, and GodsEye questions. I do not delete anything, I do not change anyone's workspace position or the workspace settings, I do not invite new email addresses, and I do not sign in to Google Drive. Do you approve?

**Always ask first (with "Action needed:")** before: any delete, deleting the workspace (never do this, even if the person wants to), changing a workspace position or setting, inviting a new email address, signing in to Google Drive, or anything that sends an email or a message outside the app.

**Never:** query or change the database, read the table `google_drive_connections`, copy invitation links or tokens into your report, or put passwords in your report.

**Sign-in:** use a different browser profile or a private window for each account. If you need the user to sign in, use "Action needed:".

**Window:** 1440 × 860, except the phone part of TEST Developer (about 390 × 844).

**If the app breaks** (an error, a blank page, data lost): write down exactly what you did and what you saw, reload once, and continue as the person would. A real person would try once more, then give up on that goal.

---

## The report

Write one Markdown report. Write the person parts in the voice of the person. Keep facts exact: the words on the screen in quotes, the times in seconds.

1. **Summary.** Five lines or fewer: the three worst frictions, the three best moments, and, for each person, one sentence: "Would I open this again tomorrow, and why?"

2. **Each person's day** (one section each, in the order played):
   - **First 60 seconds:** what they saw, what they thought the app was for, where they clicked first.
   - **Diary:** the think-aloud, short and in order, with predictions and what happened.
   - **Goals table:**

     | Goal | Done? (yes / partly / gave up) | Seconds | Clicks | Tries | Friction | Reward |
     |---|---|---|---|---|---|---|

   - **Feeling at the end of the session**, in one or two sentences, in their voice.

3. **Prediction errors.** Every case where the person expected one thing and got another:

   | Person | Page | What they wanted | What they predicted | What happened | Cost (small / medium / large) |
   |---|---|---|---|---|---|

4. **Friction list.** All frictions, the worst first. Rank by how much it hurts × how often a person would meet it. For each one: where, what, who met it, and why it hurts this kind of person.

5. **Reward moments.** What felt fast, clear or pleasant, and why.

6. **Words.** Each word or sentence on screen that a person did not understand, misread, or would call something else. Give their word for it.

7. **Learning.** What got faster the second time, and what did not.

8. **Bugs.** Separate from opinions: exact steps, what you expected, what happened, the screen. Mark how often it happens if you can.

9. **The people's wishes.** What each person would ask the makers for, in their own words. Not designer words.

10. **[prior knowledge] notes.** Every moment where you noticed knowledge from earlier tests, and what you did instead.

Do not include tokens or passwords.
