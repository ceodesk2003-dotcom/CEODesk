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

Being **in** a team does not show you the team's whole work. Only **leading** a team does.

## 5. How the screens make people follow the rules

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
| A team page is about the team | Opens a team | Shows only that team's projects. For members, the Tasks tab opens on "Mine". |

### Ideas that follow the same rules (not built)

| Rule | What the person would do | What the app would do |
|---|---|---|
| A report is built from real work | Opens the daily report | Fills "Done" with the tasks they finished today and "Next" with the tasks due tomorrow. They only edit and send. |
| A blocked task names its blocker | Sets a task to "blocked" | Asks one line: "Blocked by what or whom?" If they name a person, that person gets a notification. |
| A late task gets a decision | Sees a late task on Home | Offers two buttons: "New date" or "Done". No search, no form. |
| A project ends cleanly | Marks a project completed | Lists its open tasks and asks: move them, or cancel them? |
| Work does not get lost when people move | A lead takes someone off a team | Shows that person's open tasks in the team and asks who takes each one. |
| A to-do follows its task | Finishes a task that a to-do points to | Ticks the to-do too. |

## 6. Before you build anything new, ask five questions

1. **Which thing is this?** Use a thing from the list above. Add a new thing only if none fits.
2. **What must it have?** Ask for it when the thing is made. Fill it in when the app already knows it.
3. **Who sees it?** Use the table in part 4. Do not make a new rule for one screen.
4. **Who is told?** Tell only the person it is about (owner, lead, the people on the project). Nobody else.
5. **What does the person do next?** Show one clear next step. Hide everything that does not help with it.

## 7. Where the rules live in the code

The "who sees what" rule is in four places. A change in one needs the same change in all four.

- **Database:** `supabase/migrations/20260101000057_member_focus_scope.sql`
- **Screens:** `src/components/linear/LinearShell.tsx` (`visibleProjects`, `visibleIssues`)
- **Home and the nightly briefing:** `supabase/functions/_shared/home.ts` and `supabase/functions/daily-briefings/index.ts`
- **GodsEye and docs:** `src/lib/ai/retrieveDocuments.ts` (`canSeeTask`, `canSeeReport`, `canUserAccessDocument`)
