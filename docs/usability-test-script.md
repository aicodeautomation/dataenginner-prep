# Usability test script: Conduit lessons, exercises and rubric

A moderated, think-aloud test with real learners. Five tasks, about 40 minutes per
session. Run it with 5 participants per round: that finds most of the problems
a round can find; fix them, then run another 5.

## Who to recruit

- Preparing for a data engineering or AI data engineering interview in the next 3 months.
- Mix: 2 career switchers (analyst or backend engineer), 2 working data engineers, 1 new graduate.
- At least 2 sessions on a phone (their own, iOS and Android if you can), the rest on a laptop.
- At least 1 participant who uses reduced motion, a screen reader, or zoom at 200 %. Ask in the screener; do not assume.
- Not anyone who has seen Conduit before.

## Setup

- A fresh browser profile (or a private window) so no progress, motion or caption choice is saved.
- Start URL: `https://data-engineering-prep-hub.vercel.app/lessons` (or the preview for the build you are testing).
- Record screen and voice with consent. On a phone, share the screen through the call app or use a document camera.
- A note-taker separate from the moderator, if you can. Use the log sheet at the end.
- Timer for each task. Stop a task at its time limit and move on; that is data, not failure.

## Moderator script

### Introduction (3 min)

> Thanks for helping. We're testing the site, not you: if something is hard, that is exactly what we need to find. Please think aloud: say what you're looking at, what you expect, and what surprises you. I won't help much while you work, because we want to see what happens when you're on your own. You can stop at any time. Is it OK to record the screen and your voice?

### Warm-up (2 min)

> Tell me about your interview prep so far. What's the hardest topic for you? How do you usually practise: videos, books, coding sites?

## The five tasks

Read each task aloud and also give it to the participant on a card or in the chat. Do not use the words on the buttons ("Search", "Next", "Rubric", "Score") in your own prompts beyond what is written here.

### Task 1. Find a lesson from an interview question (limit 2 min)

> An interviewer has just asked you: "Return the top 2 products by revenue in each category." Find the part of this site that would help you answer that.

**Success:** opens "Top N per group" (`/lessons/sql-top-n`).
**Observe:** do they use search, the course menu or the topic map? What do they type? Do they recognise the lesson title as the answer?
**Follow-up:** "Was that where you expected to end up?"

### Task 2. Learn the idea from the animation (limit 8 min)

Start them on `/lessons/spark-shuffle/1` if they are not on a Spark lesson.

> Use this lesson to understand why a join can be expensive in Spark. When you think you could explain it to a friend, stop and tell me.

**Success:** explains in their own words that rows with the same key must end up on the same executor, so both tables are sent across the network.
**Observe:**
- Do they find and use play, pause, the step buttons or the scrubber? Do they drag the scrubber back to re-watch a move?
- Do they read the caption under the picture, the step text, or both? On a phone, do they scroll between picture and text?
- Do they notice the ring on the rows that move?
- Do they answer the recall and check questions before moving on?

**Probe after:** "What was the picture showing at step 4?" "Was anything moving too fast or too slow?" "Did anything on the picture distract you?"

### Task 3. Practise under time pressure (limit 10 min)

> You'd like to practise the top-N question as if you were in the interview, with the real time limit. Do that now. Write your answer as you would in the interview.

**Success:** opens the exercise, starts the clock, runs a query and sees "All tests pass" (or makes real progress before time runs out).
**Observe:**
- How do they get to the exercise: the Practice stage, the last step's Next, or something else?
- Do they start the clock? Do they look at it while working? On a phone, can they still see it?
- Do they open "Tables and sample rows"? What do they do after an error?
- Do they press "Reset to starter" and then try to get their work back?

### Task 4. Score your answer (limit 4 min)

> Now judge how well you did, the way the interviewer would.

**Success:** ticks the rubric items they met and can say whether they would likely pass.
**Observe:** do they follow the link from the test result to the rubric? Do they understand the pass line on the meter? Do they open the model answer before or after scoring, and what do they do with it?
**Probe after:** "How confident are you in that score? What would make you more confident?"

### Task 5. Pick up where you'd continue tomorrow (limit 3 min)

> Imagine it's the next day and you're coming back to keep going. Show me what you'd do next.

**Success:** goes to the next lesson in the track (from "Next lesson" on the exercise, the course menu, or the Learn tab), or explains a reasonable plan using the site.
**Observe:** do they notice the next-lesson card? Do they understand where they are in the course (track and lesson number)? Do they want to see their past scores?

## Wrap-up (5 min)

1. "On a scale of 1 to 7, how easy or hard was it overall to go from learning the idea to scoring your answer?" (Single Ease Question for the whole flow.)
2. System Usability Scale: hand them the standard 10-item SUS form.
3. "What one thing would you change?"
4. "Would you use this for your prep? What would make you come back tomorrow?"
5. Thank them; pay the incentive.

## What to record

Per task: success (yes / with help / no), time on task, errors, where they hesitated more than 5 seconds, and quotes. Use the sheet below and copy it per participant.

| Task | Success | Time | Path taken | Errors / hesitations | Quote |
|---|---|---|---|---|---|
| 1. Find a lesson | | | | | |
| 2. Learn from the animation | | | | | |
| 3. Timed exercise | | | | | |
| 4. Score with the rubric | | | | | |
| 5. Continue tomorrow | | | | | |

Device / browser: ______  Reduced motion or assistive tech: ______  SEQ: __ / 7  SUS: ___

## Analysis

- For each task: completion rate, median time, and the problems seen, with how many participants hit each one.
- Rate each problem with the same severity scale as the heuristic review (1 cosmetic to 4 catastrophe) and match it to a heuristic where one fits, so it lines up with `docs/ux-audit/README.md`.
- Compare phone and desktop separately; this redesign changed the phone layout most.
- Report the SUS mean (68 is about average) and the SEQ for the whole flow.
- Fix the severity 3 and 4 problems, then test again with 5 new people.
