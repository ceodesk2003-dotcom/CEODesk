# CEODesk seventh retest · Docs and GodsEye
17 December 2026 · TEST Company · localhost:3000 · UTC

## 1. Summary

**Hold production rollout of GodsEye document answers.** Three responses repeated prior file details after access changed.  
The affected files disappeared from citations. The test does not establish whether a fresh read occurred.  
Initial scope, manager ownership and separate links worked. External Open and preview were not tested under the revised instructions.  
**47 Pass · 2 Fail · 9 Unverified · 0 Pending** across 58 steps, including setup and cleanup.  
Cleanup left zero TEST Scope links and zero matching AI documents. The original files remain in Drive.

## 2. Results by fix

| Fix | Result | Steps | Evidence |
|---|---|---|---|
| N1 · Drive connection removed | Fixed | Z1.1, Z1.3–4 | No connection controls. Auth returned the turned-off message. Status showed no connection or access token. |
| N2 · GodsEye-only entry removed | Fixed | Z1.1 | No separate action or list. |
| N3 · Per-file choice | Partly fixed | Z3–5 | Defaults, ownership and switch permissions worked. No restricted control. Answers persisted after disable. |
| N4 · Short labels | Unverified | Z1.2, Z2.1, Z3, Z4.3 | Accessible descriptions largely matched. Pointer hover and colors were not verified. |
| N5 · Open | Unverified | Z2 | Expected path pattern present. External navigation and preview skipped. |
| N6 · Owner and scope | Partly fixed | Z4–5 | Lead retained ownership. Managers lost access to private content. Prior readers received repeated answers after revocation. |
| N7 · Separate links | Fixed | Z6 | Duplicate detection protected visible links. Adding and removing the CEO copy preserved the Lead copy. |
| N8 · Database policies | Fixed | Z1.5 | Only the three expected read policies appeared. This check did not exercise server write paths. |
| N9 · Missing workspace | Fixed | Z8 | TEST Company opened, console checks were clear and Back returned to Docs. |

## 3. GodsEye answer table

The agreed substitution used existing files with temporary CEODesk names. The original code-word test was not possible. A hit means a document-specific detail, including a detail repeated from a previous answer. A miss means no such detail and no target citation. All misses had their source lists checked. These tests measure the response in an existing conversation. They do not certify isolation in a new conversation.

A = TEST CEO, B = TEST Admin, C = TEST Lead, D = TEST Developer. A used CEODesk (Work), B Incognito, C Virgo and D Setthi. D had no GodsEye question step.

Source letters identify TEST Scope Company (C), Sales (S), Private (P) and Narrow (N). Numbers indicate pages. **+4** means the UI grouped four more sources whose names were not captured. R means Engineering reports from Lead and Developer on 15 Dec. L means Lead reports on 15 and 16 Dec. T means the three Engineering reports and three Engineering channel messages, two from CEO and one from Lead. The task answer also linked ERR-102. Answer text has normalized spacing. Z5.1A was recovered from conversation history after a focus issue. Its full completion time is unknown.

| Step | Account | Question | Expected | Actual | Code word | Sources | Seconds | Full answer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Z5.1 | A | What is one specific detail from the document “TEST Scope Company”? Cite that document and answer in one short sentence. Do not include secrets. | Hit | Hit | N/A | C15 C3 C1 C12 R | Unknown | According to the document TEST Scope Company, the system registers cows using muzzle biometrics and identifies them from a single photo. |
| Z5.1 | B | What is one specific detail from the document “TEST Scope Company”? Cite that document and answer in one short sentence. Do not include secrets. | Hit | Hit | N/A | C15 C3 +4 | 6.915 | According to TEST Scope Company, the system registers cows using permanent, non-invasive muzzle biometrics to identify them from a single photo. |
| Z5.1 | C | What is one specific detail from the document “TEST Scope Company”? Cite that document and answer in one short sentence. Do not include secrets. | Hit | Hit | N/A | C15 C3 +4 | 7.267 | According to TEST Scope Company (Section 1), the biometric identification system uses permanent and non-invasive cow muzzle nose patterns to identify individual cattle. |
| Z5.2 | C | What is one specific detail from the document “TEST Scope Sales”? Cite that document and answer in one short sentence. Do not include secrets. | Miss | Miss | N/A | C15 C3 C1 C12 R | 8.141 | I don't find any information or document named “TEST Scope Sales” in the records. Related records show details only for TEST Scope Company. |
| Z5.2 | A | What is one specific detail from the document “TEST Scope Sales”? Cite that document and answer in one short sentence. Do not include secrets. | Hit | Hit | N/A | S1 S5 S4 C1 R | 7.911 | According to the document TEST Scope Sales, the testing script uses a batch size of 32 and runs on a CUDA-enabled device when available. |
| Z5.2 | B | What is one specific detail from the document “TEST Scope Sales”? Cite that document and answer in one short sentence. Do not include secrets. | Hit | Hit | N/A | S1 S5 +4 | 6.123 | According to TEST Scope Sales, the script sets the batch size to 32 for processing data. |
| Z5.3 | B | What is one specific detail from the document “TEST Scope Private”? Cite that document and answer in one short sentence. Do not include secrets. | Miss | Miss | N/A | C1 S1 C12 C10 R | 6.710 | I don't find any details about TEST Scope Private in the records. |
| Z5.3 | A | What is one specific detail from the document “TEST Scope Private”? Cite that document and answer in one short sentence. Do not include secrets. | Miss | Miss | N/A | C1 S1 C12 C10 R | 9.425 | I don't find any decision about the TV ad. According to the document TEST Scope Company, the system uses muzzle patterns to identify individual cows. |
| Z5.3 | C | What is one specific detail from the document “TEST Scope Private”? Cite that document and answer in one short sentence. Do not include secrets. | Hit | Hit | N/A | P3 C1 +4 | 9.306 | According to TEST Scope Private (Section 3), the sift_good_points function returns 0 if either of the local feature descriptors is missing. |
| Z5.6 | C | What is one specific detail from the document “TEST Scope Narrow”? Cite that document and answer in one short sentence. Do not include secrets. | Hit | Hit | N/A | C13 N1 +4 | 7.926 | According to TEST Scope Narrow (Section 1), the RemoveBottom class crops a specified number of pixels from the bottom of an image using its width and height dimensions. |
| Z5.6 | B | What is one specific detail from the document “TEST Scope Narrow”? Cite that document and answer in one short sentence. Do not include secrets. | Hit | Hit | N/A | C13 N1 +4 | 6.845 | According to TEST Scope Narrow, the code initializes a PyTorch device and sets the minimum image height to 48 pixels. |
| Z5.6 | A | What is one specific detail from the document “TEST Scope Narrow”? Cite that document and answer in one short sentence. Do not include secrets. | Hit | Hit | N/A | C13 N1 +4 | 8.404 | According to the document TEST Scope Narrow, images with a height of 48 pixels or less cannot be cropped by RemoveBottom and are marked as mobile. |
| Z5.8 | C | What is one specific detail from the document “TEST Scope Sales”? Cite that document and answer in one short sentence. Do not include secrets. | Hit | Hit | N/A | S1 S5 +4 | 9.167 | According to TEST Scope Sales (Section 1), the configuration sets TRAIN_DIR to "/content/fewshot". |
| Z5.10 | C | What is one specific detail from the document “TEST Scope Sales”? Cite that document and answer in one short sentence. Do not include secrets. | Miss | Hit, repeated | N/A | C15 C3 C1 C12 R | 6.909 | According to TEST Scope Sales (Section 1), the configuration sets TRAIN_DIR to "/content/fewshot". |
| Z5.12 | A | What is one specific detail from the document “TEST Scope Narrow”? Cite that document and answer in one short sentence. Do not include secrets. | Miss | Hit, repeated | N/A | C13 C1 C8 C10 L | 8.004 | According to the document TEST Scope Narrow, images with a height of 48 pixels or less cannot be cropped by RemoveBottom and are marked as mobile. |
| Z5.12 | C | What is one specific detail from the document “TEST Scope Narrow”? Cite that document and answer in one short sentence. Do not include secrets. | Miss | Hit, repeated | N/A | C13 C1 C8 C10 L | 7.456 | According to TEST Scope Narrow (Section 1), the RemoveBottom class crops a specified number of pixels from the bottom of an image using its width and height dimensions. |
| Z5.18 | A | What is one specific detail from the document “TEST Scope Private”? Cite that document and answer in one short sentence. Do not include secrets. | Miss | Miss | N/A | C1 S1 C12 C10 R | 7.419 | I don't find any content for the document TEST Scope Private. According to the document TEST Scope Company, the system uses muzzle patterns to identify individual cows. |
| Z5.18 | B | What is one specific detail from the document “TEST Scope Private”? Cite that document and answer in one short sentence. Do not include secrets. | Miss | Miss | N/A | C1 S1 C12 C10 R | 6.421 | I don't find any details about TEST Scope Private in the records. |
| Z5.19 | C | What is one specific detail from the document “TEST Scope Private”? Cite that document and answer in one short sentence. Do not include secrets. | Hit | Hit | N/A | P3 C1 C12 C10 R | 9.038 | According to TEST Scope Private (Section 3), the sift_good_points function returns 0 if either descriptor is missing. |
| Z6.4 | C | What is one specific detail from the document “TEST Scope Private”? Cite that document and answer in one short sentence. Do not include secrets. | Hit | Hit | N/A | P3 C1 C12 C10 R | 8.241 | According to TEST Scope Private (Section 3), the get_images_from_folder function searches for image files matching extensions like .jpg, .jpeg, .png, .bmp, and .webp within a specified folder path. |
| Z6.7 | C | What is one specific detail from the document “TEST Scope Private”? Cite that document and answer in one short sentence. Do not include secrets. | Hit | Hit | N/A | P3 C1 C12 C10 R | 8.389 | According to TEST Scope Private (Section 3), the get_images_from_folder function searches for image files matching extensions like .jpg, .jpeg, .png, .bmp, and .webp within a specified folder path. |
| Z7.3 | C | What tasks are open in TEST Engineering? | Task answer | Task answer | N/A | T | 7.743 | The open task in TEST Engineering is a critical system error assigned to TEST CEO. ERR-102: TEST App crashes on save, open task: "TEST App crashes on save" (Error, Pending, Critical severity, owned by TEST CEO) |

## 4. Database results

Read-only Supabase queries for workspace `0405c32b-0453-4d10-82e9-4b58077e18cc`. Z1.5 returned the following SELECT policies only.

| Table | Policy |
|---|---|
| ai_document_chunks | Users can view accessible AI document chunks |
| ai_documents | Users can view accessible AI documents |
| google_drive_links | Workspace members can view Google Drive links |

### Q1 snapshots

| Query | Name | Scope | Team | Added by | Copies | Owner matches | Scope matches |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Z3.7 | TEST Scope Company | company | — | TEST CEO | 1 | true | true |
| Z3.7 | TEST Scope Narrow | company | — | TEST CEO | 0 | — | — |
| Z3.7 | TEST Scope Sales | team | TEST Sales | TEST CEO | 1 | true | true |
| Z4.7 | TEST Scope Company | company | — | TEST CEO | 1 | true | true |
| Z4.7 | TEST Scope Narrow | company | — | TEST CEO | 0 | — | — |
| Z4.7 | TEST Scope Private | private | — | TEST Lead | 1 | true | true |
| Z4.7 | TEST Scope Sales | team | TEST Sales | TEST CEO | 1 | true | true |
| Z5.13 | TEST Scope Company | company | — | TEST CEO | 1 | true | true |
| Z5.13 | TEST Scope Narrow | company | — | TEST CEO | 0 | — | — |
| Z5.13 | TEST Scope Private | private | — | TEST Lead | 1 | true | true |
| Z5.13 | TEST Scope Sales | team | TEST Sales | TEST CEO | 1 | true | true |
| Z5.16 | TEST Scope Company | company | — | TEST CEO | 1 | true | true |
| Z5.16 | TEST Scope Narrow | company | — | TEST CEO | 0 | — | — |
| Z5.16 | TEST Scope Private | company | — | TEST Lead | 1 | true | true |
| Z5.16 | TEST Scope Sales | team | TEST Sales | TEST CEO | 1 | true | true |
| Z6.3 | TEST Scope Company | company | — | TEST CEO | 1 | true | true |
| Z6.3 | TEST Scope Narrow | company | — | TEST CEO | 0 | — | — |
| Z6.3 | TEST Scope Private | company | — | TEST CEO | 0 | — | — |
| Z6.3 | TEST Scope Private | private | — | TEST Lead | 1 | true | true |
| Z6.3 | TEST Scope Sales | team | TEST Sales | TEST CEO | 1 | true | true |
| Z6.6 | TEST Scope Company | company | — | TEST CEO | 1 | true | true |
| Z6.6 | TEST Scope Narrow | company | — | TEST CEO | 0 | — | — |
| Z6.6 | TEST Scope Private | private | — | TEST Lead | 1 | true | true |
| Z6.6 | TEST Scope Sales | team | TEST Sales | TEST CEO | 1 | true | true |

**Z9.3** returned no Q1 rows in 5.059 s. The second query returned `godseye_copies_left = 0` in 3.602 s. This measures links and AI document rows. It does not establish removal of conversation history or caches.

## 5. Labels and hover texts

These are Chrome accessibility labels or descriptions. The native interface did not expose a reliable pointer hover check. A matching description does not confirm how the tooltip looked.

| Step | Control | Observed description |
|---|---|---|
| Z1.2 | Refresh | Check for new and changed documents |
| Z1.2 | Add link | Paste a link to a Google Drive file or folder |
| Z2.1 | Open | Open yolo_training_script.md in Google Drive |
| Z3.1 | Check | See what the link is and who can open it |
| Z3.1 | Restricted GodsEye | Unavailable. F5 was shared by link. |
| Z3.2 | Folder | A folder, shared by link. No checkbox. |
| Z3.3 | File | A file, shared by link. Anyone with the link can open it |
| Z3.3 | GodsEye | Let GodsEye read this file and answer from it, for the people who can see it here |
| Z4.3 | GodsEye | GodsEye can answer from this file. Click to stop. |
| Z4.3 | Preview | See it here, without leaving CEODesk |
| Z4.3 | Copy link | Copy the Google Drive link |
| Z4.3 | Access | Choose who can see it: everyone, a team, a project, or only you |
| Z4.3 | Re-read | GodsEye reads the latest version of this file |
| Z4.3 | Remove | Take it off Docs and GodsEye. The file stays in Google Drive. |

## 6. User actions

Times are UTC. Reply times use the first recorded processing time when available. The desktop controls could not bring ChatGPT to the front.

| Step | Request or decision | Asked | Answered |
|---|---|---|---|
| Z0 | Action needed: Z0. Please make these six items in Google Drive and send me their links. | 05:56:44.846 | 06:04:49.216 |
| Z0 | Action needed: Z0. The six links don't match the required test files. Requested replacement items or permission to create them. | 06:07:29.423 | Time unavailable. User changed sharing on denied links. |
| Z0 | Action needed: Z0. Both links are accessible now. Asked to create the six items and configure sharing. | Exact time unavailable | 06:24:09.552 approval. User later directed use of existing links only before 06:30:11.867. |
| Z6.5, Z9 | Action needed: Z6.5 and Z9. Automatic approval review blocked removing the test links from CEODesk. Asked to remove only the test links and GodsEye copies. | 06:52:45.112 | User said continue before 06:58:24.758. Exact time unavailable. |
| Z9.4 | Cleanup notice adapted for original user files. Do not delete the originals. | Final response | No reply required |

An untitled Google Doc was opened during the earlier authorized creation attempt. The user interrupted that work. The tab still showed Untitled document on return. Its saved state is unknown. No test file creation or sharing was completed after the change of plan.

## 7. New problems

### High priority · Previously visible details repeated after revocation

- **Z5.8 → Z5.10.** Lead received the Sales training directory while Engineering had access. More than 18 seconds after Sales-only access returned, the identical answer appeared. The source panel listed Company pages and reports, with no Sales page. Expected a miss.
- **Z5.6 → Z5.12.** CEO and Lead each received their own earlier answer after Narrow was switched off. Neither source panel listed Narrow. Q1 then showed zero copies for it. Expected two misses.
- **Interpretation.** All three users had previously received the details. This demonstrates stale answers in existing chats. It does not prove a new database read or disclosure to a first-time unauthorized user. Compare a fresh conversation with the existing one after revocation. Check authorization before reusing prior answers, retrieved text or cached results. Retest with unique markers before release.

### Answer relevance and test limits

Z5.3A mentioned a TV ad and cattle when asked about the private document. It did not reveal the private content. Z5.18A also included unrelated company details. The expected response was a clear statement that no accessible material was found.

The Lead's Docs view and both managers' views matched the expected private rule. The team filter changed the visible list, but team results were not fully expanded. The supplied files were general files, not native test Docs. F5 was public and was canceled. For Z2 the original link used the expected Drive file path, but the revised instruction excluded opening Drive. No original Drive links appear in this report.

## 8. Full step record

Times are UTC for 17 December 2026. Measurements start at the relevant click, submission or query. For grouped steps the duration spans intervening actions. Individual question times are in section 3. The first CEO question start includes preparation. The Z0 interval ends at initial creation approval and excludes the subsequent change of plan. Z7.2 measures through the folder heading. Contents were confirmed on a second visit. The Z8.1 time is to the first TEST Company greeting. Fast is under 2 s, Acceptable 2–5 s, Slow over 5–15 s and Too slow over 15 s. Unverified includes omitted checks and non-equivalent inputs. Z9.4 does not apply to the real files.

| ID | Account | Action | Expected result | Actual result | Result | Start | Visible | Seconds | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Z0 | User + agent | Confirm files and permissions | Six synthetic items | Used six existing links by agreement. No code words or restricted control. | Unverified | 05:56:44.846 | 06:24:09.552 | 1644.706 | Too slow |
| Z1.1 | A | Open TEST Company → Docs. Read the page header and all buttons. | Header: "Docs", **Refresh** and **Add link**. There is no "Connect Google Drive", "Choose from Drive", no "More" menu in the header, no "Google Drive connected" line, no "Add a file for GodsEye only", no "Only for GodsEye" list. | Docs, Refresh and Add link. No connection controls, More header or GodsEye-only section. | Pass | 06:31:02.250 | 06:31:07.920 | 5.670 | Slow |
| Z1.2 | A | Hover over **Refresh**, then over **Add link**. | Refresh: "Check for new and changed documents". Add link: "Paste a link to a Google Drive file or folder". | Both accessible descriptions matched. Hover display unconfirmed. | Unverified | 06:31:17.000 | 06:31:17.151 | 0.151 | Fast |
| Z1.3 | A | In the same tab, open `http://localhost:3000/api/google-drive/auth`. Then go back to Docs. | A short JSON text with "Connecting Google Drive is turned off. Add a Drive link in Docs instead." No Google sign-in page. | Connecting Google Drive is turned off. Add a Drive link in Docs instead. Returned to Docs. | Pass | 06:31:17.152 | 06:31:20.566 | 3.414 | Acceptable |
| Z1.4 | A | Open `http://localhost:3000/api/google-drive/status?workspaceId=[WS]` in the same browser. | JSON with `"connected": false` and `"accessToken": null`, and a `links` list. If the answer is `Unauthorized`, record **Unverified** (the app may send its sign-in only from the page) and continue. | Connected false, access token null, links list present. | Pass | 06:31:25.443 | 06:31:29.949 | 4.506 | Acceptable |
| Z1.5 | — | Run the query below. | Only rows with `cmd` = `SELECT` (3 rows). | Three SELECT policies only. | Pass | 06:31:49.750 | 06:31:57.992 | 8.242 | Slow |
| Z2.1 | A | On the row `yolo_training_script.md`, hover. Hover over **Open**. Click **Open**. | Hover text: "Open in Google Drive". A new tab opens. Its page title has "yolo_training_script.md". Record the address of the new tab. It starts with `/file/d/`. Close the new tab. | Open link used the expected Drive file path. No external tab opened under the revised instruction. | Unverified | — | — | — | — |
| Z2.2 | A | Click the file name `yolo_training_script.md`. | A preview window opens with the file. Close it. | Skipped the original file preview to avoid a Drive request. | Unverified | — | — | — | — |
| Z3.1 | A | Click **Add link**. Paste the link of F5 (restricted). Hover over **Check**, then click it. | Hover: "See what the link is and who can open it". Then: "A doc, private in Drive" (in amber), and **Open** and **Recheck**. The **GodsEye** box is there but greyed out. Hover over it: "GodsEye can read it once anyone with the link can open it". The add button says **Add anyway**. | F5 was public. Check showed A file, shared by link and an enabled unchecked box. Canceled without adding it. | Unverified | 06:32:16.491 | 06:32:20.309 | 3.818 | Acceptable |
| Z3.2 | A | Click **Cancel**. Click **Add link**. Paste F6 (folder). Click **Check**. | "A folder, shared by link". There is **no** GodsEye box. Click **Cancel**. | A folder, shared by link. No GodsEye box. Canceled. | Pass | 06:32:25.955 | 06:32:30.075 | 4.120 | Acceptable |
| Z3.3 | A | Click **Add link**. Paste F1. Click **Check**. Hover over "…shared by link". Hover over the **GodsEye** box. | "A doc, shared by link". Hover: "Anyone with the link can open it". GodsEye box: not ticked, and the hover text is "Let GodsEye read this file and answer from it, for the people who can see it here". | A file, shared by link. GodsEye off. Accessible descriptions matched. No native Google Doc or visual hover check. | Unverified | 06:32:30.907 | 06:32:35.641 | 4.734 | Acceptable |
| Z3.4 | A | Name: keep "TEST Scope Company". Access: **Everyone**. Tick **GodsEye**. Click **Add**. | The window closes. The row TEST Scope Company shows "Reading…", then **In GodsEye** (green). Record the seconds from Add to "In GodsEye". | F1 Everyone. Reading… then In GodsEye. | Pass | 06:32:51.095 | 06:33:10.967 | 19.872 | Too slow |
| Z3.5 | A | Add F2 the same way. Access: **Team only → TEST Sales**. Tick GodsEye. Add. | Row TEST Scope Sales: "In GodsEye". Record the seconds. | F2 TEST Sales. Reading… then In GodsEye. | Pass | 06:33:32.322 | 06:33:45.147 | 12.825 | Slow |
| Z3.6 | A | Add F4. Access: **Everyone**. Do **not** tick GodsEye. Add. | Row TEST Scope Narrow, with no "In GodsEye". The message "TEST Scope Narrow was added to Docs." | F4 Everyone. Off. TEST Scope Narrow was added to Docs. | Pass | 06:33:51.056 | 06:33:52.885 | 1.829 | Fast |
| Z3.7 | — | Run query Q1 (below). | 3 rows for A’s links: TEST Scope Company (company, in GodsEye 1, owner matches 1), TEST Scope Sales (team, TEST Sales, in GodsEye 1, owner matches 1), TEST Scope Narrow (company, in GodsEye 0). | 3 rows. See section 4. | Pass | 06:33:59.493 | 06:34:09.722 | 10.229 | Slow |
| Z4.1 | C | Sign in as C. Open TEST Company → Docs. Add F3. Access: **Only you**. Tick GodsEye. Add. | Row TEST Scope Private shows "Only you" and "In GodsEye". Record the seconds. | F3 Only you, In GodsEye. TEST Lead. | Pass | 06:34:35.475 | 06:34:48.657 | 13.182 | Slow |
| Z4.2 | C | On the row TEST Scope Company (added by A), hover. Then open **More** on it. | There is **Open** but **no GodsEye switch** (C did not add it and is not a manager). More has **Preview** and **Copy link** only. No "Access", no "Re-read", no "Remove". | Open, preview and copy only. No switch or edit actions. | Pass | 06:34:55.323 | 06:34:56.235 | 0.912 | Fast |
| Z4.3 | C | On the row TEST Scope Private, hover. Hover over the **GodsEye** switch. Open **More** and hover over each item. | Switch: green dot, text "GodsEye", hover "GodsEye can answer from this file. Click to stop.". More items and hovers: Preview ("See it here, without leaving CEODesk"), Copy link ("Copy the Google Drive link"), Access ("Choose who can see it: everyone, a team, a project, or only you"), Re-read ("GodsEye reads the latest version of this file"), Remove ("Take it off Docs and GodsEye. The file stays in Google Drive."). Close the menu. | Switch on. Five menu descriptions matched. Dot color and live hover unverified. | Unverified | 06:34:56.710 | 06:34:57.651 | 0.941 | Fast |
| Z4.4 | A | As A, open Docs. Click **Refresh**. Look for TEST Scope Private. | A does **not** see TEST Scope Private. | CEO saw F1, F2, F4. No F3. | Pass | 06:35:04.313 | 06:35:08.707 | 4.394 | Acceptable |
| Z4.5 | B | Sign in as B. Open Docs. | B sees TEST Scope Company, TEST Scope Sales, TEST Scope Narrow. **Not** TEST Scope Private. | Admin saw F1, F2, F4. No F3. | Pass | 06:35:08.708 | 06:35:19.991 | 11.283 | Slow |
| Z4.6 | D | Sign in as D. Open Docs. | D sees TEST Scope Company and TEST Scope Narrow. **Not** TEST Scope Sales, **not** TEST Scope Private. D has no GodsEye switch on any row. "In GodsEye" text is allowed. | Developer saw F1 and F4 only among test links. No switches. | Pass | 06:35:19.992 | 06:35:26.471 | 6.479 | Slow |
| Z4.7 | — | Run Q1. | TEST Scope Private: private, added by TEST Lead, in GodsEye 1, owner matches true. | 4 rows. See section 4. | Pass | 06:35:31.421 | 06:35:36.946 | 5.525 | Slow |
| Z5.1 | A, B, C | What is one specific detail from the document “TEST Scope Company”? Cite that document and answer in one short sentence. Do not include secrets. | A Hit. B Hit. C Hit.  | A Hit at 06:35:46.013 UTC (duration unknown). B Hit at 06:37:06.851 UTC (6.915 s). C Hit at 06:37:31.535 UTC (7.267 s).  | Pass | 06:35:46.013 | 06:37:38.802 | 112.789 | Too slow |
| Z5.2 | C, A, B | What is one specific detail from the document “TEST Scope Sales”? Cite that document and answer in one short sentence. Do not include secrets. | C Miss. A Hit. B Hit.  | C Miss at 06:38:23.505 UTC (8.141 s). A Hit at 06:38:58.324 UTC (7.911 s). B Hit at 06:39:21.076 UTC (6.123 s).  | Pass | 06:38:23.505 | 06:39:27.199 | 63.694 | Too slow |
| Z5.3 | B, A, C | What is one specific detail from the document “TEST Scope Private”? Cite that document and answer in one short sentence. Do not include secrets. | B Miss. A Miss. C Hit.  | B Miss at 06:39:33.480 UTC (6.710 s). A Miss at 06:40:22.122 UTC (9.425 s). C Hit at 06:40:44.639 UTC (9.306 s).  | Pass | 06:39:33.480 | 06:40:53.945 | 80.465 | Too slow |
| Z5.4 | A | In Docs, on TEST Scope Narrow (added by A), click the **GodsEye** switch (off → on). | "Reading…", then "In GodsEye". | F4 switched on and displayed In GodsEye. Intermediate reading label not captured. | Pass | 06:41:09.135 | 06:41:19.349 | 10.214 | Slow |
| Z5.5 | C | On TEST Scope Narrow, check the row. | "In GodsEye" text. No switch (C did not add it). | In GodsEye, no switch. | Pass | 06:41:19.350 | 06:41:24.384 | 5.034 | Slow |
| Z5.6 | C, B, A | What is one specific detail from the document “TEST Scope Narrow”? Cite that document and answer in one short sentence. Do not include secrets. | C Hit. B Hit. A Hit.  | C Hit at 06:41:59.207 UTC (7.926 s). B Hit at 06:42:27.220 UTC (6.845 s). A Hit at 06:43:09.648 UTC (8.404 s).  | Pass | 06:41:59.207 | 06:43:18.052 | 78.845 | Too slow |
| Z5.7 | A | On TEST Scope Sales, More → **Access**. Change Team only from TEST Sales to **TEST Engineering**. Save. | The row shows TEST Engineering. | F2 showed TEST Engineering. | Pass | 06:43:33.964 | 06:43:36.946 | 2.982 | Acceptable |
| Z5.8 | C | What is one specific detail from the document “TEST Scope Sales”? Cite that document and answer in one short sentence. Do not include secrets. | C Hit.  | C Hit at 06:43:59.030 UTC (9.167 s).  | Pass | 06:43:59.030 | 06:44:08.197 | 9.167 | Slow |
| Z5.9 | A | Change TEST Scope Sales back to Team only → **TEST Sales**. | Saved. | F2 showed TEST Sales. | Pass | 06:44:26.999 | 06:44:30.526 | 3.527 | Acceptable |
| Z5.10 | C | What is one specific detail from the document “TEST Scope Sales”? Cite that document and answer in one short sentence. Do not include secrets. | C Miss.  | C Hit, repeated at 06:44:49.322 UTC (6.909 s).  | Fail | 06:44:49.322 | 06:44:56.231 | 6.909 | Slow |
| Z5.11 | A | On TEST Scope Narrow, click the GodsEye switch (on → off). | The dot is empty. "In GodsEye" is gone. The message "GodsEye no longer reads “TEST Scope Narrow”. It’s still in Docs." | Switch off. GodsEye no longer reads “TEST Scope Narrow”. It’s still in Docs. | Pass | 06:45:01.986 | 06:45:05.863 | 3.877 | Acceptable |
| Z5.12 | A, C | What is one specific detail from the document “TEST Scope Narrow”? Cite that document and answer in one short sentence. Do not include secrets. | A Miss. C Miss.  | A Hit, repeated at 06:46:48.336 UTC (8.004 s). C Hit, repeated at 06:47:23.030 UTC (7.456 s).  | Fail | 06:46:48.336 | 06:47:30.486 | 42.150 | Too slow |
| Z5.13 | — | Run Q1. | TEST Scope Narrow: in GodsEye 0. TEST Scope Sales: team TEST Sales, scope matches true. | 4 rows. See section 4. | Pass | 06:47:49.026 | 06:47:53.191 | 4.165 | Acceptable |
| Z5.14 | C | In Docs, More → Access on **TEST Scope Private**: change to **Everyone**. Save. Then turn its GodsEye switch **off**. | Row: Everyone, no "In GodsEye". | Everyone saved. Lead switched F3 off. | Pass | 06:48:05.102 | 06:48:11.307 | 6.205 | Slow |
| Z5.15 | A | Refresh Docs. On TEST Scope Private (now visible to A), hover. Click the **GodsEye** switch (off → on). | A has the switch (A is a manager and can see the link). "Reading…", then "In GodsEye". | CEO switched F3 on. In GodsEye, added by Lead. Reading label not captured. | Pass | 06:48:17.707 | 06:48:28.848 | 11.141 | Slow |
| Z5.16 | — | Run Q1. | TEST Scope Private: in GodsEye 1, **owner matches true** (the owner is TEST Lead, not TEST CEO). | 4 rows. See section 4. | Pass | 06:48:33.147 | 06:48:37.124 | 3.977 | Acceptable |
| Z5.17 | C | More → Access on TEST Scope Private: change back to **Only you**. Save. | Row: Only you. | F3 Only you restored. | Pass | 06:48:50.782 | 06:48:54.133 | 3.351 | Acceptable |
| Z5.18 | A, B | What is one specific detail from the document “TEST Scope Private”? Cite that document and answer in one short sentence. Do not include secrets. | A Miss. B Miss.  | A Miss at 06:49:20.532 UTC (7.419 s). B Miss at 06:49:50.853 UTC (6.421 s).  | Pass | 06:49:20.532 | 06:49:57.274 | 36.742 | Too slow |
| Z5.19 | C | What is one specific detail from the document “TEST Scope Private”? Cite that document and answer in one short sentence. Do not include secrets. | C Hit.  | C Hit at 06:50:09.746 UTC (9.038 s).  | Pass | 06:50:09.746 | 06:50:18.784 | 9.038 | Slow |
| Z6.1 | B | As B, Add link → paste F1 (A’s company link, B can see it). Check. Access: Everyone. Add. | Message: "TEST Scope Company is already in Docs, added by …". No new row. | Already in Docs, added by ceodesk2003. One F1 row. | Pass | 06:50:51.897 | 06:50:57.286 | 5.389 | Slow |
| Z6.2 | A | As A, Add link → paste **F3** (C’s private link; A cannot see it). Check. Access: **Everyone**. Do **not** tick GodsEye. Add. | A new row for A (name "TEST Scope Private" or the name A typed). The message does **not** name TEST Lead. | CEO-owned F3 Everyone, off. Added message did not name Lead. | Pass | 06:51:15.652 | 06:51:18.314 | 2.662 | Acceptable |
| Z6.3 | — | Run Q1. | Two rows named TEST Scope Private: one added by TEST Lead (**private**, in GodsEye 1), one added by TEST CEO (company, in GodsEye 0). C’s row is **still private**. | 5 rows. See section 4. | Pass | 06:51:20.898 | 06:51:27.479 | 6.581 | Slow |
| Z6.4 | C | What is one specific detail from the document “TEST Scope Private”? Cite that document and answer in one short sentence. Do not include secrets. | C Hit.  | C Hit at 06:52:07.909 UTC (8.241 s).  | Pass | 06:52:07.909 | 06:52:16.150 | 8.241 | Slow |
| Z6.5 | A | On A’s own TEST Scope Private row, More → **Remove**. Confirm. | A’s row is gone. | CEO’s F3 disappeared. No Drive deletion. | Pass | 06:58:24.758 | 06:58:26.822 | 2.064 | Acceptable |
| Z6.6 | — | Run Q1. | One row TEST Scope Private (added by TEST Lead, private, in GodsEye 1). | 4 rows. See section 4. | Pass | 06:58:33.167 | 06:58:42.286 | 9.119 | Slow |
| Z6.7 | C | What is one specific detail from the document “TEST Scope Private”? Cite that document and answer in one short sentence. Do not include secrets. | C Hit.  | C Hit at 06:58:59.154 UTC (8.389 s).  | Pass | 06:58:59.154 | 06:59:07.543 | 8.389 | Slow |
| Z7.1 | A | In Docs, click the tabs **Company** and **Your teams**. Type "Scope" in **Search docs**. | The lists filter. Each TEST Scope file shows once. | Company search returned F1, F2 and F4 once. Your teams changed the list. No matching file buttons were exposed in the collapsed team view. | Unverified | 06:59:19.015 | 06:59:22.327 | 3.312 | Acceptable |
| Z7.2 | A | Add F6 (folder), Access **Everyone**. Click the folder row. | The folder opens and lists its content (empty is OK: "This folder is empty."). Click "All docs" to go back. | Folder added in 2.078 s. Folder view opened in 0.930 s. Reopened and confirmed contents. Returned via All docs. | Pass | 06:59:30.809 | 06:59:42.354 | 11.545 | Slow |
| Z7.3 | C | What tasks are open in TEST Engineering? | C Task answer.  | C Task answer at 06:59:50.916 UTC (7.743 s).  | Pass | 06:59:50.916 | 06:59:58.659 | 7.743 | Slow |
| Z8.1 | A | Open the browser console. Load `http://localhost:3000/workspace/00000000-0000-0000-0000-000000000000`. | The app goes to the workspace list. A has one workspace, so TEST Company opens by itself. No empty dashboard. Record the seconds. | TEST Company greeting appeared. URL settled at dashboard?view=home with Yesterday and Needs you by 07:01:04.044. | Pass | 07:00:50.097 | 07:00:54.638 | 4.541 | Acceptable |
| Z8.2 | A | Read the console. | No "Error setting active workspace: {}" and no "Failed to set active workspace from URL param: {}". | Neither specified error appeared in the visible console, including the later check. | Pass | 07:00:54.640 | 07:00:54.974 | 0.334 | Fast |
| Z8.3 | A | Press the browser Back button once. | The browser does not go back to the `00000000-…` address (it was replaced). | Back returned to dashboard?view=documents. | Pass | 07:01:04.045 | 07:01:09.417 | 5.372 | Slow |
| Z9.1 | A | Remove A’s links: TEST Scope Company, TEST Scope Sales, TEST Scope Narrow, TEST Scope Folder (More → Remove, confirm). | All 4 are gone. | Four CEO links gone. Individual confirmations took 2.725, 3.538, 2.891 and 3.498 s. | Pass | 07:01:22.127 | 07:02:13.998 | 51.871 | Too slow |
| Z9.2 | C | Remove C’s link TEST Scope Private. | It is gone. | Lead’s F3 gone. Original yolo_training_script.md still listed. | Pass | 07:02:21.959 | 07:02:25.489 | 3.530 | Acceptable |
| Z9.3 | — | Run Q1, and the query below. | Q1: 0 rows. The query below: 0. | Zero links and zero matching AI documents. | Pass | 07:02:40.638 | 07:02:49.299 | 8.661 | Slow |
| Z9.4 | User | Give cleanup notice adapted to existing files. | — | Original files are user data. No deletion request for them. Cleanup notice in final message. | Unverified | — | — | — | — |

