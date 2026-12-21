# CEODesk ontology

This page lists the things that exist in CEODesk, how they connect, and the rules about them.
It is the one place to check before you build or change a screen.

The goal of the rules: each person sees their own work, knows what to do next, and never has to ask "who owns this?" or "where does this go?".
The user does not learn these rules. The screens follow them, so the user follows them too.

---

## 1. The things

| Thing | What it is | It must have |
|---|---|---|
| **Company** (workspace) | One company. Everything below belongs to one company. | A name |
| **Person** | Someone in the company. Role: **CEO**, **admin** or **member**. | A role |
| **Team** | A group of people who work together, for example Engineering. | A name |
| **Team lead** | A person who runs a team. Not a role: a person can lead one team and be a plain member of another. | — |
| **Project** | A piece of work with an end, for example "Mobile App Launch". Status: active, paused or completed. | One team, one lead |
| **Task** | One piece of work. Kind: feature or bug. | An owner, a due date, a team or a project |
| **Comment** | A note on a task. | Its task |
| **Daily report** | What a person did today, what they do next, and any blocker. Mood: on track, at risk or blocked. | Its author, its date |
| **To-do** | A private note to self. Only its owner sees it. It can point to a task. | A title, a date |
| **Message** | A chat line in the company channel, a team channel or a project channel. | Its channel |
| **Conversation** | A private talk between **two** people of the company, in the Inbox. Only those two read it. | Two people |
| **Doc** | A file or Drive link. Shared with: everyone, a team, a project or only me. | Who it is shared with |
| **Notification** | A message to **one** person about something that is theirs. | Its person |

## 2. How the things connect

- A company has people, teams and projects.
- A person is in zero or more teams. In each team they are a member or the lead.
- A team owns projects. A project belongs to exactly one team.
- A project has a lead and a list of people on it.
- A task belongs to a team, a project, or both. A task has one owner.
- A daily report belongs to its author. It can **tick** the projects it is about.
- A to-do belongs to one person and nobody else.
- A message belongs to a channel. A doc belongs to a person, a team or a project.

## 3. The life of a task

```
backlog → to do → in progress → in review → done
                        ↓
                     blocked   (back to in progress when it moves again)
any step → canceled
```

When a task becomes **done**, the app saves the time. That time feeds "Yesterday" on Home.

## 4. Who sees what

This is the most important rule. One sentence: **you see your work, not everyone's work.**

| | Member | Team lead | CEO and admin |
|---|---|---|---|
| Tasks | Theirs (owner or creator) and those in their projects | Plus all tasks of the teams they lead | All |
| Projects | Those they are on or lead | Plus all projects of the teams they lead | All |
| Daily reports | Their own, and those that tick their projects | Plus all reports of the teams they lead | All |
| Team chat, team docs | Their teams | Their teams | All |
| Project chat, project docs | Their projects | Their projects and their teams' projects | All |
| Company chat, company docs | Yes | Yes | Yes |
| To-dos | Only their own | Only their own | Only their own |
| Inbox conversations | Only their own | Only their own | Only their own (not other people's, not even the CEO) |

Being **in** a team does not show you the team's whole work. Only **leading** a team does.

## 5. The verbs

The verbs are what people can **do** to the things.
Each verb answers four questions: **who** may do it, what it **needs**, what **happens** after, and who is **told**.
Every screen that offers a verb must follow the same answers. GodsEye too, if it ever acts.

"Can see" below means the rule in part 4.

### Tasks

| Verb | Who may do it | It needs | What happens | Who is told |
|---|---|---|---|---|
| **Create a task** | Anyone in the company | Title, owner, due date, and a team or a project | You become its creator. The page you are on fills the team or project. | The owner, unless you made it for yourself |
| **Change a task** (owner, date, team, project, description) | The owner, the creator, the lead of its team, the lead of its project, the CEO and admins | — | Owner, team and project are saved together. A due date can be changed but not removed. Everyone else who can see the task can only read it and comment. | A new owner |
| **Move a task's due date** | The owner, the creator, the lead of its team, the lead of its project, the CEO and admins | A new date (from Home: tomorrow or later) | The date is saved. A due date can be moved but not removed. In the task panel, one move is everything you change before you leave the date field. | The creator, once per move, with the old and the new date. Not when the creator moved it. |
| **Finish a task** | The owner, the creator, the lead of its team, the lead of its project, the CEO and admins | — | The finish time is saved. The task shows in "Yesterday" on Home. | The owner and the creator |
| **Send for review** | The owner of a task marked "Needs review" | — | The status changes to In review. The owner can't mark such a task Finished. | The creator |
| **Approve** | A reviewer: the creator, the lead of its team, the lead of its project, the CEO and admins. Never the owner, unless they gave the task to themself. | The task is In review | The task is Finished. | The owner, and the creator if someone else approved |
| **Send back** | A reviewer | "What needs to change?" (one line, required). The due date can be moved in the same step. | The words are saved as a "Changes asked: …" comment. The status changes to In progress, and the owner's Home shows "Changes asked" with the words until they send it for review again. | The owner, with the words (and the creator if the date moved) |
| **Set a task to blocked** | The owner, the creator, the lead of its team, the lead of its project, the CEO and admins | "What's blocking it?" (one line, required) | The answer is saved as a "Blocked: …" comment and goes into the person's daily report. The task shows in "Needs you" for its owner and the lead of its team. | The owner, the creator, the leads of its team and the lead of its project, with the reason |
| **Comment on a task** | Anyone who can see the task | Some text | Can be edited for 6 minutes. Only its author can delete it. | The owner, the creator, and anyone @mentioned |
| **Delete a task** | Only its creator | — | The task is gone. | Nobody |

### Daily reports

| Verb | Who may do it | It needs | What happens | Who is told |
|---|---|---|---|---|
| **Send a daily report** | Only the person, for themselves | What they did, and a mood | One report per person per day. They can tick only the projects they are on. | If the mood is **blocked** or **at risk**: the person's team leads and the lead of each ticked project. The CEO and admins see it on Home but are not told. |
| **Edit or delete a report** | Only its author | — | — | Nobody |

### To-dos

| Verb | Who may do it | It needs | What happens | Who is told |
|---|---|---|---|---|
| **Add a to-do** | Only the person, for themselves | Title and date | It shows in "Today" on Home when its date comes. Nobody else ever sees it. | Nobody |
| **Tick, change or delete a to-do** | Only its owner | — | Its date can be changed but not removed. | Nobody |

### Projects and teams

| Verb | Who may do it | It needs | What happens | Who is told |
|---|---|---|---|---|
| **Create a project** | CEO, admins, or the lead of the project's team | A name and a team | The lead is filled in: the team's lead, or you. The lead is always on the project. | — |
| **Add a person to a project** | CEO, admins, the lead of the project's team, or the project's creator | — | The person now sees the project, its tasks, chat and docs. | The person |
| **Change, close or delete a project** | CEO, admins, the lead of the project's team, or the project's creator | — | — | — |
| **Create or delete a team** | CEO and admins | A name | — | — |
| **Add a person to a team** | CEO, admins, or the team's lead | — | The person now sees the team's chat and shared docs. A lead cannot make another lead. | The person |
| **Make someone a team lead** | CEO and admins | — | That person now sees all of the team's work. | — |
| **Change someone's company role** | Only the master admin or a CEO | — | — | — |

### Chat

| Verb | Who may do it | It needs | What happens | Who is told |
|---|---|---|---|---|
| **Post a message** | Company channel: everyone. Team channel: the team. Project channel: the project's people. | Some text | Can be edited for 6 minutes. Only its author can delete it. | Anyone @mentioned |
| **Start a conversation** | Anyone in the company, with anyone else in it | The other person | Opens the one conversation the two people share (a pair never has two). By clicking the person in the Inbox (everyone is listed; the people you talked with most recently are at the top), or "Message …" on a person's card. | Nobody until a message is sent |
| **Send a private message** | The two people of the conversation, while both are in the company | Some text | Can be edited for 6 minutes. Only its author can delete it. GodsEye, search and the briefing never read it. | Only the other person, by the count on Inbox. No notification, and an @mention tells no one. |

### Gaps in the verbs today

Closed on 2026-12-20: who may change a task, what "set to blocked" asks and who it tells, and that a new project needs a team (migrations 58 and 59, `src/lib/taskVerbs.ts`). Migration 60 removed an older database guard that still let only the owner change a task's status (found in retest 34).

Still open:

1. **One old project has no team:** "Crop Survey-ML" in Avani Infosoft. It was made before the rule and is left as it is on purpose.

Decided: a blocked task and a blocked report both tell only the leads who can help. The CEO and admins see both on Home.

## 6. How the screens make people follow the rules

The trick is simple: **the screen asks for the right thing at the right time, fills in what it already knows, and hides what is not yours.**
The person never reads a rule. They just find that the easy way is the right way.

### Already built

| Rule | What the person does | What the app does for them |
|---|---|---|
| Every task has an owner, a due date and a place | Types a title | Fills the team when the owner has only one team, fills the team or project of the page they are on, and asks only for what is missing. |
| Every to-do has a date | Types a to-do | Marks the date field red and says "Choose a date." if it is empty. No pop-up. |
| A report reaches the right people | Ticks the projects they worked on | Sends the report to the people on those projects. No "send to" list. |
| One problem, one row | Says "blocked" in their report and has a blocked task | Home shows one row: the task, with the report's words under it. |
| You see your work | Opens the app | Home shows only three lists: Yesterday, Needs you, Today. All of them hold only their work. |
| Leads act on their teams | Opens Home | "Needs you" shows the blocked and late work of the teams they lead, not of other teams. |
| A finished list stays short | Ticks off to-dos | Shows the newest 3 done. The rest sit behind "Show N more done". |
| A blocked task reaches someone who can help | Sets a task to "blocked" | Asks "What's blocking it?", then tells the owner, the creator and the leads, with the reason. The task list and the task panel do the same. |
| A late task gets a decision | Sees their own late task in "Needs you" on Home | Shows two choices on the row: "New date" (a date field opens in place, set to tomorrow; "Move" or Enter saves it) or "Done". The creator is told. Only people who may change the task see the choices. |
| Work is checked by the person who gave it | Ticks "I check it before it's finished" when giving a task | The owner gets "Send for review" in place of Finished. The giver sees "Waiting for your review" on Home with "Approve · Send back". Sending back asks what needs to change. The task panel shows the history: "Sent for review 18 Dec · Sent back 19 Dec · Approved 20 Dec". |
| A team page is about the team | Opens a team | Shows only that team's projects. For members, the Tasks tab opens on "Mine". |

### Ideas that follow the same rules (not built)

| Rule | What the person would do | What the app would do |
|---|---|---|
| A report is built from real work | Opens the daily report | Fills "Done" with the tasks they finished today and "Next" with the tasks due tomorrow. They only edit and send. |
| A project ends cleanly | Marks a project completed | Lists its open tasks and asks: move them, or cancel them? |
| Work does not get lost when people move | A lead takes someone off a team | Shows that person's open tasks in the team and asks who takes each one. |
| A to-do follows its task | Finishes a task that a to-do points to | Ticks the to-do too. |

## 7. Before you build anything new, ask five questions

1. **Which thing and which verb is this?** Use a thing from part 1 and a verb from part 5. Add a new one only if none fits, and write it here first.
2. **What must it have?** Ask for it when the thing is made. Fill it in when the app already knows it.
3. **Who sees it?** Use the table in part 4. Do not make a new rule for one screen.
4. **Who is told?** Tell only the person it is about (owner, lead, the people on the project). Nobody else.
5. **What does the person do next?** Show one clear next step. Hide everything that does not help with it.

## 8. Where the rules live in the code

The "who sees what" rule is in four places. A change in one needs the same change in all four.

- **Database:** `supabase/migrations/20260101000057_member_focus_scope.sql`
- **Screens:** `src/components/linear/LinearShell.tsx` (`visibleProjects`, `visibleIssues`)
- **Home and the nightly briefing:** `supabase/functions/_shared/home.ts` and `supabase/functions/daily-briefings/index.ts`
- **GodsEye and docs:** `src/lib/ai/retrieveDocuments.ts` (`canSeeTask`, `canSeeReport`, `canUserAccessDocument`)

Inbox conversations are kept apart on purpose: they are in their own tables (`direct_conversations`, `direct_messages`, migration 61), not in `chat_messages`. Nothing that reads `chat_messages` (GodsEye, memory, search, the briefing) can see them. Never add them to those readers.

The "who may change a task" rule is in two places, and the task verbs in one:

- **Database:** `supabase/migrations/20260101000058_task_change_rule.sql` (the `guard_issue_update` trigger checks only the workspace, creator, key, team and project; it must not add its own "who" rule)
- **Screens:** `src/lib/permissions.ts` (`canChangeTask`)
- **Task verbs used by every screen:** `src/lib/taskVerbs.ts` (`setTaskStatus`, `setTaskDueDate`, `tellDueDateMoved`, `sendForReview`, `approveTask`, `sendBackTask`)

The review rule (who may finish a reviewed task, who may tick "Needs review") is in two places: the database (`supabase/migrations/20260101000062_task_review.sql`, `is_task_reviewer` and the `guard_issue_update` trigger) and the screens (`src/lib/permissions.ts`, `isTaskReviewer`, `needsReviewFrom`).
