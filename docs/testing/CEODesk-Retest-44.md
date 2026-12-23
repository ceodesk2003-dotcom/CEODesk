# CEODesk · Retest 44 · Floating search and report authors

## 1. Summary

Wednesday, 23 December 2026 in India. **10 Pass / 0 Fail / 3 Unverified**, including S0.  
The bottom bar replaced both old search locations. Its resting visibility matched all six page checks.  
The focused and collapsed states matched. Animation timing and phone keyboard placement remain unverified.  
Home returned CEO-130 with both filters. All three member report rows named their authors.

## 2. Results by item

|Item|Result|Steps|Evidence|
|---|---|---|---|
|F1 · Resting bar|Works|A1|One centered bottom field. Rows faded under it. No sidebar or greeting search.|
|F2 · Active bar|Partly works|A2–A4, P1|The visible states matched, including the four-line field. The three incomplete checks reflect capture limits.|
|F3 · Keyboard results|Works|A6|Enter opened CEO-114. Arrows selected the expected rows. Escape preserved Tasks.|
|F4 · Home search|Works|A5, P1|The desktop answer showed the expected task. The phone answer showed three lists. Clearing restored Home.|
|F5 · Message pages|Works|A7|All six pages matched. Company search opened and closed without sending a message.|
|F6 · Member names|Works|M1, M2|All report authors were named. No People result appeared for Priya Nair.|

## 3. Screen text

The tables preserve the returned excerpts, including repeated titles and fragments ending mid-sentence. The phone preview shortened some lines with an ellipsis. The tables use the full text exposed by those rows. Search and page results were checked again after 2 and 5 seconds.

### A1 · Home at rest

The rounded “Search” field was centered over the content area to the right of the sidebar. It had “⌘ K” on the right. The bar stayed at the bottom when Home scrolled. The text and person labels became dimmer toward the bar with no hard edge above it. “New task” remained at the top right.

The sidebar started with “Home”, “Notifications” (2 new), “Inbox” (1 new), “Tasks”, “My report”, “To-do”, then “Workspace”. There was no Search row. “Hi Arjun,” was followed by the briefing, without a search box.

> Yesterday, the teams finished four tasks, including testing the pilot on five new signals, and ten people filed reports. Nine items need your attention, starting with your task to approve the GPU budget for January–March 2027 and Priya Nair's car re-ID speedup waiting for review; seven others also wait.

“Today”, “Needs you” and “Yesterday” appeared below.

### A2 and A4 · Focus and dismissal

|Step|Before|After|Motion|
|---|---|---|---|
|A2|One line, “Search”, ⌘ K|Thin light outline, shortcut hidden, dim “Search” button at right. A panel appeared above. Grey example text changed from “fini” to “messages this week”.|Unverified: motion|
|A4|Four lines, outline, bright button, panel above|Clicking blank space left Home open. The panel, outline and button disappeared. One line showed “blocked tasks in vision ai that are waiting on someone outside the” and ×. No ⌘ K.|Unverified: motion|

The captures did not resolve the order of the fades, movement, growth or shrinkage. Smoothness and the quarter-second duration could not be measured.

Empty-field suggestions, in order, were “Home” ⌘ O, “New task” ⌘ A, “Inbox”, “Notifications” ⌘ U, “Tasks” ⌘ I, “To-do”, “Errors”, “My report” ⌘ J, “Company channel”, “Teams” ⌘ G, “Projects” ⌘ P, “Docs” ⌘ D, “Ask GodsEye” ⌘ E, “People and workspace”, “Switch workspace”, “Keyboard shortcuts” ⌘ /.

### A3 · blocked

“Blocked tasks” appeared above “Tasks”. The Search button had a light fill and dark text.

|Title|Excerpt|Grey line|
|---|---|---|
|Get more GPU hours from the cloud provider|Get more GPU hours from the cloud provider Ask for 8 GPUs instead of 2, so face clean-up v2 trains in 1 week instead of 4.|CEO-130, Blocked, Face clean-up v2, Imran Shaikh|
|Silk Board camera sends no images after 9 pm|Silk Board camera sends no images after 9 pm The camera stops sending images every night after 9 pm, so cars passing Silk Board at night are missed.|ERR-112, Blocked, Signal Pilot (Phase 2), Ananya Bose|
|Sign the data agreement with the second city|Sign the data agreement with the second city The second city wants the pilot. Before we start, both sides sign how camera images are stored and who can see them.|CEO-118, Blocked, Signal Pilot (Phase 2), Meera Pillai|

Last row — Ask GodsEye about “blocked”

The replacement query occupied **four visible lines**.

> blocked tasks in vision ai that are waiting on someone  
> outside the company for a long time now, and also anything  
> about the night cameras at silk board or the gpu hours or  
> the second city agreement please

The entire supplied query fit. It did not require internal scrolling. The Tasks result was “Get more GPU hours from the cloud provider”. Its excerpt was “Get more GPU hours from the cloud provider Ask for 8 GPUs instead of 2, so face clean-up v2 trains”. The grey line was “CEO-130, Blocked, Face clean-up v2, Imran Shaikh”. The final action was “Ask GodsEye about” followed by the same query, truncated visually.

### A5 · blocked tasks in Vision AI

The first × restored “Search” and ⌘ K. On submission the bar kept the query and ×. Under “Hi Arjun,” the briefing was replaced by “Tasks”, “Blocked ×”, “Vision AI ×” and “Blocked 1”. No explanatory sentence appeared.

|Key|Task|Assignment|Project|Due|Status|
|---|---|---|---|---|---|
|CEO-130|Get more GPU hours from the cloud provider|Imran Shaikh, assigned by Kavya Iyer|Face clean-up v2|Due 25 Dec|Blocked|

Clearing restored the A1 briefing and “Today”. For the separate navigation check in A5.5, the query was entered again and submitted once. Tasks showed an empty field. Home reopened with the briefing and Today.

### A6 · Tasks keyboard search

|Query and group|Title|Excerpt|Grey line or shortcut|
|---|---|---|---|
|CEO-114 · Tasks|Night unblur: test GFPGAN and CodeFormer on 500 night faces|—|CEO-114, In review, Face clean-up v2, Sneha Kulkarni|
|CEO-114 · Tasks|Hire 2 ML engineers|For face clean-up v2 and the second city. Needs someone to own it.|CEO-122, Pending, Vision AI|
|CEO-114|Ask GodsEye about “CEO-114”|—|—|
|projects · Go to|Projects|—|⌘ P|
|projects|Ask GodsEye about “projects”|—|—|

Enter opened the CEO-114 task with “In Review”. The bottom bar was empty and at rest. Escape closed the task. For “projects”, the first Down selected Projects, the second selected the GodsEye action, and Up returned to Projects. No action was activated. Escape left the Tasks page open with “projects” in the resting field.

### A7 · Resting visibility

|Page|Expected|Observed|Other text|
|---|---|---|---|
|Inbox|Hidden|Hidden|Inbox|
|Company|Hidden|Hidden|Message everyone (company). @ to mention, # for a task|
|Ask GodsEye|Hidden|Hidden|Ask about your company. · Ask about any task, person, report or doc|
|Vision AI · Channel|Hidden|Hidden|Message Vision AI (team). @ to mention, # for a task|
|Vision AI · Tasks|Visible|Visible|hackathon ×|
|Docs|Visible|Visible|hackathon ×|

On Company, ⌘K focused search with “projects” retained. I replaced that text with “hackathon”. Escape hid search and left the Company composer empty.

|Group and title|Excerpt|Grey line|
|---|---|---|
|Tasks · Train face clean-up v2 on the hackathon photos|Train face clean-up v2 on the hackathon photos Fine-tune the face clean-up model on 1.9 lakh hackathon faces, with|CEO-127, In progress, Face clean-up v2, Sneha Kulkarni|
|Tasks · Plan a students' hackathon to collect face photos|Plan a students' hackathon to collect face photos We don't have enough face photos to train the face model. Plan|CEO-103, Finished, TrafficEye v1, Kavya Iyer|
|Tasks · Clean and label the hackathon face photos|Clean and label the hackathon face photos Remove copies, blurry and tiny faces, and group the photos by person. 2.6 lakh photos|CEO-105, Finished, TrafficEye v1, Imran Shaikh|
|Tasks · Run the Drishti Hackathon (18–19 Oct)|Run the Drishti Hackathon (18–19 Oct) Book the hall, set up the GPU machines, judges, food and prizes. Result|CEO-104, Finished, TrafficEye v1, Farhan Qureshi|
|Tasks · Fine-tune ArcFace on our face photos|ResNet-100 backbone and fine-tune it on the cleaned hackathon faces, so the same person is matched across cameras. Match accuracy|CEO-106, Finished, TrafficEye v1, Sneha Kulkarni|
|Messages · Arjun Rao|Hackathon numbers: 1,140 students, 38 colleges, about 2.6 lakh face photos. Thank you @Kavya Iyer and @Farhan Qureshi for pulling this|Company, 20 Oct|
|Reports · Imran Shaikh’s report|Moved the hackathon face photos to the new storage. Add rain images to the test set|20 Dec, On track, Vision AI|
|Ask GodsEye about “hackathon”|—|—|

### P1 and M1 · silk board

At 390 × 860 in Chrome responsive mode, the rounded bar spanned almost the entire width. It read “Search” without ⌘ K. Tapping it showed the results above and a dim Search button on the right. The button fit and became bright after typing. **Unverified: keyboard.** Chrome did not show an on-screen keyboard.

The table gives the rows in order. Arjun’s phone search showed all six. The Home answer after one Search tap showed the first five under Tasks, Messages and Reports. Clearing restored “Today”. Rohan’s desktop search showed the four rows marked Yes. It had no Messages or GodsEye row.

|Group and title|Excerpt|Grey line|Rohan|
|---|---|---|---|
|Tasks · Silk Board camera sends no images after 9 pm|Silk Board camera sends no images after 9 pm The camera stops sending images every night after 9 pm, so cars passing|ERR-112, Blocked, Signal Pilot (Phase 2), Ananya Bose|Yes|
|Messages · Ananya Bose|Silk Board is still dark after 9 pm. Waiting on the electrician|Platform, 22 Dec|No|
|Reports · Ananya Bose’s report|Tested the new model on 3 edge boxes. Silk Board camera is still off after 9 pm. Update 10 more edge boxes|22 Dec, Blocked, Platform|Yes|
|Reports · Farhan Qureshi’s report|pilot report to the control room. Chased the electrician for Silk Board. Visit the Hebbal signal with Divya|22 Dec, On track, Field & Partnerships|Yes|
|Reports · Ananya Bose’s report|Checked the Silk Board camera at night: power drops after 9 pm. Ask Farhan to get an electrician. Power box problem|21 Dec, At risk, Platform|Yes|
|Ask GodsEye about “silk board”|—|—|No|

### M2 and M3 · Member limits and exit

“Priya” returned “Go to” with the single row “Inbox” and no grey line. No People row appeared for Priya Nair. Escape closed search. “Leave demo” opened “Try the demo” at `/demo`. No new notice or error appeared.

## 4. User actions

S0 was the only request. Exact chat timestamps were unavailable. The reply “yes.” arrived before navigation at 04:47:39.341 UTC.

> Action needed: S0. For Retest 44, I’ll use the previously supplied demo URL and password.
>
> As CEO and Member, I’ll test the new floating search bar, verify search results and author names, and open and close results. I’ll press Search on Home only once per query.
>
> I won’t ask GodsEye, change or delete anything, access TEST Company, or sign in to Google.
>
> Do you approve?

I followed the two separate runs in A5. Each had one Search click. The field was cleared between runs. P1 had one Search tap.

## 5. New problems

No required functional result failed. Two search relevance observations merit review.

|Step|Observed screen|Expected or worth checking|
|---|---|---|
|A6|“CEO-114” returned the correct task first and “CEO-122, Pending, Vision AI” second. The second excerpt did not show the requested key.|Check why CEO-122 matched. The brief required CEO-114 and did not exclude other matches.|
|M2|“Priya” showed only “Go to” → “Inbox”.|The required person restriction worked. The reason for the Inbox suggestion was unclear.|

## 6. Full step record

W1 was Chrome Incognito. The native window measured **1440 × 847**, 13 px shorter than requested. The phone preview was 390 × 860 and was reset to 1440 × 860 before closing the preview. Times are UTC on 23 December 2026. Durations include browser automation overhead. They measure the action to the first observed screen, not animation length or server latency. Results were read again at 2 and 5 seconds. A2, A4 and P1 are conservatively counted as Unverified because one required visual check in each was unavailable.

|ID|Window|Person|Action|Expected result|Actual result|Result|start|visible|seconds|Inference|
|---|---|---|---|---|---|---|---|---|---|---|
|S0|—|User|Confirm scope|Read-only searches|Approved|Pass|—|—|—|Untimed|
|D1|W1|Arjun|Open the demo|CEO Home|Arjun Rao, Drishti Labs|Pass|04:47:46.161|04:47:52.906|6.745|Too slow|
|A1|W1|Arjun|Scroll Home|One floating bar and fade|Matched|Pass|04:48:08.862|04:48:09.979|1.117|Acceptable|
|A2|W1|Arjun|Focus field|Animated opening|End state matched, motion unresolved|Unverified|04:48:19.333|04:48:20.147|0.814|Fast|
|A3|W1|Arjun|Enter blocked, replace with long query|Three tasks, four lines maximum|Three tasks and four lines|Pass|04:48:31.292|04:48:33.856|2.564|Slow|
|A4|W1|Arjun|Click blank space|Animated collapse|One line and ×, motion unresolved|Unverified|04:48:56.960|04:48:58.263|1.303|Acceptable|
|A5|W1|Arjun|Submit Home search|Filtered task and reset|CEO-130, correct filters and reset|Pass|04:49:19.116|04:49:19.896|0.780|Fast|
|A6|W1|Arjun|Enter on CEO-114|Open task and clear field|Correct panel, keys also worked|Pass|04:50:33.748|04:50:34.548|0.800|Fast|
|A7|W1|Arjun|Open Inbox, check six layouts|Four hidden, two visible|All six matched|Pass|04:51:03.149|04:51:03.679|0.530|Fast|
|P1|W1|Arjun|Tap Search at 390 px|Home lists and keyboard clearance|Three lists, no on-screen keyboard|Unverified|04:53:54.282|04:54:00.139|5.857|Too slow|
|M1|W1|Rohan|Search silk board|Named authors|Three reports, two named authors|Pass|04:54:53.311|04:54:53.985|0.674|Fast|
|M2|W1|Rohan|Search Priya|No person row|Inbox only|Pass|04:55:07.182|04:55:07.875|0.693|Fast|
|M3|W1|Rohan|Leave demo|Demo entry|Try the demo|Pass|04:55:13.659|04:55:15.623|1.964|Acceptable|

|Additional action|Start–visible UTC|Seconds|
|---|---|---:|
|A3 long query|04:48:45.753–04:48:46.439|0.686|
|A5 clear answer|04:49:25.456–04:49:26.300|0.844|
|A5 navigation run, Search|04:49:49.366–04:49:50.228|0.862|
|A6 CEO-114 query|04:50:23.126–04:50:23.781|0.655|
|A6 projects query|04:50:47.486–04:50:48.136|0.650|
|A7 Company|04:51:09.167–04:51:09.726|0.559|
|A7 hackathon query|04:51:21.455–04:51:22.187|0.732|
|A7 Ask GodsEye page|04:51:37.287–04:51:37.913|0.626|
|A7 Vision AI Channel|04:51:49.011–04:51:49.592|0.581|
|A7 Vision AI Tasks|04:52:03.057–04:52:03.663|0.606|
|A7 Docs|04:52:09.291–04:52:09.858|0.567|
|P1 phone query|04:53:36.055–04:53:39.982|3.927|
|M1 switch to Member|04:54:38.760–04:54:47.421|8.661|

## 7. What changed

No records were created, edited or deleted in Drishti Labs or TEST Company. No message or GodsEye question was sent. There was no Google sign-in or database query. The demo session ended.

