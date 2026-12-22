# CEODesk · Retest 43 · Drishti Labs

## 1. Summary

Tuesday, 22 December 2026 in India. **8 Pass / 0 Fail / 0 Unverified**, including S0.  
Rohan saw “Platform” and “Led by Priya Nair” on Signal Pilot (Phase 2).  
All three summaries matched the visible rows. Open tasks totaled 13 for Arjun, 4 for Kavya and 9 for Rohan.  
Kavya could choose only Vision AI people. Cancel left both original projects in place.

## 2. Results by item

|Item|Result|Steps|Evidence|
|---|---|---|---|
|F1 · Team and lead names|Works|P1, L1, M1, M2|All rows named a team and lead. Arjun and Rohan saw the same team and lead for Signal Pilot.|
|F2 · Project totals|Works|P1, L1, M1|Project counts, open tasks, blocked tasks and open errors matched all three sets of rows.|
|New project restrictions|Works|L2|One team, five eligible people including Kavya. No other person was offered.|

## 3. Screen text

The tables follow screen order. A zero in Blocked or Errors means the row omitted that label. Done counts are included for reference. People can belong to multiple projects, so the people column is not added.

### P1 · Arjun Rao, CEO

> 3 projects, 13 open tasks, 3 blocked, 3 open errors.

|Project|Team|Lead|Open|Done|Blocked|Errors|People|
|---|---|---|---:|---:|---:|---:|---:|
|Face clean-up v2|Vision AI|Kavya Iyer|4|0|1|1|4|
|Signal Pilot (Phase 2)|Platform|Priya Nair|9|4|2|2|9|
|TrafficEye v1 · Completed|Vision AI|Kavya Iyer|0|11|0|0|8|

**Sums** — 3 projects, 13 open, 15 done, 3 blocked, 3 open errors. All four figures in the sentence match.

The open count was 4 + 9 + 0 = 13. The previous count was 17.

### L1 · Kavya Iyer, team lead

> 2 projects, 4 open tasks, 1 blocked, 1 open error.

|Project|Team|Lead|Open|Done|Blocked|Errors|People|
|---|---|---|---:|---:|---:|---:|---:|
|Face clean-up v2|Vision AI|Kavya Iyer|4|0|1|1|4|
|TrafficEye v1 · Completed|Vision AI|Kavya Iyer|0|11|0|0|8|

**Sums** — 2 projects, 4 open, 11 done, 1 blocked, 1 open error. All four figures in the sentence match.

The open count was 4 + 0 = 4. The previous count was 10. Open errors fell from 2 to 1.

### L2 · New project

The top-right “New project” button opened a blank form. “Project name” and “Goal” remained empty. The goal placeholder was “What is this project for?”

|Field|Choices in screen order|
|---|---|
|Team|Vision AI (selected)|
|Lead|You (selected), Arjun Rao, Rohan Das, Sneha Kulkarni, Imran Shaikh|
|People · Add a person|Arjun Rao, Rohan Das, Sneha Kulkarni, Imran Shaikh|

“You” was Kavya Iyer. Her entry read “You lead”. She was already included, which accounts for the four other people in “Add a person”. Neither Priya Nair nor Meera Pillai appeared. Each menu was closed with Escape. No choice was changed. “Create project” was disabled.

After “Cancel”, the window closed. The page still showed “Face clean-up v2” and “TrafficEye v1” with “Completed”. The summary remained “2 projects, 4 open tasks, 1 blocked, 1 open error.”

### M1 · Rohan Das, member

> 2 projects, 9 open tasks, 2 blocked, 2 open errors.

|Project|Team|Lead|Open|Done|Blocked|Errors|People|
|---|---|---|---:|---:|---:|---:|---:|
|Signal Pilot (Phase 2)|Platform|Priya Nair|9|4|2|2|9|
|TrafficEye v1 · Completed|Vision AI|Kavya Iyer|0|11|0|0|8|

**Sums** — 2 projects, 9 open, 15 done, 2 blocked, 2 open errors. All four figures in the sentence match.

Signal Pilot showed “Platform” and “Led by Priya Nair”. “No lead” did not appear. Rohan had no “New project” button in the sidebar or page header.

### M2 · Signal Pilot header

> Signal Pilot (Phase 2)  
> Run TrafficEye on 40 live signals, keep it fast and correct at night and in rain, and get ready for a second city.  
> Platform, Field & Partnerships, Vision AI  
> 9 people · Led by Priya Nair · 9 open tasks · 2 blocked

The avatar group showed “+3”. The project header listed all three teams. The Projects row identified Platform. Both views agreed on the lead and the open and blocked counts.

### D1 and M3 · Entry and exit

Home showed “Hi Arjun,” and “Arjun Rao, Drishti Labs”. After the last project check, Home showed “Hi Rohan,”. “Leave demo” returned to “Try the demo” at `/demo`. No new notice or error appeared.

## 4. User actions

S0 was the only request. The chat did not expose exact request and reply times. The user replied “yes” before navigation at 09:53:20.832 UTC.

> Action needed: S0. For Retest 43, I’ll use the previously supplied demo URL and password.
>
> I’ll check the Projects page as CEO, team lead and member. As team lead, I’ll open “New project” and close it with Cancel.
>
> I won’t create, change or delete anything, ask GodsEye, sign in to Google, or include the password in the report.
>
> Do you approve?

## 5. New problems

No new product problem was observed in the tested scope. The available desktop window was 1440 × 847, 13 px shorter than requested.

## 6. Full step record

W1 was a fresh Chrome Incognito window. Three old signed-out demo tabs were closed before entry. Times are UTC on 22 December 2026. Each interval measures the primary click through the first observed result and includes browser-control overhead. L1 and M1 use the All projects click. The role changes are recorded below. The two- and five-second readings confirmed the displayed results and are excluded from response times.

|ID|Window|Person|Action|Expected result|Actual result|Result|start|visible|seconds|Inference|
|---|---|---|---|---|---|---|---|---|---|---|
|S0|—|User|Approve scope|Read only, Cancel allowed|yes|Pass|—|—|—|Untimed|
|D1|W1|Arjun Rao|Open the demo|CEO Home|Arjun Rao, Drishti Labs|Pass|09:53:29.789|09:53:35.248|5.459|Too slow|
|P1|W1|Arjun Rao|All projects|Three rows and matching totals|3 projects, 13 open, 3 blocked, 3 errors|Pass|09:53:40.358|09:53:41.457|1.099|Acceptable|
|L1|W1|Kavya Iyer|All projects|Two Vision AI rows and matching totals|2 projects, 4 open, 1 blocked, 1 error|Pass|09:54:00.096|09:54:01.275|1.179|Acceptable|
|L2|W1|Kavya Iyer|Open New project, inspect menus, Cancel|Vision AI only, no creation|Five eligible people. Two projects remained|Pass|09:54:11.259|09:54:12.071|0.812|Fast|
|M1|W1|Rohan Das|All projects|Correct team, lead and totals, no creation button|Platform, Priya Nair. 2 projects, 9 open, 2 blocked, 2 errors. No creation button|Pass|09:55:13.651|09:55:14.304|0.653|Fast|
|M2|W1|Rohan Das|Open Signal Pilot|Read project header, return Home|9 people, Priya Nair, 9 open, 2 blocked|Pass|09:55:25.933|09:55:26.819|0.886|Fast|
|M3|W1|Rohan Das|Leave demo|Demo entry|Try the demo|Pass|09:55:42.917|09:55:43.967|1.050|Acceptable|

|Additional action|UTC start–visible|Seconds|
|---|---|---:|
|L1 · Team lead to Kavya’s Home|09:53:52.382–09:53:54.992|2.610|
|L2 · Cancel|09:54:55.870–09:54:56.689|0.819|
|M1 · Member to Rohan’s Home|09:55:05.684–09:55:08.634|2.950|
|M2 · Home|09:55:37.266–09:55:37.813|0.547|

|Screen|Two-second reading UTC|Five-second reading UTC|
|---|---|---|
|P1|09:53:43.533|09:53:46.520|
|L1|09:54:03.289|09:54:06.288|
|L2 after Cancel|09:54:58.697|09:55:01.692|
|M1|09:55:16.372|09:55:19.369|
|M2|09:55:28.830|09:55:31.852|

## 7. What changed

Nothing was created, changed or deleted in Drishti Labs or TEST Company. No GodsEye question, database query, message or Google sign-in was made. The demo session ended.

