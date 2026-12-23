# CEODesk · Run 45 · Search in Drishti Labs

## 1. Summary

Wednesday, 23 December 2026, India time. Chrome Incognito, 1440 × 847, 30 searches.  
**M (gte-small)** first appeared at `night c` and ran for free text with two or more words, with exceptions for structured searches.  
**G (gemini-decision-2)** started only after Search on Home, on 9 of 15 presses. Six completed and three were canceled at 2,500 ms.  
Typing alone started 0 G requests. Slow typing produced 30 search requests for the same words that took two in T4.

## 2. The rules I found

### While typing

- **Word search starts at two letters in this sample.** T1 showed five result groups for `s` in the browser only. T15 sent nothing for `n`, then sent W for `ni`. Every other search sent W. A trailing space alone added no request in T15.
- **Meaning search needs more than a single word.** The second word can be incomplete. T15 first sent M at `night c`. T2 used W alone, T3 and T4 used W and M. The questions in T13 and T14 did too.
- **Multiple words are insufficient on their own.** The quoted phrase, exclusion and OR expression used W alone (T8–T10). So did the key (T7), person (T11), status and structured filters (T5, T6, T12). These are observations for these inputs. The key is also one word, so T7 cannot isolate the reason.
- **Typing never sent G**, including CEO questions on Tasks and both roles on Home (T1–T15, H1–H12, R2a–c). Showing an Ask GodsEye option did not itself send a question.

### After one press on Home

| Additional traffic | Searches | What they have in common |
|---|---|---|
| None of the three | H4–H7, H10, R2c | A status, team, person, reporting period, lead lookup or page name was enough to form a block. H7 resolved to Priya Nair even though the preview had no match. |
| W and G | H1 | A single free word. Even one word can trigger G. |
| W, M and G | H2, H3, H11, H12, R2a, R2b | Home searched the records again for these multiword queries. |
| G alone | H8, H9 | Both questions already had W and M results before the press. |

- **Repeat and reload.** H3, H11 and H12 each sent G. H3 was canceled. H11 and H12 completed. The repeat after clearing and the repeat after reload both made fresh requests. This does not establish whether the server uses a cache.
- **Member versus CEO.** Both roles sent all three engines for the camera query. Both sent G for the pilot question. The Member also repeated W and M for that question, while the CEO saw an Ask GodsEye button after G was canceled. The different outcomes do not establish a role restriction. The Member’s blocked filter, like H4, needed no extra call.
- **Typing speed matters.** T4 sent two requests. T15 sent 17 W and 13 M, including six canceled M. The same final groups appeared. This is a reason to measure requests per search as well as response time. The log does not establish how much server work survived cancellation.

### Timing evidence

| Engine and POST path | Started | Completed | Canceled | Completed duration, ms |
|---|---:|---:|---:|---:|
| W · Postgres word search · `/rest/v1/rpc/search_workspace` | 61 | 61 | 0 | 172–686 |
| M · gte-small · `/functions/v1/search-embed` | 31 | 25 | 6 | 428–1,790 |
| G · Home decision · `/api/home/intent` | 9 | 6 | 3 | 326–1,540 |

The engine names follow the supplied path mapping. Chrome measures the request, including network time. Only the decision endpoint reported a separate decision duration. Completed decisions took **315–1,101 ms** in that stage. Requests can overlap, so their durations should not be added to estimate the wait.

| ID | Verified query | Status | Total ms | Checks ms | Decide ms |
|---|---|---|---:|---:|---:|
| H1 | silk | (canceled) | 2500 | — | — |
| H2 | silk board | 200 | 1070 | 1 | 1042 |
| H3 | night camera problem | (canceled) | 2500 | — | — |
| H8 | why is the signal pilot late | (canceled) | 2500 | — | — |
| H9 | what is waiting on the electrician | 200 | 626 | 0 | 605 |
| H11 | night camera problem | 200 | 1540 | 412 | 1090 |
| H12 | night camera problem | 200 | 606 | 1 | 590 |
| R2a | night camera problem | 200 | 326 | 0 | 315 |
| R2b | why is the signal pilot late | 200 | 1120 | 0 | 1101 |

D1 opened Home as Arjun Rao. The sign-in check on the decision path had the warm flag, HTTP 204 and 5,680 ms. It is excluded, as are browser preflight requests. R1 showed Rohan Das. R3 returned to “Try the demo”.

## 3. Search table

T and H used Arjun Rao. R used Rohan Das. **Before / after** separates typing from additional requests after Search. All completed searches showed HTTP 200. **x** means Chrome showed **(canceled)**. Counts include canceled requests. Each number is one request in ms. Brackets show Home filters. Row descriptions are shortened.

- **Silk results** — Tasks → Silk Board camera sends no images after 9 pm. Messages → Ananya Bose, “Silk Board is still dark after 9 pm. Waiting on the electrician”. Reports → Ananya Bose, tested the model on 3 edge boxes. H1 and H2 also showed Farhan Qureshi’s pilot report and Ananya Bose’s night camera check.
- **Camera results** — Tasks → Silk Board camera sends no images after 9 pm. Reports → Ananya Bose’s report, “Silk Board camera at night: power drops after 9 pm.”
- H11 and H12 showed an additional filtered Tasks heading before the camera results. Its empty-state wording was not independently captured. Home checks record the first three rows where observed. The greeting and cleared field were checked between searches. Full briefing text was not compared each time.

| ID | Page | Words | W | M | G | Cancelled | Durations (ms) | Screen (groups or Home block, first row) |
|---|---|---|---|---|---|---|---|---|
| T1 | Tasks | `s` | 0 | 0 | 0 | 0 | — | Go to → Home · Tasks → ERR-112 · People → Sneha Kulkarni · Projects → Signal Pilot (Phase 2) · Teams → Vision AI |
| T2 | Tasks | `silk` | 1 | 0 | 0 | 0 | W 541 | Silk results |
| T3 | Tasks | `silk board` | 1 | 1 | 0 | 0 | W 290 · M 1750 | Silk results |
| T4 | Tasks | `night camera problem` | 1 | 1 | 0 | 0 | W 246 · M 1380 | Camera results |
| T5 | Tasks | `blocked` | 1 | 0 | 0 | 0 | W 649 | Tasks → Get more GPU hours from the cloud provider |
| T6 | Tasks | `blocked tasks in Vision AI` | 1 | 0 | 0 | 0 | W 249 | Tasks → Get more GPU hours from the cloud provider |
| T7 | Tasks | `CEO-114` | 1 | 0 | 0 | 0 | W 274 | Tasks → Night unblur: test GFPGAN and CodeFormer on 500 night faces |
| T8 | Tasks | `"silk board"` | 1 | 0 | 0 | 0 | W 228 | Silk results |
| T9 | Tasks | `camera -silk` | 2 | 0 | 0 | 0 | W 246 231 | Tasks → Sign the data agreement with the second city · Comments → Comment on Silk Board camera sends no images after 9 pm |
| T10 | Tasks | `gpu or electrician` | 1 | 0 | 0 | 0 | W 276 | Tasks → Get more GPU hours from the cloud provider · Messages → Ananya Bose, dark after 9 pm · Reports → Farhan Qureshi’s report · Comments → Comment on Silk Board camera sends no images after 9 pm |
| T11 | Tasks | `Kavya Iyer` | 1 | 0 | 0 | 0 | W 273 | Tasks → Plan the 2027 roadmap for Vision AI · People → Kavya Iyer · Messages → Kavya Iyer, “Same format” · Reports → Kavya Iyer’s report · Comments → Comment on Write the model card for the plate reader |
| T12 | Tasks | `reports from Platform this week` | 3 | 0 | 0 | 0 | W 208 251 214 | Reports → Priya Nair’s report, car re-ID |
| T13 | Tasks | `why is the signal pilot late` | 2 | 1 | 0 | 0 | W 217 246 · M 1180 | Reports → Divya Menon’s report, 5 new signals |
| T14 | Tasks | `what is waiting on the electrician` | 3 | 1 | 0 | 0 | W 215 245 229 · M 921 | Messages → Ananya Bose, Silk Board after 9 pm |
| T15 | Tasks | `night camera problem` | 17 | 13 | 0 | 6 M | See §4 | Camera results |
| H1 | Home | `silk` | 1 / 1 | 0 / 0 | 0 / 1 | 0 / 1 G | W 443 / W 249 · G 2500x | Silk results |
| H2 | Home | `silk board` | 1 / 1 | 1 / 1 | 0 / 1 | 0 / 0 | W 452 · M 1410 / W 686 · M 504 · G 1070 | Silk results |
| H3 | Home | `night camera problem` | 1 / 1 | 1 / 1 | 0 / 1 | 0 / 1 G | W 593 · M 549 / W 223 · M 819 · G 2500x | Camera results |
| H4 | Home | `blocked tasks in Vision AI` | 1 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | W 365 / — | Tasks [Blocked, Vision AI] → Blocked 1 · CEO-130 Get more GPU hours from the cloud provider |
| H5 | Home | `Kavya Iyer` | 1 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | W 211 / — | Tasks [Open, Kavya Iyer] → CEO-129 Plan the 2027 roadmap for Vision AI · Reports [Kavya Iyer] → Reviewed Rohan's model card and asked for the night and rain numbers |
| H6 | Home | `reports from Platform this week` | 1 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | W 201 / — | Reports [Platform] → Yesterday · Fixed the dashboard search for plates typed with spaces / Car re-ID is now 2× faster on the edge box / Tested the pilot on 5 new signals |
| H7 | Home | `who leads Platform` | 2 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | W 224 554 / — | People [Platform, Leads] → Priya Nair |
| H8 | Home | `why is the signal pilot late` | 1 / 0 | 1 / 0 | 0 / 1 | 0 / 1 G | W 207 · M 1110 / G 2500x | Ask GodsEye button only. Left untouched. |
| H9 | Home | `what is waiting on the electrician` | 1 / 0 | 1 / 0 | 0 / 1 | 0 / 0 | W 281 · M 586 / G 626 | Tasks [Blocked, Signal Pilot (Phase 2)] → ERR-112 Silk Board camera sends no images after 9 pm / CEO-118 Sign the data agreement with the second city |
| H10 | Home | `projects` | 1 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | W 303 / — | Projects → Face clean-up v2 / Signal Pilot (Phase 2) / TrafficEye v1 |
| H11 | Home | `night camera problem` | 1 / 1 | 1 / 1 | 0 / 1 | 0 / 0 | W 241 · M 1320 / W 241 · M 1790 · G 1540 | Tasks [Vision AI, TrafficEye v1, “night camera problem”] plus Camera results |
| H12 | Home | `night camera problem` | 1 / 1 | 1 / 1 | 0 / 1 | 0 / 0 | W 291 · M 470 / W 226 · M 812 · G 606 | Tasks [Vision AI, TrafficEye v1, “night camera problem”] plus Camera results |
| R2a | Home | `night camera problem` | 1 / 1 | 1 / 1 | 0 / 1 | 0 / 0 | W 348 · M 428 / W 266 · M 440 · G 326 | Tasks [Vision AI, TrafficEye v1, “night camera problem”] → No tasks · Camera results |
| R2b | Home | `why is the signal pilot late` | 2 / 1 | 1 / 1 | 0 / 1 | 0 / 0 | W 172 239 · M 624 / W 294 · M 977 · G 1120 | Reports → Divya Menon’s report, 5 new signals / Farhan Qureshi’s report, November pilot · Reports [Signal Pilot (Phase 2), With blockers, “why”] → No reports |
| R2c | Home | `blocked tasks` | 2 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | W 223 232 / — | Tasks [Blocked] → ERR-112 Silk Board camera sends no images after 9 pm / CEO-118 Sign the data agreement with the second city |

## 4. T15 timeline

All times are seconds within **05:35 UTC**. Each interval runs from the keystroke to the first observation after it, rounded to the next keystroke where the readings differed by 1–2 ms. These are observed start windows, not exact network timestamps. The field stayed at the shown prefix while Chrome added the listed requests. ␠ marks a trailing space. Durations are in ms.

| UTC second interval | Field | Request order and duration |
|---|---|---|
| 24.001–25.032 | `n` | — |
| 25.032–26.326 | `ni` | #1 W 246 |
| 26.326–27.630 | `nig` | #2 W 260 |
| 27.630–28.956 | `nigh` | #3 W 233 |
| 28.956–30.273 | `night` | #4 W 231 |
| 30.273–31.340 | `night␠` | — |
| 31.340–32.709 | `night c` | #5 W 232 → #6 M 942x |
| 32.709–33.792 | `night ca` | #7 W 235 → #8 M 747x |
| 33.792–34.849 | `night cam` | #9 W 233 → #10 M 708x |
| 34.849–35.924 | `night came` | #11 W 227 → #12 M 545 |
| 35.924–37.014 | `night camer` | #13 W 217 → #14 M 528 |
| 37.014–38.124 | `night camera` | #15 W 215 → #16 M 496 |
| 38.124–39.201 | `night camera␠` | — |
| 39.201–40.324 | `night camera p` | #17 W 226 → #18 M 788x |
| 40.324–41.444 | `night camera pr` | #19 W 215 → #20 M 786x |
| 41.444–42.574 | `night camera pro` | #21 W 217 → #22 M 518 |
| 42.574–43.700 | `night camera prob` | #23 W 228 → #24 M 735x |
| 43.700–44.842 | `night camera probl` | #25 W 210 → #26 M 515 |
| 44.842–45.991 | `night camera proble` | #27 W 215 → #28 M 520 |
| 45.991–47.139 | `night camera problem` | #29 W 241 → #30 M 524 |

**Measurement limits.** Chrome’s visible table provided status and duration. Exact per-request start timestamps were not captured. T2–T6 used rapid individual keystrokes (31–215 ms for the full text). T7 onward used about 0.11 s per character except T15, which took about 1.0–1.4 s per character. Fast entry can hide requests for intermediate text. The panel was read after five seconds on Tasks and two seconds on Home, then again five seconds after Search. The preview counts were checked again before the press.

## 5. User actions

| Step | Message | Asked UTC | Answered UTC |
|---|---|---|---|
| S0 | Action needed: S0. For Run 45, I’ll use the previously supplied demo URL and password. As CEO and Member, I’ll perform searches and inspect the browser’s Network tab to determine which search engine or model runs and when. I’ll record only request paths, statuses and timings. No credentials, tokens or headers. I won’t ask GodsEye, change data, or sign in to Google. Do you approve? | Exact time unavailable | “yes.” before D1 at 05:31:10 UTC |

## 6. New problems and observations

| ID | Observed | What a user might expect |
|---|---|---|
| H1, H3, H8 | All three decisions were canceled at 2,500 ms. H1 and H3 retained records. H8 replaced a matching report preview with an Ask GodsEye button. | Keep relevant results visible if the decision takes too long. The identical cutoff suggests a time limit, but the cause is unverified. |
| H7 | “Nothing matches” while typing, then Priya Nair after Search with no additional request. | Show the available lead in the preview or signal that Search can resolve the lookup. |
| H9 | The electrician question returned the camera error and a second-city agreement. The agreement title showed no connection to the electrician. | Show evidence of the connection or narrow the results. The underlying task was not opened. |
| R2a, R2b | “No tasks” or “No reports” appeared alongside matching records in another block. R2b included a “why” filter. | Distinguish the filtered empty list from the matching records. Treating “why” as a filter may hide useful reports. |
| T9 | A comment under the Silk Board camera title appeared with `-silk`. | Clarify whether exclusions cover parent titles or only comment text. This run cannot determine the intended scope. |

## 7. What changed

**Drishti Labs:** Nothing changed in company data. The demo role changed for the comparison and the session ended.  
**TEST Company:** Nothing changed. No GodsEye question was sent. No Google sign-in or database access was used.

