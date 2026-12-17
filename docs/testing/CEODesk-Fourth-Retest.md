# CEODesk · Fourth retest

16 December 2026 · TEST Setup Company · localhost:3000

## 1. Summary

The owner guide advanced through all three steps. The sidebar unlocked in stages.  
**The Teams shortcut opened a locked screen.** Reports and GodsEye also opened in the shortcut sequence. Direct addresses briefly showed locked pages.  
Removing the last task returned Home to Step 3 until reload. The first private sign-in interval was missed. User cleanup is pending.  
Pass **34** · Fail **4** · Pending **2** · Unverified **1** · 41 total

## 2. Step table

| Step | Message shown | Button | Step number | Nav places | Changed without reload | Seconds to text | Text to button (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Owner alone | Welcome to TEST Setup Company… | Invite your team | 1 of 3 | Search, Home, Docs | Yes | 3.735 | 3.902 |
| Waiting | Your invite is on its way… | Create a team | 2 of 3 | Add Teams | Yes | 4.317 | 0.208 observed |
| Joined | TEST has joined… | Create a team | 2 of 3 | Same as waiting | Yes | ≤14.746 | 1.320 observed |
| Team ready | TEST Setup Team is ready… | Add a task | 3 of 3 | Add Notifications, Tasks, Projects, Channels and Reports | Yes | 2.248 | 1.765 |
| Owner done | You’re set… | Write today’s report | None | Add Ask GodsEye | Yes | 0.813 | 3.181 |
| Member | Before you finish today… | Write today’s report | None | Search, Home, Notifications, Tasks, Teams, Channels, Reports, Docs | Yes | ≤12.710 | Already complete |

All six messages matched the requested words. The owner button was absent in the first text sample and present at completion for each stage. The step 1 button returned with the welcome text on reload. Step 3 returned in 0.571 s. No skip input was attempted because the ordered steps required waiting.

Chrome accessibility snapshots expose the full string before visual typing ends. The intervals measure first observable text to button, not individual characters. The waiting dialog hid part of the transition. Member timing and the joined state include profile switching. A and D were signed in separately.

Fast below 2 s, Acceptable 2–5 s, Slow above 5 through 15 s, Too slow above 15 s. Step 1, waiting and team ready were Acceptable. Owner done was Fast. Join observations were within 15 s. No observed transition exceeded 30 s.

## 3. Lock checks

| Step | Route | Observation | Result |
| --- | --- | --- | --- |
| V2.1 | Search → Tasks | Listed Teams, Tasks, Channels, Projects, Reports and GodsEye. Tasks selection kept Home over 3 s. | Pass |
| V2.2 | ⌘I | Home remained. | Pass |
| V2.2 | ⌘G | No teams yet and Create the first team appeared after 0.388 s. | Fail |
| V2.2 | ⌘J then ⌘E | Reports and GodsEye appeared after leaving Home with ⌘G. Each stayed locked when retried from fresh Home. | Fail in sequence |
| V2.3 | ?view=teams | Empty team view at 2.306 s. Home at 3.150 s. | Fail |
| V2.3 | ?view=eod | Reports at 1.565 s. Home at 2.341 s. | Fail |
| V2.3 | ?view=godseye | GodsEye at 1.302 s. Home at 2.056 s. | Fail |
| V2.4 | Docs and People | Both opened as allowed. | Pass |
| V5.3 | ⌘E at step 3 | Home stayed visible. | Pass |

## 4. Regression

| ID | Account | Result | Seconds | Observation |
| --- | --- | --- | --- | --- |
| V9.1 | A | Pass | 2.322 | All ten owner destinations, regular lists and no step. |
| V9.2 | B | Pass | 1.564 | Full admin sidebar and regular lists. |
| V9.3 | C | Pass | 1.670 | Projects and GodsEye visible. No setup step. |
| V9.4 | B | Unverified | 16.424 | Private TEST Admin session had all destinations on first app sample. Stable for 5.3 s. No forced redirect observed. |
| V9.5 | C | Pass | 9.671 | Engineering team opened on its Tasks tab. |

## 5. New problems

| Step | Screen description | Expected | Observed |
| --- | --- | --- | --- |
| V1.1, V1.5 | Home message region above the primary action | Welcome on initial load | Accessibility text briefly contained You’re set. Visual flash unconfirmed. |
| V2.2 | Short sidebar beside No teams yet and Create the first team | Welcome stays visible | ⌘G opened the empty team view. Reports and GodsEye could then open. No locked-page action was submitted. |
| V2.3 | Teams empty state, Reports heading or GodsEye heading before welcome | Home only | Each destination appeared in Chrome’s accessibility tree before Home. No exact frame timing. |
| V7.2 | Step 3 of 3 and Add a task appeared again. Ask GodsEye missing. | Full navigation stays available after deletion. | The owner had to reload to recover the completed state. |
| V5.4 | No projects yet under Projects, channel heading still in main pane | Projects page opens | Sidebar expanded. Strict page-opening check failed. This may be the intended design. |

## 6. Full step record

UTC, 16 December 2026. Times include browser automation. Live changes use first observable text where requested. Multiple actions use the primary action and list other timings in the inference. SQL times cover request to response. A dash means no measurement. Screen descriptions come from the active Chrome accessibility view.

A · ceodesk2003@gmail.com, B · hair.stylist3002@gmail.com, C · virgoai2003@gmail.com, D · setthi2003@gmail.com. Six app tabs reloaded. A stayed in one Chrome profile. The only invitation was opened from D’s Gmail inbox. All direct database calls were SELECT.

Original TEST Company · 0405c32b-0453-4d10-82e9-4b58077e18cc  
TEST Setup Company · b7d1c51a-f940-4ef4-877d-a02e878d215d

V8 and existing-session checks ran while V7 confirmation was pending. The lead address was checked before the private admin sign-in.

| ID | Account | Action | Expected result | Actual result | Result | Start | Visible | Seconds | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| V0.1 | — | Run the query below. Record the result. | The time of the database. | 2026-12-16 05:06:16.037635 UTC. | Pass | 05:06:07.867 | 05:06:16.128 | 8.261 | Database clock read once. |
| V1.1 | A | Open the workspace list ("Switch workspace" in the account menu). Choose "Create another workspace". Make the workspace **TEST Setup Company**. | The app opens the new workspace on Home. | Home opened as TEST CEO. | Pass | 05:06:41.766 | 05:06:44.978 | 3.212 | Initial accessibility text briefly said You’re set. |
| V1.2 | A | Look at Home. Do not click. | "Hi TEST," at the top. The step 1 message types itself out. After it is complete, the button "Invite your team" and the text "Step 1 of 3" appear. There are no lists (Yesterday, Needs you, Today) and no Ask GodsEye box. | Hi TEST, exact welcome, Invite your team and Step 1 of 3. No lists or ask box. | Pass | 05:06:45.501 | 05:06:49.403 | 3.902 | Welcome first observed 3.735 s after create. Button followed 3.902 s later. |
| V1.3 | A | Look at the nav. | Only Search, Home and Docs, and the account name at the bottom. There is no Notifications, Tasks, Teams, Projects, Channels, Reports or Ask GodsEye. | Search, Home, Docs and account only. | Pass | 05:06:57.400 | 05:06:57.484 | 0.084 | Expected initial restrictions. |
| V1.4 | A | Open the account menu. | It has "Invite people" and "People". | Invite people and People present. | Pass | 05:06:57.484 | 05:06:58.276 | 0.792 | Owner controls available. |
| V1.5 | A | Reload the page. | The step 1 message shows at once, with no typing. The button is there at once. | Welcome and button returned together after loading. | Pass | 05:06:58.766 | 05:07:01.013 | 2.247 | You’re set briefly appeared in accessibility text before welcome. |
| V1.6 | — | Run the query below. Record the `id` as `[WS2]`. | 1 row. A is the only member. 0 teams, 0 tasks, 0 invitations. | b7d1c51a-f940-4ef4-877d-a02e878d215d. One member, zero teams, tasks and invitations. | Pass | 05:07:05.049 | 05:07:12.145 | 7.096 | People showed CEO alone. |
| V2.1 | A | Open Search (Ctrl K or ⌘ K). Choose a place that is locked, for example Tasks or Teams, if Search shows it. | The app shows Home. It does not show the locked page, also not for a short moment. Record if Search lists locked places (this is not a failure; record it as a note). | Search listed locked entries. Tasks returned Home. | Pass | 05:08:24.735 | 05:08:25.536 | 0.801 | No Tasks content observed over 3 s. |
| V2.2 | A | Press the shortcut for Tasks (Ctrl I or ⌘ I). Then the shortcut for Teams (Ctrl G or ⌘ G). Then Reports (Ctrl J or ⌘ J). Then Ask GodsEye (Ctrl E or ⌘ E). | Each time, Home stays on the screen. | ⌘G opened No teams yet and Create the first team. ⌘J and ⌘E then opened Reports and GodsEye. ⌘I stayed home. | Fail | 05:08:13.462 | 05:08:13.850 | 0.388 | Timing is isolated Teams reproduction. J and E stayed Home from a fresh Home state. |
| V2.3 | A | In the address bar, add `?view=teams` to the address of the workspace and open it. Then try `?view=eod` and `?view=godseye`. | Each time, the app shows Home with the step 1 message. | All three returned Home after showing locked content. | Fail | 05:08:33.623 | 05:08:36.773 | 3.150 | Teams 3.150 s, Reports 2.341 s, GodsEye 2.056 s to Home. See lock table. |
| V2.4 | A | Open Docs from the nav. Then open People from the account menu. | Both pages open. They are not locked. | Docs opened. People showed CEO alone in 1.638 s. | Pass | 05:09:03.939 | 05:09:08.579 | 4.640 | Both allowed. |
| V3.1 | A | Go to Home. Click "Invite your team". Invite the email of account D as a member. Do not choose a team (for an owner, the team is optional). Send. Record `start` at the click on Send. | The invite window closes. Without a reload, Home types the step 2 message "Your invite is on its way. …". Then "Create a team" and "Step 2 of 3" appear. Record `seconds` from Send to the start of the new message. | Invite sent. Correct waiting text, Create a team, Step 2 of 3. | Pass | 05:09:18.122 | 05:09:22.439 | 4.317 | Button at 4.525 s. Observed text-to-button interval 0.208 s. No team field shown. |
| V3.2 | A | Look at the nav. | Teams is now in the nav. Tasks, Projects, Channels, Reports, Notifications and Ask GodsEye are still not there. | Only Teams added. | Pass | 05:09:27.487 | 05:09:27.571 | 0.084 | Locks maintained in sidebar. |
| V3.3 | A | Click Teams in the nav. | The list opens under Teams. It says "No teams yet." and has "New team". | No teams yet. New team available. | Pass | 05:09:27.572 | 05:09:28.129 | 0.557 | Correct empty state. |
| V3.4 | — | Run the query below. | 1 row, `status` = `pending`, `expires_at` in the future. | One pending member invitation to setthi2003@gmail.com. | Pass | 05:09:40.382 | 05:09:48.177 | 7.795 | Expires 23 Dec 05:09:18 UTC. |
| V4.1 | D | In the browser profile of D, open the invite link from the email inbox of D. Accept. Finish the steps that the app shows. Record `start` at the last click. | D is in TEST Setup Company, on Home. | Member Home visible by 05:11:10.251. Signed-in Gmail link accepted automatically. | Pass | 05:10:57.541 | 05:11:10.251 | 12.710 | Last click was Join workspace in D’s email. Upper bound. Acceptance screen at 2.297 s. |
| V4.2 | A | Look at Home of A. Do not reload. | Without a reload, Home types a new step 2 message: "TEST has joined. Next, create a team, so people and their work have a home." Then "Create a team" and "Step 2 of 3". Record `seconds` from V4.1 `start` to the start of the new message. | TEST has joined. Step 2 and Create a team visible by 05:11:13.607. | Pass | 05:10:57.541 | 05:11:12.287 | 14.746 | First observation includes profile switch. Button followed 1.320 s later. No reload. |
| V4.3 | D | Look at the nav and Home of D. | Nothing is locked for D: D has Home, Notifications, Tasks, Teams, Channels, Reports and Docs (D is a member, so no Projects and no Ask GodsEye, as before). D has no step 1 to 3 message and no "Step x of 3". If D has no daily report in the last 7 days in this workspace and there is no briefing, Home shows the message "Before you finish today, send a two-minute report. …" with "Write today’s report". | Exact member prompt, Write today’s report, no step. All expected member places visible. | Pass | 05:11:20.827 | 05:11:20.906 | 0.079 | First typing and button onset missed during automatic join. |
| V4.4 | — | Run the queries below. | D is a member of `[WS2]` with role `member`. The invitation has `status` = `accepted`. | TEST CEO admin, TEST Developer member. Invitation accepted at 05:10:59.910 UTC. | Pass | 05:11:25.957 | 05:11:38.269 | 12.312 | Database response about 2.369 s after the email click. |
| V5.1 | A | On Home, click "Create a team". Name it **TEST Setup Team**. Create. Record `start` at the click. | The window closes. Home types "TEST Setup Team is ready. Now add the first task and give it an owner. …". Then "Add a task" and "Step 3 of 3". | Exact team-ready text and Add a task. Step 3 of 3. | Pass | 05:11:57.236 | 05:12:01.249 | 4.013 | Message at 2.248 s. Button followed 1.765 s later. |
| V5.2 | A | Look at the nav. | Notifications, Tasks, Teams, Projects, Channels, Reports and Docs are there. Ask GodsEye is still not there. TEST Setup Team is in the Teams list. | TEST Setup Team listed. All work pages available. GodsEye absent. | Pass | 05:12:01.250 | 05:12:01.370 | 0.120 | Correct sidebar. |
| V5.3 | A | Press the shortcut for Ask GodsEye (Ctrl E or ⌘ E). | Home stays on the screen. | Home retained Add a task over 2.5 s. | Pass | 05:12:01.474 | 05:12:01.886 | 0.412 | ⌘E blocked. |
| V5.4 | A | Open Reports, then Channels, then Projects from the nav. | Each page opens. | Reports opened. Channels opened in 0.845 s. Projects expanded in 0.590 s with No projects yet. | Fail | 05:12:10.141 | 05:12:10.694 | 0.553 | Channel stayed in main pane. Projects is a sidebar list, not a separate page. |
| V6.1 | A | Go to Home. Click "Add a task". | The Tasks page opens, and the new-task form is open. | Title field opened, CEO preselected. | Pass | 05:12:12.783 | 05:12:13.643 | 0.860 | Tasks heading confirmed when form closed. |
| V6.2 | A | Make the task **TEST Setup task**, owner TEST CEO, team TEST Setup Team. Save. Record `start` at the click on Save. | The task is saved and shows in Tasks. | CEO-101 TEST Setup task appeared, Pending. | Pass | 05:12:28.774 | 05:12:30.401 | 1.627 | SQL verified team and CEO. This workspace has its own task numbering. |
| V6.3 | A | Look at the nav. | Ask GodsEye is now in the nav. All places are there. | Full owner navigation including Ask GodsEye. | Pass | 05:12:30.495 | 05:12:30.593 | 0.098 | Unlocked after save. |
| V6.4 | A | Go to Home. | There is no "Step x of 3". If there is no briefing and no daily report in the last 7 days: the message "You’re set. Each evening, people send a two-minute report. …" types out, and then "Write today’s report" appears (no step number). The Ask GodsEye box appears after the message. Lists that are all empty are not shown. | Exact You’re set text, report button, Ask box, no step or empty lists. | Pass | 05:12:30.594 | 05:12:34.588 | 3.994 | Text at 0.813 s. Button followed 3.181 s later. Ask box present at completion. |
| V6.5 | A | Click "Write today’s report". | The Reports page opens with the report form for today. | Reports opened with today’s form. | Pass | 05:12:42.151 | 05:12:42.979 | 0.828 | On track preselected. |
| V6.6 | A | Send a short daily report (Done: "TEST setup check", status On track). Go to Home. | The "You’re set" message is gone. Home shows the normal page with the lists. | Submitted TEST setup check. Normal Home with Yesterday, Needs you and Today. No prompt. | Pass | 05:12:44.252 | 05:12:45.686 | 1.434 | Send 0.841 s, Home 0.593 s. Lists showed empty-state text. |
| V6.7 | — | Run the query below. | 1 team, 1 task, 1 report in `[WS2]`. | One team, one task, one report. | Pass | 05:12:58.495 | 05:13:08.030 | 9.535 | Task owner and team matched the form. |
| V7.1 | A | Open TEST Setup task. Delete it. | The task is deleted. | CEO-101 deleted notice in TEST Setup Company. | Pass | 05:18:22.232 | 05:18:23.310 | 1.078 | Only TEST Setup task was removed after confirmation. |
| V7.2 | A | Look at the nav and Home. Then reload. | All places stay in the nav, also after the reload. Home does not show "Add a task" or "Step 3 of 3". | Before reload, Ask GodsEye disappeared and Home showed Step 3 and Add a task. Reload restored all places and normal Home. | Fail | 05:18:32.154 | 05:18:35.359 | 3.205 | Home reached in 0.614 s before reload. Same browser. Completion did not persist continuously. |
| V8.1 | D | On Home of D in TEST Setup Company: if the message "Before you finish today, send a two-minute report. …" shows, click "Write today’s report". If it does not show, record why (a briefing is shown, or D already has a report). | The Reports page opens with the report form. | D saw the prompt and opened Reports. | Pass | 05:14:35.277 | 05:14:36.452 | 1.175 | On track selected. |
| V8.2 | D | Send a short daily report. Go to Home. | The message is gone. | Sent TEST verified member access. Normal lists returned, prompt gone. | Pass | 05:14:46.257 | 05:14:48.470 | 2.213 | Send 1.128 s, Home 1.085 s. |
| V9.1 | A | Switch to TEST Company. Look at the nav and Home. | All places are in the nav, including Ask GodsEye. No "Step x of 3" message. The briefing (if there is one) and the lists show as before. | All ten owner destinations, regular lists and no step. | Pass | 05:18:44.037 | 05:18:46.359 | 2.322 | Original workspace showed four people. |
| V9.2 | B | Sign in as B. Open TEST Company. | All places are in the nav for an admin. No step message. | Full admin sidebar and regular lists. | Pass | 05:14:50.745 | 05:14:52.309 | 1.564 | Existing Hair session. No setup step. |
| V9.3 | C | Sign in as C. Open TEST Company. | The nav of a lead is as before (Projects and Ask GodsEye are there). No step message. | Projects and GodsEye visible. No setup step. | Pass | 05:14:54.074 | 05:14:55.744 | 1.670 | Existing Virgo session. Regular lists settled afterward. |
| V9.4 | B | In a new private window (no saved app state), sign in as B and open TEST Company. Watch the nav for the first 5 seconds. | The nav can start small and then show all places within a few seconds. Record how many seconds. After that, no place disappears. B is never sent to Home by force. | Private TEST Admin session had all destinations on first app sample. Stable for 5.3 s. No forced redirect observed. | Unverified | 05:20:05.838 | 05:20:22.262 | 16.424 | Re-sign-in includes Google time. First-ever private sign-in was not timed. Private Tasks reload took 2.978 s and stayed on Tasks. |
| V9.5 | C | Open TEST Company with `?view=teams` in the address. | The Teams page opens. It is not redirected to Home. | Engineering team opened on its Tasks tab. | Pass | 05:15:05.504 | 05:15:15.175 | 9.671 | Upper bound to observation. No forced Home observed. |
| V10.1 | User | **Stop. Ask the user to do this step.** The user signs in as A, opens TEST Setup Company → People → "Delete workspace", and confirms. Wait until the user says that it is done. Record the time that the user gives. | The workspace is deleted. | Pending | Pending | — | — | — | Awaiting preceding step. |
| V10.2 | — | Run the query below. | All counts are 0. | Pending | Pending | — | — | — | Awaiting preceding step. |

