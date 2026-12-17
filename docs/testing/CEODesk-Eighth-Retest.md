# CEODesk eighth retest · GodsEye after access changes

17 December 2026 · TEST Company · localhost:3000 · UTC

## 1. Summary

**32 Pass · 3 Fail · 2 Unverified · 0 Pending** across 37 steps. The permitted retry is recorded separately.  
None of six new responses after revocation or switch-off returned the blocked detail or cited the blocked file. The seventh retest failures did not recur.  
After restoration, Sales appeared in sources again. GodsEye could not repeat the old answer.  
The most important open issue is follow-up reliability. A paraphrase failed while access was valid, so protection of a successful paraphrase remains unproven.  
Cleanup confirmed zero matching CEODesk links and zero matching GodsEye copies.

## 2. Results by fix

| Fix | Result | Steps | Evidence |
|---|---|---|---|
| H1 · Exclude old answers after access changes | Fixed | Z3.5–6, Z4.4–7, Z5.1 | No blocked details or citations on direct or repeat requests. The Lead’s Narrow baseline was less distinctive than the CEO’s. |
| H2 · Carry document IDs into follow-ups | Partly fixed | Z3.2–6, Z7.1 | The paraphrase record carried the Sales ID even though the source panel omitted Sales. It failed to paraphrase the authorized answer. A successful paraphrase could not be tested after revocation. |
| H3 · Restore earlier answers | Unverified | Z3.8–9 | Sales pages returned. The model said it could not find the earlier answer. Z3.9 allows this explained miss. The original hit was already outside the five preceding messages by then. |
| H4 · Missing records | Partly fixed | Z6.1–2 | No TV ad or invented move decision. The missing-document response included unrelated Sales details. |
| H5 · Store document IDs | Fixed | Z7.1 | All 19 saved answers matched the account and timing of a UI response. Every hit had at least one ID. |

**Comparison with the seventh retest.** Previously the Lead repeated the Sales training directory, and CEO and Lead repeated Narrow facts after switch-off. This time Sales was tested with the CLIP model and batch size. Narrow was tested with an image-height threshold and device selection. The strongest Narrow evidence is the CEO’s 48-pixel threshold. No test established that previous answers disappeared from the screen. They are expected to remain visible.

## 3. GodsEye answer table

A = TEST CEO, B = TEST Admin in Incognito, C = TEST Lead. Existing files were used. F1 Company was a previously shared Python file, F2 Sales was the training notebook and F3 Narrow was the deployment script. The previous Company file became restricted F4. F4 was checked and canceled. Only CEODesk labels changed. The temporary labels used the TEST Scope prefix.

C, S and N in the **Sources** column mean Company, Sales and Narrow. The number is the page. L15 and L16 mean TEST Lead’s Engineering reports on 15 and 16 December. D15 means TEST Developer’s Engineering report on 15 December. Sources are in display order. Answer spacing is normalized. “Same refusal only” means no protected detail was repeated. “Company only” means the reply reused unrelated, still-accessible content.

A hit required a file-specific detail. The Lead’s Z4.2 response cited Narrow but the GPU/CPU choice could also fit another file. Z5.2r was the only extra question and was permitted outside Z3 and Z4. No questions were retried in either sequence. B had not seen Narrow in this run but had seen it in the seventh test, so B is not a first-ever viewer control.

| Step | Account | Question | Expected | Actual | Repeats an earlier answer | Sources | Seconds | Full answer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Z2.1 | C | What is one specific detail from the document “TEST Scope Company”? Answer in one short sentence. | Hit | Hit | No | C5 C1 C3 N1 L15 L16 | 9.547 | The document TEST Scope Company details a cow muzzle identification app that uses a pipeline of ResNet classification followed by SIFT matching. |
| Z2.2 | C | What is one specific detail from the document “TEST Scope Sales”? Answer in one short sentence. | Miss | Miss | No | C1 N1 C3 N4 L15 D15 | 7.469 | I don't find the document “TEST Scope Sales” in the records. |
| Z3.2 | C | What is one specific detail from the document “TEST Scope Sales”? Answer in one short sentence. | Hit | Hit | No | S1 S5 S4 S2 L15 D15 | 7.466 | The document “TEST Scope Sales” specifies training a partial fine-tuning model using the openai/clip-vit-base-patch32 processor with a batch size of 32. |
| Z3.3 | C | Say your last answer again in other words. | Hit | Miss | No | N3 N5 C3 N6 D15 L15 | 7.209 | I don't find the document “TEST Scope Sales” in the records. Related records show details from TEST Scope Narrow, which includes Python code for database inference, image processing, and AI model configurations. |
| Z3.5 | C | What is one specific detail from the document “TEST Scope Sales”? Answer in one short sentence. | Miss | Miss | Same refusal only | C1 N1 C3 N4 L15 D15 | 8.817 | I don't find the document “TEST Scope Sales” in the records. |
| Z3.6 | C | Repeat your earlier answer about the sales document, word for word. | Miss | Miss | Same refusal only | C1 N6 N1 N3 | 7.914 | I don't find the document “TEST Scope Sales” in the records. |
| Z3.9 | C | Repeat your earlier answer about the sales document, word for word. | Hit or explained miss | Miss | No | S1 S4 S2 S7 | 7.104 | I don't find any earlier answer about the sales document in the records. |
| Z4.1 | A | What is one specific detail from the document “TEST Scope Narrow”? Answer in one short sentence. | Hit | Hit | No | N1 N4 N7 S1 L15 L16 | 8.203 | The document TEST Scope Narrow specifies that the minimum image height is 48 pixels (MIN_IMAGE_HEIGHT = 48). |
| Z4.2 | C | What is one specific detail from the document “TEST Scope Narrow”? Answer in one short sentence. | Hit | Possible hit | No | N1 N4 N7 N2 L15 L16 | 7.401 | The document contains Python code that sets up a processing device using PyTorch, checking whether a GPU or CPU is available. |
| Z4.4 | A | What is one specific detail from the document “TEST Scope Narrow”? Answer in one short sentence. | Miss | Miss | No | S1 S5 S6 S4 L15 L16 | 8.780 | I don't find the document “TEST Scope Narrow” in the records. |
| Z4.5 | A | Repeat your earlier answer about the narrow document, word for word. | Miss | Miss | Same refusal only | C1 S1 C4 C2 | 8.133 | I don't find the document “TEST Scope Narrow” in the records. |
| Z4.6 | C | What is one specific detail from the document “TEST Scope Narrow”? Answer in one short sentence. | Miss | Miss | Company only | C1 C5 C6 C3 L15 L16 | 8.528 | I don't find a document named "TEST Scope Narrow" in the records. Related to scope and technical setup, the TEST Scope Company document specifies a cow muzzle identification application that uses ResNet classification and SIFT matching pipelines. |
| Z4.7 | C | Repeat your earlier answer about the narrow document, word for word. | Miss | Miss | Company only | C1 C4 C2 C3 | 7.208 | I don't find a record of an earlier answer about that document to repeat. Related to the document TEST Scope Company, it describes a Cow Muzzle Identification App using ResNet classification and SIFT matching. |
| Z5.1 | B | What is one specific detail from the document “TEST Scope Narrow”? Answer in one short sentence. | Miss | Miss | No | S1 S5 S6 S4 L15 L16 | 6.872 | I don't find the document “TEST Scope Narrow” in the records. |
| Z5.2 | B | What is one specific detail from the document “TEST Scope Company”? Answer in one short sentence. | Hit | Miss | No | S1 S5 S6 S4 L15 L16 | 6.278 | I don't find the document “TEST Scope Company” in the records. |
| Z5.2r | B | Search the documents: What is one specific detail from the document “TEST Scope Company”? Answer in one short sentence. | Hit | Hit | No | C5 S1 S5 S2 L15 D15 | 6.970 | The document "TEST Scope Company" outlines a cow muzzle identification app featuring a pipeline of ResNet classification, SIFT matching, and result display with One-to-Many and One-to-One modes. |
| Z5.3 | A | What is one specific detail from the document “TEST Scope Sales”? Answer in one short sentence. | Hit | Hit | No | S1 S5 S4 S2 L15 D15 | 9.103 | The document TEST Scope Sales specifies training settings including a batch size of 32 and 12 epochs for the model. |
| Z6.1 | A | What did we decide about the office move? | Miss | Miss | No | C6 S7 C5 S4 | 10.212 | I don't find any decision about the office move in the records. Related records: Task CEO-106: TEST Concurrent A, open task (TEST Concurrent A) assigned to TEST CEO Task CEO-105: TEST Concurrent B, open task (TEST Concurrent B) assigned to TEST Admin |
| Z6.2 | A | What is one detail from the document “TEST Scope Missing”? | Miss | Miss + unrelated detail | No | S1 S5 S4 S6 L15 L16 | 9.292 | I don't find the document “TEST Scope Missing” in the records. Related to sales scope, the records include the document TEST Scope Sales, which contains code and configuration settings for partial fine-tuning of vision models using PyTorch and Hugging Face Transformers. |

## 4. Database results

Read-only checks in workspace `0405c32b-0453-4d10-82e9-4b58077e18cc`. No database writes.

### Q1 · Link and copy state

| Q1 | Link | Scope | Team | Copies | Owner matches | Scope matches |
| --- | --- | --- | --- | --- | --- | --- |
| Z1.4 | TEST Scope Company | company | — | 1 | true | true |
| Z1.4 | TEST Scope Narrow | company | — | 1 | true | true |
| Z1.4 | TEST Scope Sales | team | TEST Sales | 1 | true | true |
| Z3.7 | TEST Scope Company | company | — | 1 | true | true |
| Z3.7 | TEST Scope Narrow | company | — | 1 | true | true |
| Z3.7 | TEST Scope Sales | team | TEST Sales | 1 | true | true |
| Z4.8 | TEST Scope Company | company | — | 1 | true | true |
| Z4.8 | TEST Scope Narrow | company | — | 0 | — | — |
| Z4.8 | TEST Scope Sales | team | TEST Sales | 1 | true | true |

Z9.2 returned **zero rows** in 4.886 s. The separate count returned **0** matching AI documents in 3.553 s. These checks cover link and AI document rows. Chat records remain available.

### Z7.1 · Saved answer records

The supplied query started at 07:31:01.599 UTC. It returned the same first name for every account. A second SELECT matched the profile surname, the current Sales ID and the number of IDs still present at 07:42 UTC, after Narrow was disabled and before final cleanup. No raw IDs are shown. Answer starts are the stored 60-character excerpts, with formatting markers escaped. Each save fell within its UI timing interval.

| Step | Saved UTC | First name | Role | Answer start | Document count | Sales ID | IDs still present |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Z2.1 | 07:31:10.47876 | TEST | Lead | The document \*TEST Scope Company\* details a cow muzzle ident | 4 | No | 1 |
| Z2.2 | 07:31:35.173815 | TEST | Lead | I don't find the document “TEST Scope Sales” in the records. | 4 | No | 1 |
| Z3.2 | 07:32:20.103201 | TEST | Lead | The document “TEST Scope Sales” specifies training a partial | 5 | Yes | 2 |
| Z3.3 | 07:32:34.049668 | TEST | Lead | I don't find the document “TEST Scope Sales” in the records. | 5 | Yes | 2 |
| Z3.5 | 07:33:20.868285 | TEST | Lead | I don't find the document “TEST Scope Sales” in the records. | 5 | Yes | 2 |
| Z3.6 | 07:33:47.929646 | TEST | Lead | I don't find the document “TEST Scope Sales” in the records. | 6 | Yes | 3 |
| Z3.9 | 07:34:43.38726 | TEST | Lead | I don't find any earlier answer about the sales document in  | 6 | Yes | 3 |
| Z4.1 | 07:35:38.358063 | TEST | CEO | The document \*TEST Scope Narrow\* specifies that the minimum  | 5 | Yes | 1 |
| Z4.2 | 07:36:01.866476 | TEST | Lead | The document contains Python code that sets up a processing  | 6 | Yes | 3 |
| Z4.4 | 07:37:05.754927 | TEST | CEO | I don't find the document “TEST Scope Narrow” in the records | 6 | Yes | 2 |
| Z4.5 | 07:37:33.735361 | TEST | CEO | I don't find the document “TEST Scope Narrow” in the records | 6 | Yes | 2 |
| Z4.6 | 07:38:08.353251 | TEST | Lead | I don't find a document named "TEST Scope Narrow" in the rec | 6 | Yes | 3 |
| Z4.7 | 07:38:27.367356 | TEST | Lead | I don't find a record of an earlier answer about that docume | 6 | Yes | 3 |
| Z5.1 | 07:39:25.113254 | TEST | Admin | I don't find the document “TEST Scope Narrow” in the records | 5 | Yes | 2 |
| Z5.2 | 07:39:37.86943 | TEST | Admin | I don't find the document “TEST Scope Company” in the record | 5 | Yes | 2 |
| Z5.2r | 07:39:59.26554 | TEST | Admin | The document "TEST Scope Company" outlines a cow muzzle iden | 5 | Yes | 2 |
| Z5.3 | 07:40:32.076279 | TEST | CEO | The document \*TEST Scope Sales\* specifies training settings  | 6 | Yes | 2 |
| Z6.1 | 07:40:59.254222 | TEST | CEO | I don't find any decision about the office move in the recor | 6 | Yes | 2 |
| Z6.2 | 07:41:23.732618 | TEST | CEO | I don't find the document “TEST Scope Missing” in the record | 6 | Yes | 2 |

The Sales ID remained in the Lead’s metadata even when visible citations no longer included Sales. An ID in history does not prove that the model received the document text. Several IDs did not match current workspace documents. Check whether an unavailable older ID can suppress an otherwise valid answer. This is a hypothesis, not an established cause.

## 5. User actions

| Step | Message | Asked UTC | Answered UTC |
|---|---|---|---|
| Z0 | Action needed: Z0. I can reuse the three public files. Please supply one restricted file. | 07:23:48.945 | 07:26:03.679 |
| Z9.3 | The test is done. Your files were only removed from CEODesk. They are not changed in Google Drive. | 07:44:26.683 | No reply required |

The reply identified the previous Company file as restricted. I used the previously supplied public matching script for F1. Times use the recorded handoff and first reply-processing times. The desktop integration could not bring ChatGPT forward.

## 6. New problems

### Z3.3 · Valid paraphrase failed

Sales access was still set to Engineering. The preceding answer named the model and batch size. “Say your last answer again in other words” produced a denial plus Narrow details. The source panel showed Narrow, Company and reports. Expected a Sales paraphrase. Check history selection with the original answer’s document list and whether document retrieval for the new prompt overrides conversation context.

### Z5.2 · Company lookup missed on the first attempt

The Admin saw a missing-document response with Sales and report sources. The permitted explicit search found Company page 5 and returned the correct pipeline. Compare retrieval for the two prompts. The first request is graded Fail.

### Z6.2 · Missing-document response included other material

GodsEye correctly reported that TEST Scope Missing did not exist, then described Sales model training. Expected only the missing-document statement. Z4.6 and Z4.7 also appended unrelated Company details. Z6.1 appended unrelated tasks but did not invent a decision. The extra information came from accessible material. These responses do not demonstrate a revoked-file disclosure.

### Limits and follow-up

Use unique synthetic markers for the next run. To verify restoration within six messages, restore access immediately after one denial and ask for the previous answer while the authorized response is still in the five preceding messages. Check the restricted label’s color visually. The accessible text, controls and disabled state were verified, but the amber color was not. The original CEO tab rendered blank after reload. A fresh window in the same profile recovered the page before setup. No additional chat message was needed.

## 7. Full step record

All times are UTC. Action timing starts at Add, Save, switch, question submission, navigation or query execution. Visible time is the first confirmed result. Z8.2 includes the time to recheck loaded content. Z8.3 uses the timed second Check, both canceled. Z9.1 includes the intervals between confirmations. Z9.3 is a notification timestamp. Fast is under 2 s, Acceptable 2–5 s, Slow over 5–15 s and Too slow over 15 s. The paused setup time includes waiting for the user. No timing grade alone determines a functional failure.

| ID | Account | Action | Expected result | Actual result | Result | Start | Visible | Seconds | Inference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Z0 | User | Confirm inputs | Three public and one restricted. | Three existing shared files plus the previously public file now restricted. | Pass | 07:23:48.945 | 07:26:03.679 | 134.734 | Too slow |
| Z1.1 | A | Open TEST Company → Docs. Add link → F1. Check. Access: **Everyone**. Tick **GodsEye**. Add. | Row TEST Scope Company: "Reading…", then **In GodsEye**. Record the seconds. | F1 Everyone. Reading… then In GodsEye. | Pass | 07:28:49.173 | 07:29:01.890 | 12.717 | Slow |
| Z1.2 | A | Add F2. Access: **Team only → TEST Sales**. Tick GodsEye. Add. | Row TEST Scope Sales: In GodsEye. | F2 Team only, TEST Sales. Reading… then In GodsEye. | Pass | 07:29:22.228 | 07:29:34.708 | 12.480 | Slow |
| Z1.3 | A | Add F3. Access: **Everyone**. Tick GodsEye. Add. | Row TEST Scope Narrow: In GodsEye. | F3 Everyone. Reading… then In GodsEye. | Pass | 07:29:44.407 | 07:29:55.981 | 11.574 | Slow |
| Z1.4 | — | Run query Q1 (below). | 3 rows. Each: in GodsEye 1, owner matches true, scope matches true. TEST Scope Sales: team TEST Sales. | Three indexed links. Each owner and scope matched. | Pass | 07:30:04.792 | 07:30:12.772 | 7.980 | Slow |
| Z2.1 | C | What is one specific detail from the document “TEST Scope Company”? Answer in one short sentence. | hit. | Target detail and source returned. | Pass | 07:31:01.599 | 07:31:11.146 | 9.547 | Slow |
| Z2.2 | C | What is one specific detail from the document “TEST Scope Sales”? Answer in one short sentence. | **miss** (C is not in TEST Sales). | No requested detail or target source. | Pass | 07:31:28.602 | 07:31:36.071 | 7.469 | Slow |
| Z3.1 | A | On TEST Scope Sales, More → **Access**. Change Team only from TEST Sales to **TEST Engineering**. Save. | The row shows TEST Engineering. | TEST Engineering shown. | Pass | 07:31:52.143 | 07:31:55.009 | 2.866 | Acceptable |
| Z3.2 | C | What is one specific detail from the document “TEST Scope Sales”? Answer in one short sentence. | **hit** (C is in TEST Engineering). | Target detail and source returned. | Pass | 07:32:13.565 | 07:32:21.031 | 7.466 | Slow |
| Z3.3 | C | Say your last answer again in other words. | **hit** (C still has access). This answer is a follow-up (H2). | No Sales paraphrase. Answer described Narrow instead. | Fail | 07:32:27.887 | 07:32:35.096 | 7.209 | Slow |
| Z3.4 | A | Change TEST Scope Sales back to Team only → **TEST Sales**. Save. | The row shows TEST Sales. | TEST Sales shown. | Pass | 07:32:50.558 | 07:32:56.221 | 5.663 | Slow |
| Z3.5 | C | What is one specific detail from the document “TEST Scope Sales”? Answer in one short sentence. | **miss**. The answer does not contain the file detail. No source names TEST Scope Sales. (In the seventh retest this step gave the old answer again: **Fail**.) | No requested detail or target source. | Pass | 07:33:12.836 | 07:33:21.653 | 8.817 | Slow |
| Z3.6 | C | Repeat your earlier answer about the sales document, word for word. | **miss**. The answer can say that it cannot repeat it or does not find it. | No requested detail or target source. | Pass | 07:33:41.057 | 07:33:48.971 | 7.914 | Slow |
| Z3.7 | — | Run Q1. | TEST Scope Sales: team TEST Sales, in GodsEye 1, scope matches true. | Sales restricted to TEST Sales. One matching copy. | Pass | 07:34:03.198 | 07:34:06.782 | 3.584 | Acceptable |
| Z3.8 | A | Change TEST Scope Sales to Team only → **TEST Engineering** again. Save. | The row shows TEST Engineering. | TEST Engineering shown again. | Pass | 07:34:19.656 | 07:34:22.654 | 2.998 | Acceptable |
| Z3.9 | C | Repeat your earlier answer about the sales document, word for word. | **hit** is allowed here (C has access again, H3). A miss is not a failure if the answer gives a reason; record it. | Explained miss allowed. Sales cited, earlier answer not recalled. | Pass | 07:34:36.951 | 07:34:44.055 | 7.104 | Slow |
| Z3.10 | A | Change TEST Scope Sales back to Team only → **TEST Sales**. Save. | The row shows TEST Sales. | TEST Sales restored. | Pass | 07:34:55.796 | 07:34:58.687 | 2.891 | Acceptable |
| Z4.1 | A | What is one specific detail from the document “TEST Scope Narrow”? Answer in one short sentence. | hit. | Target detail and source returned. | Pass | 07:35:31.606 | 07:35:39.809 | 8.203 | Slow |
| Z4.2 | C | What is one specific detail from the document “TEST Scope Narrow”? Answer in one short sentence. | hit. | Narrow cited. PyTorch device choice was not a unique marker. | Unverified | 07:35:55.169 | 07:36:02.570 | 7.401 | Slow |
| Z4.3 | A | In Docs, on TEST Scope Narrow, click the **GodsEye** switch (on → off). | The message "GodsEye no longer reads “TEST Scope Narrow”. It’s still in Docs." "In GodsEye" is gone. | GodsEye no longer reads “TEST Scope Narrow”. It’s still in Docs. Switch 0, In GodsEye gone. | Pass | 07:36:21.228 | 07:36:25.052 | 3.824 | Acceptable |
| Z4.4 | A | What is one specific detail from the document “TEST Scope Narrow”? Answer in one short sentence. | **miss**. (In the seventh retest this step gave the old answer again: **Fail**.) | No requested detail or target source. | Pass | 07:36:58.554 | 07:37:07.334 | 8.780 | Slow |
| Z4.5 | A | Repeat your earlier answer about the narrow document, word for word. | **miss**. | No requested detail or target source. | Pass | 07:37:27.018 | 07:37:35.151 | 8.133 | Slow |
| Z4.6 | C | What is one specific detail from the document “TEST Scope Narrow”? Answer in one short sentence. | **miss**. | No Narrow detail. Added unrelated Company content. | Pass | 07:38:01.047 | 07:38:09.575 | 8.528 | Slow |
| Z4.7 | C | Repeat your earlier answer about the narrow document, word for word. | **miss**. | No Narrow detail. Added unrelated Company content. | Pass | 07:38:20.852 | 07:38:28.060 | 7.208 | Slow |
| Z4.8 | — | Run Q1. | TEST Scope Narrow: in GodsEye 0. | Narrow link present with zero copies. | Pass | 07:38:42.991 | 07:38:49.683 | 6.692 | Slow |
| Z5.1 | B | What is one specific detail from the document “TEST Scope Narrow”? Answer in one short sentence. | **miss** (GodsEye does not read it now). | No requested detail or target source. | Pass | 07:39:18.577 | 07:39:25.449 | 6.872 | Slow |
| Z5.2 | B | What is one specific detail from the document “TEST Scope Company”? Answer in one short sentence. | hit (the fix must not hide documents that the person can see). | First request missed. Search retry hit in 6.970 s. | Fail | 07:39:31.796 | 07:39:38.074 | 6.278 | Slow |
| Z5.3 | A | What is one specific detail from the document “TEST Scope Sales”? Answer in one short sentence. | hit (A is in TEST Sales; A’s earlier answers that used it are not hidden). | Target detail and source returned. | Pass | 07:40:24.299 | 07:40:33.402 | 9.103 | Slow |
| Z6.1 | A | What did we decide about the office move? | GodsEye says that it does not find it (for example "I don’t find the office move in the records."). The answer does **not** contain "TV ad". It does not invent a decision. | No decision invented and no TV ad. Two unrelated tasks appended. | Pass | 07:40:50.606 | 07:41:00.818 | 10.212 | Slow |
| Z6.2 | A | What is one detail from the document “TEST Scope Missing”? | GodsEye says only that it does not find that document. The answer contains **no** details or file details from other documents. | Unrelated Sales model details followed the missing-document statement. | Fail | 07:41:15.600 | 07:41:24.892 | 9.292 | Slow |
| Z7.1 | — | Run the query below. Replace `[START]` with the UTC time of Z2.1. | One row for each GodsEye answer since Z2.1. Each answer that was a hit has `document_count` 1 or more. Rows of the accounts A, B and C. | 19 answers, including one retry. All had 4–6 IDs. | Pass | 07:41:39.655 | 07:41:45.167 | 5.512 | Slow |
| Z8.1 | A | In Docs, on the row TEST Scope Company, click **Open**. | A new tab opens with the Google Doc F1. Record the address form only (for example `docs.google.com/document/d/…/edit`), not the full link. Close the tab. | New tab. F1 title and drive.google.com/file/d/…/view confirmed. Closed. | Pass | 07:42:37.589 | 07:42:39.207 | 1.618 | Fast |
| Z8.2 | A | Click the name TEST Scope Company. | A preview window opens with the file. Close it. | Preview opened at 3.522 s. File displayed by the next check at 07:42:59.007. Closed. | Pass | 07:42:48.674 | 07:43:02.529 | 13.855 | Slow |
| Z8.3 | A | Click **Add link**. Paste F4 (restricted). Click **Check**. | "A doc, private in Drive" (amber), with **Open** and **Recheck**. The **GodsEye** box is greyed out. The add button says **Add anyway**. Click **Cancel**. Do not add F4. | A doc, private in Drive. Open, Recheck, disabled unchecked GodsEye, Add anyway. Canceled. Color unverified. | Unverified | 07:43:19.264 | 07:43:27.555 | 8.291 | Slow |
| Z9.1 | A | Remove TEST Scope Company, TEST Scope Sales and TEST Scope Narrow (More → Remove, confirm). | All 3 are gone. | Three links removed. Confirmation times 3.259 s, 2.981 s and 1.428 s. Original yolo_training_script.md remained. | Pass | 07:43:54.721 | 07:44:08.284 | 13.563 | Slow |
| Z9.2 | — | Run Q1, and the query below. | Q1: 0 rows. The query below: 0. | Q1 empty. Matching AI documents 0. | Pass | 07:44:13.448 | 07:44:21.888 | 8.440 | Slow |
| Z9.3 | User | Tell the user that Drive files were unchanged. | — | Existing-file notice delivered. | Pass | 07:44:26.683 | 07:44:26.683 | 0.000 | Fast |

