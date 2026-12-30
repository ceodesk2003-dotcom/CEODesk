# Drishti Labs: plan for January to March 2027

This is the company plan for the next three months. It says what we are building, why, what is in the way, and who decides what. Everyone in the company can read it.

## Where we are

TrafficEye v1 is live. It reads number plates from traffic cameras and helps officers follow a car across the city.

Two projects are running now:

- **Signal Pilot (Phase 2)**, run by the Platform team: run TrafficEye on 40 live signals and get ready for a second city.
- **Face clean-up v2**, run by the Vision AI team: make blurry faces from night cameras clear enough to use, without inventing details.

## Our three goals

### 1. Finish Signal Pilot and be ready for a second city

What has to be true by the end of March:

- TrafficEye runs on all 40 signals.
- Car re-identification runs twice as fast on the edge box, so it keeps up with live traffic.
- Edge boxes can be updated to a new model safely, without taking a signal offline.
- Officers can see a car's route on the map in their dashboard.
- The data agreement with the second city is signed.

### 2. Ship Face clean-up v2

- Test the two night unblur models (GFPGAN and CodeFormer) on 500 night faces and pick one.
- Train v2 on the hackathon photos.
- Stop the model from adding fake details to faces wearing helmets. A clean-up that invents a face is worse than no clean-up.

### 3. Read regional number plates

- Read Hindi and Kannada number plates, not only English ones.
- Label 3,000 rainy night plates so the reader works in bad weather.
- Write the model card for the plate reader: what it was trained on, where it works well, and where it does not.

## What is in the way

These are the problems that can stop the plan. Each one has a task in CEODesk.

- **The second city's data agreement is not signed.** Without it we cannot start there. Field & Partnerships owns this.
- **We do not have enough GPU hours.** Training for Face clean-up v2 is waiting. We have asked the cloud provider for more, and the budget for January to March still needs approval.
- **The Silk Board camera sends no images after 9 pm.** Signal Pilot loses that junction every night until it is fixed.
- **Two cars close together get each other's plate numbers.** This is the most serious bug: a wrong plate sends an officer after the wrong car. It must be fixed before the second city.
- **We are short of people.** We need to hire 2 ML engineers for Vision AI.

## Decisions the CEO needs to make

- Approve the GPU budget for January to March 2027.
- Review December costs before the budget is approved.
- Agree the 2027 roadmap for Vision AI, which the Vision AI lead is writing now.

## Who does what

- **CEO:** the budget, the second-city agreement, hiring, and the roadmap sign-off.
- **Vision AI lead:** Face clean-up v2, regional plates, the plate mix-up bug, and the 2027 roadmap.
- **Platform lead:** Signal Pilot on the signals, the edge boxes, the officer map, and the Silk Board camera.
- **Field & Partnerships:** the second city and its data agreement.

## How we work

- Every piece of work is a task with one owner and a due date.
- Everyone writes a short report at the end of the day: what got done, what's next, and whether they are on track, at risk, or blocked.
- If something is blocked, mark it blocked the same day. Nobody should have to go looking for bad news.
