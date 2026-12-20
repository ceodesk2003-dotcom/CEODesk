# CEODesk: twenty-second retest, Mine or Everyone after a reload (instructions for the test agent)

Language: simplified technical English (ASD-STE100, approximately).
Scope: the failure of retest 21 (A2: a reload changed "Everyone" back to "Mine"), and, if the test day is 20 December or later, the checks that need a new day. **This retest only reads. You do not change anything.** All steps give a result in seconds or minutes.

---

## 0. Your task

1. Do the steps in section 4 in the given order.
2. For each step, compare the screen with the expected result.
3. Record the time of each step (section 3).
4. At the end, write one report in the format of section 6.

| Account | Name in the app | Position in TEST Company |
|---|---|---|
| A | TEST CEO | Master admin |
| D | TEST Developer | Member of TEST Engineering |

| Workspace | Id |
|---|---|
| TEST Company | `[WS]` = `0405c32b-0453-4d10-82e9-4b58077e18cc` |

Facts for the expected results (do not change them):

| Fact | Value |
|---|---|
| All tasks (CEO view, Everyone) | 7: **Total 7, Pending 3, Blocked 2, Finished 2** (CEO-101 to CEO-107) |
| TEST CEO, Mine | No task is assigned to TEST CEO. Mine is empty and offers "See everyone’s tasks". |
| TEST Developer, Mine | CEO-105 (Blocked), CEO-106, CEO-107 (Pending), and CEO-104 (Finished, folded) |
| TEST Developer, Everyone | The tasks TEST Developer can see: Mine plus CEO-101 (TEST Lead) |
| Daily updates of 19 December, "Next" | TEST Lead: "Review Android results and finish the readiness checklist." TEST Developer: "Verify the reset email." TEST Admin: "RT20 Send the demo script draft" |
| Blocked on 19 December | CEO-105 (TEST Developer, “Need staging inbox access from TEST Lead.”), CEO-103 (TEST Admin, “… RT20 waiting for the pilot customer list”) |

---

## 1. When you need the user (read this first)

The user does not watch the browser all the time. When you need the user, they must see it in the ChatGPT window.

**Each time you need the user** (a permission, a confirmation, a sign-in, or a step that only the user can do):

1. Stop the test actions.
2. **Bring the ChatGPT window back to the front** (switch from the browser tab of the app to the ChatGPT tab or window).
3. In ChatGPT, write one short message that starts with **"Action needed:"**. Say what you need, the step ID, and what the user must do.
4. Wait for the user’s answer. Do not continue that step before the answer.

**Ask once at step S0** (section 4). Do not do the steps before the answer.

**Not approved: always ask** (with the steps above): any change (this retest has none), any delete (also chat history), deleting a workspace (never do this), any change to settings or roles, signing in to Google Drive.

---

## 2. What was fixed

| Fix | In retest 21 | Now | Steps |
|---|---|---|---|
| W1 | After a reload, Tasks went back to **Mine**. | The choice is kept in the page address. With **Everyone** selected, the address has `who=everyone`. A reload, a copied link and the browser Back and Forward buttons keep or restore the choice. With **Mine** selected, the address has no `who`. | W1 to W6 |

Not in this retest: the first 2 seconds of loading (your tools cannot see them; retest 21 marked them Unverified).

---

## 3. Rules and time

1. Before the first step, reload every open browser tab of the app once (⌘⇧R). This loads the new version.
2. Use one browser profile (or a private window) for each account. If you need the user for a sign-in, follow section 1.
3. Use a window that is **1440 × 860**.
4. Do not type into the database. No database queries are needed. Do not read the table `google_drive_connections`. Do not copy invitation tokens. Never delete a workspace; if a step seems to need it, stop and ask the user.
5. For each step, record `start` (UTC time of your action), `visible` (UTC time when the expected result is complete) and `seconds` = `visible − start`. Classes: Fast less than 2 s, Acceptable 2 to 5 s, Slow 5 to 15 s, Too slow more than 15 s.
6. On Windows and Linux, use Ctrl instead of ⌘.
7. Record the date and weekday of the test day (in India time).
8. Record the **page address** (the part after `?`) at each step where the step asks for it. Do not record anything after `#`.
9. Quote screen text exactly as written.

---

## 4. Steps

### S. Approval

**S0.** Follow section 1. Write:

> Action needed: S0. For the twenty-second retest I only open pages, reload them and use the browser Back and Forward buttons, as TEST CEO and TEST Developer in TEST Company. I do not change, create or delete anything, and I do not sign in to Google Drive. Do you approve?

Wait for the answer.

### W. Mine or Everyone (account A, TEST CEO)

**W1. Start.** Click **Tasks** in the side menu. Expected: **Mine** is selected, the list is empty, and "See everyone’s tasks" shows. Record the address. Expected: it has `view=issues` and **no** `who`.

**W2. Everyone, then reload.** Click **Everyone**. Expected: Total 7, Pending 3, Blocked 2, Finished 2. Record the address. Expected: it has `who=everyone`. Reload (⌘⇧R). Expected: **Everyone is still selected** and the same totals show. Record the seconds from the reload to the totals.

**W3. Reload twice more.** Reload two more times. Expected each time: Everyone, Total 7.

**W4. Back to Mine.** Click **Mine**. Expected: the empty list and "See everyone’s tasks". The address has **no** `who`. Reload. Expected: Mine is still selected.

**W5. The empty-list link.** Click **"See everyone’s tasks"**. Expected: Everyone is selected, Total 7, and the address has `who=everyone`.

**W6. Back and Forward.** Click the browser **Back** button once. Expected: **Mine** is selected and the address has no `who`. Click **Forward** once. Expected: **Everyone** is selected and the address has `who=everyone`. Record what each click did.

**W7. Leave and return.** With Everyone selected, click **Home**, then **Tasks** in the side menu. Expected: **Everyone** is still selected (the choice holds for this tab). Record what you see. (If Mine shows, record it as a finding, not a Fail.)

**W8. Copied link.** Copy the address of W5 (with `who=everyone`). Open a **new tab** in the same profile and paste it. Expected: Tasks opens with **Everyone** selected and Total 7.

### D. Another person (account D, TEST Developer)

**D1.** Open **Tasks**. Expected: Mine with CEO-105, CEO-106, CEO-107 and the fold "Show 1 finished". Click **Everyone**, then reload. Expected: Everyone is still selected and CEO-101 (TEST Lead) shows too. Click **Mine**, then reload. Expected: Mine.

**D2. A project’s tasks.** Open **Projects → Mobile App Launch** (Tasks tab) and reload. Expected: the project’s tasks show as before, all of them (there is no Mine / Everyone choice to keep here, or it shows Everyone). Record what you see.

### N. New-day checks (account A, TEST CEO). Only on 20 December or later.

On 19 December, write "Unverified: needs 20 December" for N1 and N2.

**N1. Briefing.** On Home, read the text under "Hi …,". Expected:
- It is about 19 December (it says "yesterday" on 20 December, or the day name later).
- It names the TEST Developer blocker **once** and the TEST Admin blocker **once** (not a task and again a report).
- It says nothing that is not in the facts of section 0.

Record the full text.

**N2. Today.** Expected on 20 December: the three plans from the 19 December updates (TEST Lead, TEST Developer, TEST Admin), as in section 0. On a later day, record what shows and the day it says.

---

## 5. Queries

No database queries are needed for this retest.

---

## 6. Report format

Write one Markdown report with these sections:

1. **Summary.** 5 lines or fewer: the test date and weekday, whether Everyone stays after a reload (W2, W3), whether Back and Forward restore the choice (W6), the briefing result if the day allows it, and the counts (Pass / Fail / Unverified).
2. **Results by fix.**

   | Fix | Result (Works / Partly works / Does not work / Unverified) | Steps | Evidence |
   |---|---|---|---|

3. **Addresses.** For W1, W2, W4, W5 and W6: the part of the address after `?`.
4. **Screen text.** For N1 and N2: the exact text you saw.
5. **User actions.** Each time you asked the user (section 1): step, the message, the time asked, the time answered.
6. **New problems.** Each problem: step, what you saw, what you expected, a screen description.
7. **Full step record.** One row for each step of S0 to N2:

   | ID | Account | Action | Expected result | Actual result | Result | start | visible | seconds | Inference |
   |---|---|---|---|---|---|---|---|---|---|

Do not include tokens or passwords.
