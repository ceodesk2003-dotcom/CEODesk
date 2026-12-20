# CEODesk · Four people on their first working day

TEST Company · 19 December 2026 · Synthetic usability study

## 1. Summary

**Worst** — Delegated tasks disappear into “Mine” after saving. Home says “No plans shared yet” beside two submitted plans. A blocked task leaves the report “On track”. **Best** — The directory explains authority, the channel preserves replies, and GodsEye connects results to the access request.  
**CEO** — I’d come back tomorrow because I could find the person who needed help without calling anyone.  
**Admin** — I’d come back because one table settled who belongs where.  
**Lead** — I’d come back for the blocked list, though planning several tasks took too much jumping around.  
**Developer** — I’d come back for my queue, provided I can trust what goes into my report.

### What was measured

Four separate signed-in Chrome profiles, one workspace, no external messages or invitations. Two teams, one project, five tasks, three channel posts including a reply, two daily updates and two GodsEye questions. All work remains in TEST Company. The Android result and staging problem are fictional office scenarios. No external software was tested.

The clock below counts whole seconds from the CEO opening localhost. Goal times are differences between sampled actions and observations, including reading, automation and note-taking. They are approximate, overlap where one action served two goals and do not measure server latency. Clicks count pointer or accessibility selections, including field clicks. Keyboard actions and pasted text are separate. Tries count attempts at a goal. The first-person lines are simulated expectations and observed outcomes, not quotations from research participants. Quoted UI wording is transcribed with spacing normalized.

Most desktop work used existing Chrome windows. The initial CEO view was about 1470 × 835. I checked key results for all four profiles at 1440 × 860, without replaying setup. The phone report used Chrome at a verified 390 × 844 with a physical keyboard. No touch keyboard was tested. The return visit happened the same day. An actual overnight briefing remains unverified.

## 2. Each person’s day

### TEST CEO · Set up before lunch

**First 60 seconds.** “Hi TEST,” caught my eye. “You’re set. Each evening, people send a two-minute report. The next morning, I’ll turn those reports into your briefing, right here.” That answers why I’m here. It doesn’t tell me what to set up. My first click was “Start a team” under “Your teams”. By the minute mark I was adding the second engineer.

**Diary**

- **12–25 s** · I expect a form. I get “No teams yet. A team gets its own tasks, channel and reports.” The action has moved to “New team” in the top right. Now the form says “Create Team”.
- **28–36 s** · I type “TEST Engineering” and press Return. I expect to pick people next. “Creating...” gives way to a card with “1 person” and “No lead”. That one person is me. Opening it lands on “Tasks”.
- **48–65 s** · I expect “People” to let me add both colleagues. “Add people” separates “Already in the workspace” from email invitations. Good. Each “Add” temporarily disables the others. The person disappears from the candidate list. Escape brings me back to three people.
- **67–73 s** · I expect “Make lead” to put TEST Lead in charge. “TEST Lead now leads TEST Engineering.” The team card agrees. I can stop checking.
- **73–84 s** · I repeat the same route for “TEST Sales”. Return, team card, “People”, “Add people”, “Add”, Escape. I see myself and TEST Admin. I’m leaving Sales operations to Admin. I haven’t appointed a Sales lead.
- **84–104 s** · I expect “Projects” to open a page. The Sales roster stays put while the sidebar expands. “Start a project” opens an empty page, then “New project” gives me a form. I enter “Mobile App Launch” and “Ship a tested sign-in flow and prepare the first customer demo.” I choose Engineering. “Lead” still says “You”.
- **108–123 s** · I choose TEST Lead. They appear under “People” automatically. I add TEST Developer. “Creating” returns me to a project card reading “No tasks”. I open it again.
- **123–152 s** · I expect “New task” to take both project and team. It keeps “Mobile App Launch” but says “No team”. I select Engineering and TEST Lead, type “Prepare launch readiness checklist”, enter 21 Dec and use Cmd+Enter. “Total 0” and “Nothing is assigned to you.” Did I lose it? “See everyone’s tasks” reveals the checklist, owner and due date.
- **155–164 s** · I expect “Company” to reach everyone. “Everyone in TEST Company reads and posts here.” That’s enough assurance. I send “We’re launching the mobile app. Engineering will test sign-in and Sales will prepare a customer demo. Please flag blockers in your daily report.” Enter puts my name and time above it. Home still promises a briefing.
- **172–181 s** · I give TEST Admin “Identify two pilot customers for the demo” in Sales, due 22 Dec. This time I expect “Mine” to be empty. It is. Admin later sees the task.

| Goal | Done? | Seconds | Clicks | Tries | Friction | Reward |
|---|---|---:|---:|---:|---|---|
| Understand purpose and start | yes | 13 | 1 | 1 | Setup hidden in sidebar | Clear briefing promise |
| Engineering and lead | yes | 61 | 9 | 1 | Form only asks name | Named confirmation |
| Sales and Admin | yes | 12 | 7 | 1 | CEO auto-joined | Familiar controls |
| Launch project | yes | 39 | 11 | 1 | Several entrances and manual lead | Lead added to People |
| Delegate both tasks | yes | 38 combined | 17 | 2 | Mine hides saves | Ownership verified |
| Tell everyone | yes | 9 | 2 | 1 | None observed | Audience and timestamp |
| Trust tomorrow’s briefing | partly | 1 | 1 | 1 | No overnight result yet | Home explains timing |

**End of session.** I’m set up in about three minutes on this clock. I’d hesitate before pressing Create twice because I still can’t tell where my assignment went.

### TEST Admin · Check the setup

**First 60 seconds.** I briefly see “TEST Admin, CEODesk” with little beyond “Docs”. It fills in as “TEST Admin, TEST Company”, “Notifications 2 new”, “Company 1 new” and “TEST Sales”. Home tells me about tomorrow. I want today’s roster. My first click is “Teams”. I finish the check within the first minute.

**Diary**

- **198–201 s** · I expect both teams. Engineering shows three people, TEST Lead and one open task. Sales shows two, “No lead” and one open task. I can open Engineering even though only Sales appears under “Your teams”.
- **200–204 s** · I expect a roster under “People”. I can see “Remove as lead”, “Make lead”, “Remove” and “Add people”. I leave them alone. “Everyone in the workspace” looks like a longer list.
- **204–213 s** · Better than a list. “Set each person’s teams, team leads and title. Only the master admin or CEO can change roles.” I can check all four people in one place. Back returns to Engineering’s People tab. No guessing where I was.
- **213–217 s** · I expect my Sales assignment in the team. There it is, due 22 Dec, assigned by TEST CEO. I keep the founder in both teams because they’re overseeing both workstreams. Nobody asked me to exclude them or appoint myself lead.
- **217–230 s** · I expect “New task” to know Sales. It does, with “TEST Admin (you)”. I type “Draft a five-minute mobile demo script for pilot customers”, due 23 Dec. The app switches to “Tasks”. I see “Total 1 Pending 1” briefly, then both rows. I reopen Sales and see “2 open tasks”.

| Person | Workspace evidence | Teams | Leads |
|---|---|---|---|
| TEST CEO | Master admin badge, Admin role, CEO title | Engineering and Sales | Neither |
| TEST Admin | Admin, Operations | Sales | Neither |
| TEST Lead | Member, Tech Lead | Engineering | Engineering |
| TEST Developer | Member, Developer | Engineering | Neither |

I could see team and title controls. I didn’t change roles, titles or settings or test destructive permissions. The restriction on roles comes from the page’s own wording.

| Goal | Done? | Seconds | Clicks | Tries | Friction | Reward |
|---|---|---:|---:|---:|---|---|
| Review CEO setup | yes | 6 | 3 | 1 | Own sidebar shows Sales alone | Both teams visible |
| Check permissions | yes | 8 | 1 | 1 | Role, title and lead differ | Explicit rule |
| Check misplaced people | yes | 9 | 1 shared | 1 | Founder in both needs judgment | One table and working Back |
| Prepare Sales work | yes | 17 | 6 | 1 | Count briefly behind | Team and owner filled in |

**End of session.** I can explain who’s where. I’d like to know whether “No lead” is a warning or just a fact.

### TEST Lead · Plan the week

**First 60 seconds.** “Before you finish today, send a two-minute report.” I haven’t started yet. “TEST Engineering” is the only team I see. That’s my first click. “Everyone” is already selected. My checklist is due 21 Dec and the launch is linked above it. I spend the rest of the minute setting up the first check.

**Diary**

- **257–268 s** · I expect the team page to tell me what’s mine. I see “Prepare launch readiness checklist”, my name and who assigned it. Only my row has a status picker in this view when I later compare it with the Developer’s rows.
- **268–299 s** · I expect a team task to know the launch. It knows Engineering but says “No project”. I type “Test sign-in with a valid account on Android”, choose TEST Developer and Mobile App Launch, enter 21 Dec and press Cmd+Enter. “Saving” stays visible across two reads. Then I’m in “Mine” with only my checklist. I need to go back to Engineering to see the new work.
- **303–316 s** · The Android check is there. I repeat the choices for “Verify password reset email on staging”, due 22 Dec. This time I use “Create task”. I still need the team page again. “Pending 3” is the confirmation I wanted.
- **316–325 s** · Three pending, no visible blocker yet. I expect “Channel” to reach Engineering. I send “Please check Android sign-in by Monday and password reset by Tuesday. I’ll own the launch checklist. Flag any access problems here.” It appears under my name. “Reports” says “Nothing from this team in these days.” I can’t tell whether everyone is fine or nobody has checked in.
- **325–341 s** · I expect “My report” to be short. It repeats the update form I just saw. I enter “Assigned both sign-in checks and shared the launch plan.” Under “Next” I put “Review Android results and finish the readiness checklist.” I tick the launch, keep “On track” and send. I see “Saving”. Later I verify “You sent today’s update.” and see both lines in the CEO’s view.
- **593 s, follow-up verification** · After the Developer’s session I reopen Engineering. “2 open tasks” and “1 blocked” sit above “Blocked 1”. The reset task is grouped first. Now I know where to start.

| Goal | Done? | Seconds | Clicks | Tries | Friction | Reward |
|---|---|---:|---:|---:|---|---|
| Find team and personal work | yes | 11 | 1 | 1 | Home emphasizes reporting | Owner and date together |
| Assign two dated checks | yes | 48 | 17 | 2 tasks | Repeat project and leave team twice | Pending 3 |
| Tell the team | yes | 6 | 2 | 1 | None observed | Dated post |
| Identify stuck work | yes | 3 plus later check | 2 | 2 visits | Empty reports inconclusive | Blocked group later |
| Send update | yes | 16 to submit | 4 | 1 | Manual project tick | Saved and visible to CEO |

**End of session.** I can plan the week here. Please keep me in Engineering until I’m done assigning it.

### TEST Developer · Get through my queue

**First 60 seconds.** “Notifications 3 new”, “Company 1 new”, “TEST Engineering 1 new”. I go straight to “Tasks”. “Mine” has exactly two rows. I almost start with the first, but it’s due 22 Dec. The second is due 21 Dec. I finish the earlier one, flag the other and reply to my lead within this first minute.

**Diary**

- **353–363 s** · I expect “Pending” to let me start. It offers “In Progress”, “Blocked”, “In Review”, “Pending”, “Backlog”, “Finished” and “Canceled”. I choose “In Progress” on Android.
- **364–382 s** · I try to reopen the status immediately. The row moves into a new group and I don’t get a usable menu. I reopen it and choose “Finished”. The total still says “In Progress 1” briefly. Then “Finished 1” appears and the row folds into “Show 1 finished and canceled”. I’d rather see what I just finished.
- **382–388 s** · I mark the reset test “Blocked”. I expect “Why?” Nothing asks. The row says “Blocked” under “Pending 1” for a moment, then “Total 2 Blocked 1 Finished 1”.
- **388–398 s** · Engineering → “Channel”. My lead’s plan is right there. “Reply to TEST Lead” quotes it. I type “Android sign-in passed. I can’t access the staging inbox. Can you grant access so I can verify the reset email?” Enter posts it with a route back to the original.
- **425–448 s, phone width** · I expect “Menu” → “My report”. The first selection lands in “Company”. I reopen the menu and use Home, three Down presses and Return. Now I see “My report”. I can see “1 task finished” before the form appears.
- **448–467 s** · I expect the task and blocker to be filled in. “What you finished” is empty and “On track” is selected. My first input lands out of sequence. I find “Verify the reset email.” under completed work and the access request in “Next”. I correct everything before sending. The simulated click targeting may explain both misses.
- **467–488 s** · I tick “Mobile App Launch”. Right arrows leave “On track” selected. Tab twice and Space select “Blocked”. Tab and Return send the update. “Saving” becomes “You sent today’s update.” **63 seconds** from opening Menu to observed confirmation, including retries. I check “1 update, 1 task finished”, “Android sign-in passed.”, “Next Verify the reset email.” and “In the way Need staging inbox access from TEST Lead.”

| Goal | Done? | Seconds | Clicks | Tries | Friction | Reward |
|---|---|---:|---:|---:|---|---|
| Find assignments | yes | 4 | 1 | 1 | Later date first | Exactly my two tasks |
| Start and finish Android | yes | 25 | 5 | 2 | Row moved on me | Correct finished count |
| Flag reset test | yes | 6 | 2 | 1 | No reason requested | Visible blocked group |
| Ask Lead | yes | 10 | 4 | 1 | Separate from task | Quoted reply |
| Report at 390 × 844 | yes | 63 | 4 plus keys | 2 | Menu miss, focus and manual status | Confirmation and history |

**End of session.** I’d use the task list. I’m glad I reread my report before sending it.

### TEST CEO · Return visit, same calendar day

**First 60 seconds.** I return to “Total 0” in “Mine”. I click “Home”. “Needs you” has two items. I reload once. The navigation briefly shrinks to Home and Docs, then the same two items return. “Yesterday” says “Nothing was finished or reported yesterday.” That fits the dates. “Today” says “No plans shared yet. They appear when people send their daily report.” That makes me doubt whether the team actually sent anything.

**Diary**

- **503–524 s** · I expect to see who needs me. “Verify password reset email on staging” and “Need staging inbox access from TEST Lead.” both show TEST Developer and “Blocked”. The second says “From report”. Is that one problem or two?
- **524–539 s** · I ask “Is anything blocked?” I see “GodsEye is looking into it.” Still waiting at 12 seconds. By 15 seconds it says “There is one blocked task related to the mobile app launch.” It names TEST Developer and links the correct reset task. Good. I still need the reason.
- **543–556 s** · “Ask another” lets me type “What did TEST Engineering finish today and what is blocking them?” Still waiting at 9 seconds, answered by 13. It says Engineering finished Android sign-in testing and TEST Developer needs access to the staging inbox. I see both task links and both people’s report items. That’s the answer I’d use in standup.
- **560–565 s** · I open the “From report” item. “TEST Developer’s report” shows “2026-12-19”, “Blocked”, “TEST Engineering”, the result, next step and blocker. “Show in Reports” gives me “2 updates, 1 task finished”. Both updates contain “Next” text. Now I trust the reports more than Home’s empty message.

| Goal | Done? | Seconds | Clicks | Tries | Friction | Reward |
|---|---|---:|---:|---:|---|---|
| Check yesterday | partly | 21 | 1 plus reload | 1 | No calendar rollover | Clear date boundaries |
| See risk and who needs help | yes | 21 shared | 1 shared | 1 | Two entries for one issue | Reason visible |
| Ask in ordinary words | yes | 32 | 3 | 2 questions | Wait and follow-up | Accurate synthesis |
| Verify what got done | yes | 5 | 2 | 1 | Plans absent from Home | Both updates in Reports |

**End of session.** I know who needs access and what passed. I’d still check tomorrow before replacing my morning meeting.

## 3. Prediction errors

| Person | Page | What they wanted | What they predicted | What happened | Cost |
|---|---|---|---|---|---|
| CEO | Home | Start setup | Guided first action | Briefing promise and sidebar | Small |
| CEO | Teams | Create team | “Start a team” opens form | Another “New team” click | Small |
| CEO | Create Team | Select people | Pick lead while creating | Name only, founder joins, no lead | Medium |
| CEO | Engineering | Staff team | Roster opens | Tasks opens first | Small |
| CEO | Add people | Add two | Multiple choices | All Add buttons pause per save | Small |
| CEO | Projects | View projects | Page opens | Sidebar expands over unchanged Sales context | Small |
| CEO | Start a project | Create | Form | Empty page then New project | Small |
| CEO | New project | Assign team | Lead follows Engineering | “You” remains | Medium |
| CEO | Save project | Begin work | Project opens | Back to card list | Small |
| CEO | Project task | Retain context | Team and project | Only project | Medium |
| CEO, Lead | Save task | Confirm delegation | Remain near task | Mine hides assignment | Large |
| Admin, CEO | Home | Recognize workspace | Full navigation | Temporary “CEODesk” and sparse navigation | Medium |
| Admin | Sales | Stay with team | See two rows together immediately | Tasks and briefly old total | Small |
| Lead | Team task | Use sole project | Launch selected | “No project” twice | Medium |
| Lead | Reports | Spot trouble | Clear team check-in state | Empty period and own form | Medium |
| Developer | Mine | Start urgent work | Earlier due first | Later due first | Small |
| Developer | Status | Finish immediately | Menu reopens | Row moved, needed another click | Small |
| Developer | Finished | Confirm result | Row remains visible | Folded with canceled work | Small |
| Developer | Blocked | Explain | Reason prompt | Status alone | Medium |
| Developer | Phone Menu | My report | Report opens | Company on first selection | Medium |
| Developer | Report | Reuse facts | Prefilled result and risk | History separate, blank field, On track | Large |
| Developer | Phone fields | Enter text | Focus in first box | Values one field early | Large |
| Developer | Radio buttons | Change risk | Arrow keys select | Tab and Space required in this run | Medium |
| CEO | Needs you | Count problems | One item per issue | Task and report separate | Medium |
| CEO | Today | Read next steps | Plans visible | Empty despite two Next entries | Large |
| CEO | GodsEye | Get cause | One answer | First gives owner, second explains | Small |

## 4. Friction ranked by impact and likely exposure

Frequency below is estimated from the workflow. Four simulated people cannot establish population rates.

| Rank | Where and who | What hurts | Impact × likely exposure |
|---:|---|---|---|
| 1 | Tasks · CEO and Lead | After delegation the exact row needed for confirmation disappears. A second submission could duplicate work. | High × every delegation observed |
| 2 | Today · CEO | An empty message suggests people haven’t reported when they have. That can trigger needless chasing. | High × daily check |
| 3 | Report · Developer | The form defaults to a reassuring status despite a blocked task. It’s easy to send conflicting information. | High × blocked days |
| 4 | Team and project tasks · Lead and CEO | Re-entering the other association risks work missing from one view. | Medium × every paired assignment |
| 5 | Needs you · CEO | Two signals look like two interventions. The report alone explains the fix. | Medium × repeated blocker reports |
| 6 | Status and Channel · Developer | The reason for a block has to travel separately in chat and a report. | Medium × each blocker |
| 7 | Mobile input · Developer | A missed selection and shifted fields could misstate work. Device reproduction needed. | High × uncertain |
| 8 | Task groups · Developer and Admin | Counts lag edits and rows move while a person is still clicking. | Medium × successive changes |
| 9 | GodsEye · CEO | Two waits exceed 9 seconds each. The narrow answer leaves the cause out. | Medium × questions |
| 10 | Project setup · CEO | Team lead and project lead are independent without explanation. | Medium × project creation |
| 11 | Home · Admin and CEO | Temporary workspace name and missing navigation look like lost access. | Medium × loading |
| 12 | Mine · Developer | Due order takes a second scan. Finished work is hidden with canceled items. | Small × daily |
| 13 | Reports · Lead | Empty period gives no distinction between absent reports and no trouble. | Medium × early adoption |
| 14 | Team setup · CEO and Admin | Creator joins each team and counts toward reporting. Sales has no lead. | Medium × setup |
| 15 | Navigation · CEO | Start, New and Create are three stages. Projects expands while Teams navigates. | Small × setup |
| 16 | Add people · CEO | Serialized adds cost time as the roster grows. | Small × each member |
| 17 | Report controls · Developer | Arrow keys did not select a different radio choice. | Medium × keyboard use |

## 5. Reward moments

- **CEO** — “Everyone in TEST Company reads and posts here.” tells me exactly where the announcement goes. The lead confirmation names both person and team.
- **Admin** — Back restored the exact People tab. The workspace roster showed team membership separately from team leadership.
- **Lead** — The team defaults to “Everyone”. Once a block exists, I get a count and a named row without filtering.
- **Developer** — “Mine” cuts the company down to two tasks. The quoted reply keeps the question attached to the request. The saved report shows both the words and the finished task.
- **CEO again** — The second answer connects completed work, person, missing access and linked tasks. “Show in Reports” lets me check it myself.

## 6. Words people would change

| On screen | Who hesitated and why | Their wording |
|---|---|---|
| “Hi TEST,” | Everyone shares the same first word | “Hi TEST Lead,” or the actual account name |
| “You’re set.” | CEO still has no teams | “Start by creating a team” |
| “Start a team” / “New team” / “Create Team” | CEO sees three actions for one intention | “Create team” |
| “Start a project” / “New project” | CEO expects one form | “Create project” |
| “Your teams” | Admin wonders whether others are accessible | “Teams I’m in” |
| “No lead” | Admin wonders whether setup is incomplete | “No team lead assigned” |
| “Lead” / “Member” / “Tech Lead” | CEO and Admin need scope | “Project lead”, “Workspace role”, “Job title” |
| “Task” / “Error” / “Todo” | Lead has to distinguish two types of work | “Assigned task”, “Bug”, “Personal to-do” if those meanings apply |
| “Mine” | CEO expects work they created | “Assigned to me” |
| “Nothing from this team in these days.” | Lead wants a time range | “No team updates or finished tasks this week” |
| “Show 1 finished and canceled” | Developer wonders which happened | “Show 1 finished task” for this case |
| “Anything in your way” / “In the way” | Developer entered a specific dependency | “What’s blocking you?” / “Blocked by” |
| “Needs you” | CEO cannot tell who must act | “Needs attention” with the requested person |
| “No plans shared yet.” | CEO sees submitted next steps elsewhere | “No plans for today” with the dates used |
| “EOD report item” | CEO wants the person’s own words | “From today’s update” |

## 7. Learning

The CEO got from “New team” to a confirmed Sales roster in about 11 seconds after learning the route. Engineering also required an extra person and a lead, so this is not a controlled speed comparison. The Lead’s second assignment took about 13 seconds including going back to the team, versus 35 seconds from opening the first form to returning to Engineering. The second time the choices were familiar, but both required selecting the project and returning to the team. The Developer learned to wait for status groups to settle. The CEO learned that asking about both progress and cause worked better than a yes/no question.

## 8. Bugs and reproducible observations

| Screen and steps | Expected | Observed | Evidence and limits |
|---|---|---|---|
| Tasks → Mine → change Android to In Progress, then Finished. Change reset to Blocked. | Row, group and total agree | New status appears while old group or total remains. Then list regroups. | Transient mismatch across three transitions. Final values correct. |
| Sales → New task → Create task | Updated total alongside saved row | Old total briefly shown, then two tasks | Once. Both persisted. |
| Home → reload with CEO signed in | Stable workspace identity | Temporary “TEST CEO, CEODesk” and minimal navigation before TEST Company returned | Also seen on Admin entry. No evidence of access loss. |
| CEO Home → Today → open report → Show in Reports | Empty state explains which plans qualify | “No plans shared yet” survived reload. Both same-day reports had Next text. | Confirmed wording discrepancy. If Today intentionally uses yesterday’s plans, the date rule remains unclear. No missing record established. |
| Developer → My report at 390 × 844 → focus On track → Right twice | Radio selection moves | On track stayed selected. Tab twice and Space selected Blocked. | One keyboard run. Retest in a physical browser with keyboard. |
| Emulated menu → My report. Later select first text box and enter three lines via Tab. | Intended destination and field order | Company opened once. First field later contained the second intended line. | Two targeting anomalies, each seen once. Emulation or automated selection may be responsible. Keyboard recovery worked. No incorrect report submitted. |

The jump to “Mine” was observed after all four delegated saves. It is a repeatable navigation result. Whether intended or accidental, the task remained available elsewhere. No crash, persistent blank page or lost task was established.

## 9. The people’s wishes

- **CEO** — “Show me one problem with the task, the reason and who can fix it. Tell me which day the plans came from.”
- **Admin** — “Tell me if the founder has to count as a reporting member of every team they start.”
- **Lead** — “Let me add the next task right here. Keep the team and project until I change them.”
- **Developer** — “When I mark something blocked, let me say why once. Show that in my update and ask whether I’m still blocked.”

## 10. [prior knowledge] notes

- **[prior knowledge]** Earlier testing context included briefing and GodsEye terminology. I used the visible Home explanation and question box as the entry points. I did not consult earlier reports, source, documentation or database records.
- **[prior knowledge]** The supplied account description already called TEST Lead the Engineering lead. The live CEO view said “No teams yet.” I followed that state, used “Make lead” and checked the resulting role before entering Virgo.
- **[prior knowledge]** The account context identified Virgo. The CEO’s live add-person list supplied the other staff identities for matching Chrome profiles. Each workspace name was checked before changes.
- This was one sequential simulation. Earlier personas’ actions were visible to later ones. Their first clicks followed the goals and visible labels. Independent human first impressions and the next calendar day remain outside the evidence.

