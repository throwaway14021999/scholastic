# Assignments & Quizzes — CRUD spec (all four personas, MCQ-only quizzes for v1)

**Pillar:** Assess
**Primary persona(s):** Teacher (author), Student (consumer/test-taker), Parent (read-only observer), Admin (oversight + integrity)
**Status:** designed (assignments shipped end-to-end; quizzes specified here, not yet built)

**Companion screens already built**
- `src/features/teacher/TeacherAssignments.tsx` — open / to-grade / graded tabs, per-row submission progress
- `src/features/teacher/TeacherAssignmentDetail.tsx` — submissions table, stat strip, rubric tab, in-sheet grader (slider + canned feedback)
- `src/features/teacher/AssignmentComposer.tsx` — multi-section publish, draft vs publish, submission type, late toggle, rubric toggle
- `src/features/student/StudentDue.tsx` — Today / This week / Later buckets
- `src/features/student/SubmitAssignmentDialog.tsx` — file / photo / text / voice, late badge, honor pledge, draft save
- `src/features/parent/ParentAssignments.tsx` — open / submitted / graded, no answer-level reveal

**Existing data model** in `src/mock/types.ts`: `Assignment`, `Quiz`, `QuizQuestion` (`single` | `multi` | `short` | `essay`, `choices`, `correctAnswerIds`, `points`).

---

## 0. North star

A teacher should be able to assemble a 10-question MCQ quiz, schedule it for Thursday's period 3, and walk away. A student should be able to take it on a phone with 2 bars of signal at the back of the bus. A parent should see *that* the quiz happened and the eventual score — never the answers. An admin should be able to spot, the morning after, that question 7 is broken or that section 9-B's average is anomalously high.

Five principles run through this spec.

1. **MCQ-first, generous later.** v1 ships single-correct and multi-correct only. No short-answer, no essay, no numeric input, no matching. The product earns the right to ship harder question types by nailing the easy one. Note: `QuizQuestionKind` already includes `short` and `essay` in the type — those values must not be selectable in the v1 composer.
2. **Auto-grading is the default; teacher override is the escape hatch.** Every MCQ submission is scored at the moment it's submitted. The teacher's job becomes *spot-checking and overriding*, not grading from scratch.
3. **Quizzes are a specialization of assignments, not a separate world.** They share the same shelf in the teacher's mind ("things I've assigned"), the same Due list for students, and the same gradebook destination. The composer forks early; everything downstream re-converges.
4. **Honor, not surveillance.** v1 has zero proctoring, zero webcam, zero keystroke monitoring. We do the lightweight, dignified things — an honor pledge, a "navigated away" log line, a calm screen — and trust the teacher to choose stakes and consequences.
5. **Calm under pressure.** A quiz screen is the highest-stress UI in the product. It loses chrome, mutes notifications, autosaves obsessively, and recovers cleanly from a dropped connection or a closed tab. The student should never lose progress, ever, full stop.

---

## 1. Data model (extending the existing types just enough)

```
Assignment {                                       // already exists
  id, title, courseId, sectionId, dueAt, postedAt,
  points, description, status, submissionCount?, expectedCount?
}

// NEW additive fields on Assignment, with safe defaults:
Assignment.kind                  // "task" (default) | "quiz"
Assignment.quizId?               // when kind === "quiz"
Assignment.allowLateUntil?       // ISO; null = hard cut at dueAt
Assignment.latePenaltyPct?       // 0–100; default 15
Assignment.attemptsAllowed?      // for quiz; default 1
Assignment.timeLimitMinutes?     // for quiz; null = untimed
Assignment.shuffleQuestions?     // bool
Assignment.shuffleChoices?       // bool
Assignment.resultsReleasePolicy  // "immediate" | "after_all_submit" | "manual"
Assignment.resultsReleasedAt?    // null until released
Assignment.scheduledFor?         // ISO; null = published now
Assignment.publishState          // "draft" | "scheduled" | "open" | "closed"
                                 // (richer than the existing 5-state `status`; lives alongside)
Assignment.honorPledgeText?      // school-customisable string

Quiz {                                             // already exists
  id, title, courseId, durationMinutes, questionIds,
  questions, attemptsAllowed, scheduledFor?
}

QuizQuestion {                                     // already exists
  id, prompt, kind, choices?, correctAnswerIds?, points
}
// v1 constraint: kind ∈ {"single", "multi"}; composer hides "short" and "essay".

// NEW
QuizAttempt {
  id
  quizId
  assignmentId                  // for parent/admin views to find it via Assignment lists
  studentId
  attemptNumber                 // 1, 2, ...
  startedAt
  submittedAt?                  // null until submitted
  expiresAt?                    // startedAt + timeLimit (+ accommodation extra)
  answers: { questionId, selectedChoiceIds: ID[], answeredAt }[]
  autoScorePoints               // computed at submit
  maxPoints
  overrideScorePoints?          // teacher override; if present, this wins
  overrideReason?               // free text for audit
  overrideBy?                   // teacherId
  overrideAt?
  state                         // "in_progress" | "submitted" | "auto_submitted"
                                //   | "voided" (integrity flag) | "released"
  navAwayCount                  // # of times the tab/visibility changed during attempt
  resumedFromCount              // # of times the student re-entered after a break
  device                        // "phone" | "tablet" | "laptop" (best-guess UA)
  network                       // "online" | "offline_resumed"
}

Accommodation {                                    // per-student, already loosely modelled as a string list
  studentId
  kind                          // "extended_time" | "separate_room" | "scribe" | "reader" | "rest_breaks"
  multiplier?                   // 1.5 = +50% time; default 1.5 for extended_time
  notes?
  effectiveFrom, effectiveUntil?
}
```

A `QuizAttempt` is the unit of CRUD for taking. The pair `(assignmentId, studentId)` can have up to `attemptsAllowed` attempts; only the highest-scoring submitted attempt is reported to the gradebook (configurable per quiz — see §1.1). Drafts never exist as separate records; the *in-progress* attempt is the draft and is committed every few seconds.

### 1.1 Attempt scoring policy (per assignment)

Three teacher-selectable behaviors when `attemptsAllowed > 1`:

- **Best** — highest score wins (default).
- **Latest** — most recent submitted attempt wins.
- **Average** — mean of submitted attempts.

The chosen policy is shown to the student on the pre-quiz screen so nobody is surprised.

---

## 2. The fork: assignment vs quiz (TEACHER, create)

The "New assignment" button in `TeacherAssignments.tsx` opens a Sheet. Today it goes straight into the assignment-task composer. In v1 we add a one-step *type chooser* before the composer body:

```
┌──── New assignment ───────────────────────────────────┐
│  What kind of thing are you setting?                   │
│                                                        │
│  [  Task  ]    [  Quiz (MCQ)  ]                       │
│   open-ended    auto-graded                            │
│   file/photo/   single or multi                        │
│   text/voice    correct answers                        │
│                                                        │
│  You can change this once before publishing.           │
└────────────────────────────────────────────────────────┘
```

Once chosen, the rest of the Sheet is the existing `AssignmentComposer` (task) **or** a new `QuizComposer` (quiz). Both share the top half — title, course, sections, due date, description — and diverge at the bottom.

### 2.1 Shared composer top (task & quiz)

Identical to today: title, course, multi-section checkboxes, due date, description, points (for task: the rubric total; for quiz: shown as auto-computed from question points), publish/draft toggle.

### 2.2 Task composer bottom (no change v1)

Submission type chips, attach rubric, allow late. Already shipped.

### 2.3 Quiz composer bottom (NEW)

```
─── Quiz settings ──────────────────────────────────────
Time limit       [ 20 ] min   ◯ untimed
Attempts         [ 1  ]       (1 = no retakes)
Score policy     ( best | latest | average )           ← only visible if attempts > 1
Shuffle          [✓] Questions    [✓] Choices
Show results     ( immediately | after everyone submits | when I release )
Late policy      [✓] Allow late until [ +24h ] with [15]% penalty
                 ◯ Hard cut at due time
Open browser     ( allow tab-switching | warn on tab-switch | record only )
                 v1 = "record only" by default; "warn" optional.
Accommodations   [ ✓ honor extended-time on roster ]   ← on by default
```

### 2.4 Quiz question authoring

Below the settings, a vertical list of question cards. Each card:

```
┌── Q1 ─────────────────────────────────────────────  [⋮]
│  Single-correct  ▾                              2 pts
│                                                       
│  Prompt   [ What is the slope of y = 3x + 4? ]       
│                                                       
│  Choices                                              
│   ●  -3        [del]                                  
│   ○  3         [del]  ← marked correct (radio)        
│   ○  4         [del]                                  
│   ○  ¾         [del]                                  
│   [+ Add choice]                                      
│                                                       
│  ⓘ Explanation (shown after release)                  
│  [ Coefficient of x is the slope. ]                   
└───────────────────────────────────────────────────────
```

Per question:
- **Kind selector** — `Single correct` (radio choices) or `Multiple correct` (checkbox choices). v1 hides `short` and `essay`.
- **Prompt** — markdown-light (bold/italic/code, no images v1; image upload is v2).
- **Choices** — minimum 2, maximum 8. Correct-answer marking uses radios for `single`, checkboxes for `multi`. At least one correct must be marked to validate. Duplicate-choice detection prevents copy-paste accidents.
- **Points** — defaults to 1; total updates the assignment points live.
- **Explanation** (optional) — only shown to the student *after* results are released. The pedagogical payoff for a non-trivial quiz.
- **Per-question actions** — duplicate, delete, move (drag handle, keyboard `Alt-↑/↓`).

Question-bank reuse is **out of scope v1** — see §13.

### 2.5 Validation before publish

- Title ≥ 3 chars (existing rule).
- ≥ 1 section selected (existing).
- Quiz: ≥ 1 question, every question has prompt + ≥ 2 choices + ≥ 1 marked correct.
- Multi-correct questions: scoring rule shown ("All-or-nothing: must select exactly the correct set"). v1 does *not* offer partial credit on multi-correct; that's v2.
- Time limit ≤ 180 minutes (warn at 90 because they probably mean something else).
- Due date must be ≥ scheduled date.

### 2.6 Publish vs draft vs scheduled

Three buttons in the footer:

- **Save as draft** — `publishState = "draft"`. Invisible to students. Editable freely.
- **Schedule** — pick a future ISO datetime; `publishState = "scheduled"`. Becomes `"open"` automatically at that moment. Editable until it opens; after it opens, edits are restricted (see §2.7).
- **Publish now** — `publishState = "open"` immediately. Students with the section see it in their Due list.

Scheduled quizzes show up in the teacher's `TeacherAssignments.tsx` list with a muted "scheduled · Mon 10:00" badge instead of "open."

### 2.7 Edit lock after open

Once a quiz is `"open"` and **any student has started an attempt**, the teacher can only edit:
- Title and description.
- Due date (extending it, never shrinking).
- Results release policy and `resultsReleasedAt`.
- Per-question `explanation` text.
- Mark a question **regrade** (see §6.4).

Everything else — questions, choices, correct answers, points, time limit, shuffle — locks. If no attempts have been started, the teacher gets a full edit affordance with a "you've already shared this with students; changes will be visible to them" warning.

---

## 3. TEACHER, read & manage

### 3.1 List view

`TeacherAssignments.tsx` already groups by status (open / submitted / graded). For quizzes:

- The row gets a small `MCQ` chip next to the section badge.
- The "Submissions" progress bar shows attempts-submitted / expected, not file uploads.
- The CTA button is `Open` (for `"open"` state with no submissions yet) or `Review` (when any attempts are in).

A future filter chip — `[ all | tasks | quizzes ]` — sits next to the existing `[ open | to grade | graded ]` tabs.

### 3.2 Quiz detail view

A new screen at `/teacher/assignments/:id` when `kind === "quiz"`. Re-uses the layout of `TeacherAssignmentDetail.tsx` but with three tabs instead of submissions/rubric/description:

- **Attempts** — table of students × highest-attempt-score. Click a row → attempt review (§3.3).
- **Question-level** — per-question accuracy ("Q4: 18 / 28 correct"), distractor analysis ("60% picked choice C — possible misconception or possible bad question"). This is where bad questions surface.
- **Settings & content** — the (now mostly-locked) composer view, plus the regrade & release controls.

The stat strip at top changes for quizzes:

```
Submitted          Avg score          Median time         Flagged
24 / 28            71%                14m / 20m            1 question
```

### 3.3 Reviewing a single student's attempt

Clicking a student in the Attempts tab opens a Sheet (same affordance as the grader for tasks). It shows:

- Each question with the student's selection vs. correct answer, marked right / wrong / auto-credited.
- Time per question (best-effort from `answers[].answeredAt` deltas).
- An **Override score** field with a required reason — the teacher can give partial credit, restore credit for a question they later marked regrade-everyone, etc.
- A **Void attempt** action (rare; integrity case) — soft-deletes the attempt; the student can be allowed an extra retake at teacher discretion.

### 3.4 Releasing results

The headline action on a quiz detail page (when `resultsReleasePolicy === "manual"` or `"after_all_submit"`):

```
   24 of 28 students have submitted.  4 are still in progress / not started.
   [ Release results now → 24 students ]   [ Wait for the rest ]
```

Release flips `resultsReleasedAt` and the per-attempt `state` to `"released"`. Until release:
- Student sees only "Submitted — awaiting results."
- Parent sees the same.
- Gradebook does *not* count the score yet (so a parent peeking at the gradebook can't infer).

For `"immediate"` policy, this whole section is bypassed; results unlock per attempt on submit.

### 3.5 Bulk actions

- **Nudge non-starters** — push + parent comms to anyone who hasn't opened the quiz after the open time + 25% of the available window.
- **Extend time** — pushes a new `dueAt` to the whole section, OR per-student (treated as an ad-hoc accommodation).
- **Allow retake** — adds one to `attemptsAllowed` for a single student (used after the "my dog ate the wifi" call).

---

## 4. STUDENT — taking an MCQ quiz

### 4.1 Where it surfaces

In `StudentDue.tsx` (Today / This week / Later), a quiz looks like a regular assignment card but with:
- A `quiz` chip and the time limit ("20 min, 1 attempt").
- The action button is **Start** (not Submit), which routes to the pre-quiz screen.

If the student has used an attempt, the card surfaces it: "Attempt 1 of 2 submitted — best so far 8/10."

### 4.2 Pre-quiz screen

A full-page route, NOT a modal — quizzes deserve their own page. Layout:

```
                          ─── MATH · 9-B ───
                       Linear equations check
                       
       10 questions · 20 minutes · 1 attempt allowed
       Best score will go to your gradebook.
       Auto-graded — you'll see your score immediately.
       
       Accommodations applied:  +10 min (extended time)
       
       What's allowed:
        ✓  Closed-book unless your teacher said otherwise
        ✓  You can move forward and back between questions
        ✓  Calculator on your phone is OK; just no chat
        
        ⓘ  Once you start, the 30-minute clock begins.
        ⓘ  If you close the tab, you can come back — your
           answers are saved as you go.
        
       ┌────────────────────────────────────────┐
       │  ✓  I understand and will do my own work. │
       └────────────────────────────────────────┘
                  [    Start quiz  →    ]
```

Notes:
- The honor pledge is a checkbox the student must tick before Start is enabled. It's *one* sentence, school-customizable, never a wall of text.
- "Accommodations applied" line is conditional — present only for students with an active accommodation, never volunteered to anyone else.
- If `attemptsAllowed > 1` and they've already used some: "Attempt 2 of 3. Your best so far is 7/10."
- If `publishState === "scheduled"`: the same screen but the Start button is disabled and shows "Opens Mon at 10:00."

### 4.3 Quiz-taking screen — one question per page

**Decision: one question per page, with a navigation panel.** Rationale:

- Mobile is the modal device. A 10-question single-scroll page is genuinely usable on a laptop but punishing on a 6-inch screen — a student loses their place every time the keyboard opens. One-question-per-page makes the right-sized target on a phone the *only* target.
- Auto-save semantics are crisper: each `next` is also a *save*, with a clear "saved" confirmation.
- A navigation panel ("you've answered 6 of 10") gives the same overview a single-scroll page would, without the layout pain.
- The two real downsides — students can't quickly skim, and "review at the end" is one extra step — are addressed by the navigation panel and a dedicated review-before-submit page (§4.4).

Layout (mobile, default):

```
┌─────────────────────────────────────────┐
│  Question 4 of 10           14:23 left  │  ← clock pinned, dimmed when > 5 min
│  ─────────────────────────────────────  │
│                                         │
│  What is the slope of y = 3x + 4?       │
│                                         │
│   ○  -3                                 │
│   ●  3                                  │
│   ○  4                                  │
│   ○  ¾                                  │
│                                         │
│   Skip for now ⓘ                        │  ← only if they want to come back
│                                         │
├─────────────────────────────────────────┤
│  ← Previous           Saved · Next →    │
└─────────────────────────────────────────┘

  ●●●○●  ⚪  ○ ○ ○ ○         ← jump bar
  1 2 3 4  5  6 7 8 9 10
  answered  here    not yet
```

Layout (laptop / wider): the jump bar moves to a sticky left rail; the question panel stays centered. Clock is bottom-right.

Behavior:
- **One choice for single, multiple for multi.** UI matches: radio buttons collapse on re-tap (you can change your mind); checkboxes accumulate.
- **Auto-save on every change**, with the latency tolerance of "feels instant" — local first, network in the background. The "Saved" label flips to a small spinner during in-flight saves; never blocks the student.
- **Next** moves forward; **Previous** moves back; the **jump bar** lets them go anywhere. Skipping is allowed.
- **Time** ticks visibly. At 5 minutes left the clock changes from muted to slightly emphasized (not red — calm-mode). At 1 minute, gentle pulse. At 0, the quiz auto-submits with whatever's there.
- **Submit button** appears in the action area on the last question and also persistently in a "Review & submit" button that takes them to §4.4.

### 4.4 Review-before-submit page

Before final submit, a single-scroll list of every question with the student's current answer and an "Unanswered: 2" warning at top. They can tap any unanswered (or any answered) to jump back. Then a hard `Submit` confirmation:

```
You have 2 unanswered questions.  You can leave them blank
and submit, or go back and answer them.

           [ Back to questions ]    [ Submit anyway ]
```

If 0 unanswered: a simpler "Submit your quiz?" confirmation.

### 4.5 Auto-save semantics & resume

A `QuizAttempt` is committed to local state on every answer change and to server every 5 seconds or on Next, whichever comes first. If the student:

- **Closes the tab / phone dies / wifi drops:** when they come back, they see the same pre-quiz card but the action button now reads **Resume** instead of Start, with a "13:42 left" timer. Reopening drops them at the question they left, with all prior answers intact. `resumedFromCount` increments by 1.
- **Misses the deadline mid-attempt:** the clock hits zero and the in-progress attempt is auto-submitted with whatever's currently filled. The student sees the same post-submit screen as everyone else.
- **Loses connection mid-quiz:** the UI shows a muted "Working offline — answers saved on this device" pill. On reconnect, queued saves flush. If `expiresAt` passes while offline, the next reconnect auto-submits.

### 4.6 Lockdown stance

**v1 = "record only."** The student can switch tabs, look at their phone, talk to themselves, do anything. The platform does not prevent navigation; it does:

- Log every `visibilitychange` event (tab hidden / shown) into `navAwayCount`.
- Log every `blur` of the quiz tab.
- Surface a per-attempt "Looked away 3 times" indicator in the teacher's review screen — *informational, not actionable* without context.

Two opt-up modes, configurable per quiz at compose time:

- **Warn on tab-switch.** A modal returns the student: "Your teacher will see you left the quiz tab. Please come back." Still no prevention.
- **Allow tab-switching.** No logging, for open-book quizzes where the teacher explicitly wants research allowed.

What v1 **explicitly does not do**:
- No webcam, no screen recording, no eye-tracking, no AI proctoring.
- No fullscreen-lock that breaks accessibility tools.
- No keystroke logging.
- No "look at me" toast every 30 seconds.

This is a deliberate position. Surveillance is the lazy answer; we'd rather build the calm screen and lean on the teacher's classroom relationship. See `docs/personas/student.md` on the "panopticon" pain point.

### 4.7 Honor pledge

One sentence, school-customizable, default:

> *I will do my own work and will not share answers with classmates while the quiz is open.*

Tickbox on the pre-quiz screen. Never resurfaced mid-quiz. The submit confirmation reminds them ("By submitting you confirm the work is your own").

### 4.8 Post-submit screen — auto-graded MCQ

For `"immediate"` release policy: as soon as Submit returns, the student sees:

```
        Submitted at 10:34
        Score: 7 / 10  ·  70%
        
        ┌─────────────────────────┐
        │  You did well on:       │
        │   ✓ Q1, Q2, Q3, Q5,     │
        │     Q6, Q7, Q9          │
        │                         │
        │  Worth another look:    │
        │   ✗ Q4, Q8, Q10         │
        └─────────────────────────┘
        
        [ Review answers ]   [ Back to Due ]
```

For `"after_all_submit"` or `"manual"`:

```
        Submitted at 10:34
        Your teacher will release results after everyone's done.
        We'll let you know.
        
        [ Back to Due ]
```

### 4.9 Reviewing past attempts (after release)

A read-only version of the quiz-taking screen. Each question shows:

- The student's selected choice(s).
- The correct choice(s).
- A right / wrong marker.
- The teacher's per-question explanation if one was authored.
- Points earned vs available.

If multiple attempts: a tab strip lets the student switch between Attempt 1, Attempt 2, etc. The gradebook attempt (best / latest / average per §1.1) is marked.

### 4.10 Calm-mode quiz screen

The quiz-taking route invokes the existing student "calm" theme by default:

- App chrome (sidebar, top nav) hides; only the quiz canvas + a back-confirm dot remain.
- Push notifications muted (we ask the OS); in-app toasts suppressed.
- The "next class" reminder, the "fee due" badge, the announcement bell — all paused until submit.
- Reduced-motion respected; no animated progress bars.
- Color palette stays warm (paper / ink / a single accent) — no red countdown, no panic-red errors.
- Soft `unbeforeunload` prompt if they try to close the tab: "Your quiz is in progress. Answers are saved, but the clock keeps running. Leave anyway?"

### 4.11 Mobile — taking an MCQ on a phone

Mobile is not a degraded experience; it's the *modal* experience. Specific accommodations:

- **One question per page** (above) means the question + 4 choices + nav always fit on a 5.5" screen without scroll.
- **Tap targets ≥ 48dp**, choice rows are full-width tappable (not just the radio).
- **Choice labels can wrap to 3 lines** without overflowing the card.
- **Time pill is sticky-top, half-transparent** — readable but not panic-inducing. Hiding it would be more honest about anxiety but teachers want students to manage time, so it stays.
- **iOS keyboard avoidance** — text choices are display-only; no keyboard is required for MCQ taking. (v2 short-answer will need it.)
- **Single-handed reach**: Next / Previous buttons sit in the bottom action bar, thumb-reachable on a 6.7" phone.
- **Background app** behavior (iOS Safari especially) — the answer-save queue persists through a backgrounded tab; on resume the timer reconciles against `expiresAt` from the server, not local.

### 4.12 Accessibility

This screen has to work for the student who needs it most. Concretely:

- **Keyboard navigation.** `Tab` cycles through choices, `Space` selects, `Enter` or `→` moves Next, `←` moves Previous, `1`-`8` jump to choice 1-8. The jump bar is keyboard-reachable with `g` then a digit. No mouse required at any point.
- **Screen reader announcements.** Each question screen announces "Question 4 of 10. 2 points. Single correct. [prompt text]. 4 choices below." Each choice has its own `aria-checked` state. The "Saved" indicator announces politely on save (`aria-live="polite"`). The timer announces only at 5-min, 1-min, and 0 marks (`aria-live="polite"`); it does not chatter every second.
- **High-contrast** mode respected; choice borders darken; the radio/checkbox marker is shape *and* color (filled dot vs filled square), not color alone.
- **Reduced-motion**: no slide transitions between questions; instant content replacement.
- **Text scaling**: respects OS text-size up to 200% without breaking layout (single-column on phone, jump bar moves below content).
- **Extended-time accommodation** (see §7) honored automatically — no student has to ask, no teacher has to remember.
- **Screen-reader mode** can optionally suppress the jump-bar progress indicator (which is noisy when read) in favor of an end-of-question "6 answered, 4 remaining" announcement.

---

## 5. Auto-grading workflow

### 5.1 When MCQ is auto-scored

On submit (or auto-submit on expiry), the server runs `gradeAttempt`:

```
for each question in quiz:
   answer = attempt.answers[question.id]
   if question.kind === "single":
      points = (answer.selectedChoiceIds[0] === question.correctAnswerIds[0])
               ? question.points : 0
   if question.kind === "multi":
      // v1: all-or-nothing
      points = (sortedEq(answer.selectedChoiceIds, question.correctAnswerIds))
               ? question.points : 0
   if no answer:
      points = 0
attempt.autoScorePoints = sum(points)
attempt.maxPoints = sum(question.points for question in quiz)
```

The teacher never types a number for an MCQ unless they're overriding. The gradebook entry uses `overrideScorePoints ?? autoScorePoints`.

### 5.2 When the teacher reviews / overrides

Three legitimate reasons:

1. **A bad question.** Q7's "correct" answer was actually ambiguous. The teacher uses **regrade** (§6.4) to credit all students.
2. **Partial-credit appeal on multi-correct.** A student got 3 of 4 boxes right. The teacher can override that student's score on that attempt, with a required `overrideReason`.
3. **Integrity adjustment.** Voided attempt, or zero-out a question because the student was caught with notes. Again, `overrideReason` is required and lands in the audit log.

A teacher cannot override into a *higher* total than `maxPoints + 0` (no extra credit on MCQ in v1).

### 5.3 What this *isn't*

The teacher is not expected to review every attempt. The default workflow is: "tab opens, see distribution, click into outliers, release." A 28-student MCQ should take a teacher under 5 minutes to feel done with.

---

## 6. Results release policy

Three choices at compose time, surfaced to the student on the pre-quiz screen so expectations are set.

### 6.1 Immediate

Each attempt's results unlock the moment that student submits. Score and per-question right/wrong show immediately.

- **Use case:** low-stakes formative quizzes, practice, "did you watch the video" checks.
- **Trade-off:** earlier finishers can text answers to later takers. We tolerate this for low-stakes; for higher stakes the teacher picks one of the next two.

### 6.2 After everyone submits

Results auto-unlock when the last expected student submits, OR when the due date passes (whichever first).

- **Use case:** standard in-class quiz where students may finish at different times but won't leave the room.
- **Failure mode:** one student who never starts the quiz blocks results for everyone forever. Mitigation: the due-date passing is the backstop. The teacher can also manually release before that.

### 6.3 Teacher-released (manual)

Results are dark until the teacher hits **Release results** on the detail view.

- **Use case:** higher-stakes summative quizzes, especially when the teacher wants to review distractor patterns before students see anything; or when the teacher needs to regrade a bad question first.
- **Default for MCQ quizzes worth ≥ 10% of term grade** (configurable per school).

### 6.4 Regrade a question

On the detail view, in the Question-level tab, every question has a `[ Regrade ]` action:

```
   Q7 — only 32% got this right. Distractor C took 51%.
   [ Make this correct too ]    [ Throw out this question ]    [ Leave as is ]
```

- **Make this correct too** — adds a choice to `correctAnswerIds`. Re-runs `gradeAttempt` for every attempt; affected students see their score change with a small toast ("Question 7 was regraded; your score is now 8/10").
- **Throw out** — sets the question's `points` contribution to 0 for the whole quiz; max points drops; scaled percentages adjust. Audit log entry.
- **Both actions require a one-line reason** for the teacher's own record and the admin audit log.

---

## 7. Time limits & extended-time accommodations

### 7.1 The base timer

`timeLimitMinutes` × 60 seconds, counting from `startedAt`. Stored on the attempt as `expiresAt = startedAt + timeLimit`. The client trusts the server's `expiresAt`, never the local clock — defends against time-zone shenanigans and (mild) cheating.

### 7.2 Extended-time accommodation

Roster-level. If `student.accommodations` includes `extended_time` (existing field), the per-student `expiresAt` is computed as `startedAt + timeLimit × accommodation.multiplier` (default 1.5).

- The student does **not** see "you have extra time" in a way that marks them as different. The clock simply shows their own time; the pre-quiz screen mentions accommodations in a single line ("Accommodations applied: +10 min") that only they see.
- No banner, no alert to other students, no badge on the gradebook entry.
- Configurable per-school: multiplier (1.25, 1.5, 2.0, or custom minutes).

### 7.3 Per-quiz extension

The teacher can add minutes to a single student's attempt (already-in-progress or not yet started) without changing the roster-level accommodation. Used for "your wifi died, here's 5 more minutes."

### 7.4 Bulk extension

The teacher can extend the due date for a whole section in one tap. The clock per-attempt is unaffected (still N minutes from start); the *window in which they can start* extends.

### 7.5 Untimed

`timeLimitMinutes = null`. No clock shown. The due date is still the hard cut (or soft cut if late-allowed). Used for practice quizzes.

### 7.6 Pause & resume — explicit non-feature in v1

A student who closes the tab does NOT pause the clock. `expiresAt` is anchored to `startedAt`. This is the simple, defensible behavior. v2 may add a teacher-toggleable "pause on visibility-change" for younger grades and for documented accommodations. Out of scope v1.

---

## 8. Late submissions for quizzes

Mirrors the existing assignment late-policy but with sharper edges because a quiz has a clock:

- **Hard cut at due time** — `expiresAt` is the earlier of (startedAt + timeLimit, dueAt). If a student starts 3 minutes before due, they get 3 minutes. Pre-quiz screen warns them.
- **Allow late until +N hours** — late attempts get `latePenaltyPct` deducted from their final score (default 15%). Marked `late` in the gradebook with a tooltip explaining the penalty.
- **Late starters and the timer:** a late starter still gets the full `timeLimitMinutes` from when they actually start, unless that would push them past the `allowLateUntil` cutoff, in which case the window is whatever's left.

The student always sees the rule on the pre-quiz screen. Surprise late penalties are an antipattern.

---

## 9. PARENT — read-only, dignity-first

The parent's surface for quizzes is conservative. Three explicit rules:

1. **No answer-level reveal, ever.** The parent never sees the student's choices, the correct answers, or per-question right/wrong. This is non-negotiable. The student's relationship to learning is theirs; the parent gets the outcome, not the workings.
2. **No real-time score push.** Quiz scores appear in the parent app on the Friday calm-digest (per `docs/personas/parent.md`'s "calm weekly digest"), not as a notification the moment the student submits. The student sees their score first.
3. **Scheduled / opens-on dates are visible.** The parent has legitimate need to know "there's a Math quiz Wednesday morning" — this becomes a calendar item and a digest mention.

### 9.1 What the parent sees in `ParentAssignments.tsx`

Today the file shows `open / submitted / graded` tabs. For quizzes specifically:

- **Open quiz card:**
  ```
  Math · Linear equations check
  Quiz · Wed Oct 4, 10:00 · 20 min
  Attempts: 0 of 1 used
  ```
- **In-progress / submitted card (results not released):**
  ```
  Math · Linear equations check
  Submitted Wed at 10:34
  Awaiting results
  ```
- **Graded card (results released):**
  ```
  Math · Linear equations check
  7 / 10 · 70%      ← only this; no per-question detail
  Class average 71%  ← shown only after results released for everyone
  Submitted Wed at 10:34
  ```

If the student has used attempt 1 of 3 with 6/10: "Attempt 1 of 3 used · best so far 6/10." Always the *score*, never the *answers*.

### 9.2 What the parent cannot do

- Cannot retake a quiz on the child's behalf (no proxy submission).
- Cannot extend time, grant accommodations, or override grades. Accommodation requests go through admin/counselor flow (out of scope for this spec; see `docs/features/accommodations-plan.md`).
- Cannot see the question prompts. The teacher *can* choose to share a printable PDF after release if the school wants a "review at home" loop — opt-in per-quiz, not default.

### 9.3 Calm weekly digest mentions

Friday 5pm digest, per child:
> *Math quiz on Wednesday — Aarav scored 7/10 (class median 7/10). One quiz coming up next week.*

Never:
> *Aarav got Q4 and Q7 wrong.*

---

## 10. ADMIN — oversight & integrity

Admins don't grade quizzes. They watch for two things:

1. **Quality** — is this quiz functioning as an instrument? Are questions discriminating between students who get it and students who don't?
2. **Integrity** — is something off? Suspicious answer patterns, anomalous score distributions, post-quiz appeals piling up.

### 10.1 Quiz-level stats (school-wide view)

A new admin view (`AdminQuizzes` — not yet built; this spec is the brief) listing every recently-closed quiz, with columns:

- Subject · Section · Title
- Attempts submitted / expected
- Average score, median, std dev
- Distribution sparkline (mini histogram of scores)
- Time-to-submit median
- Flag chips:
  - **High average** — avg > 95% (possible answer leak, possible too-easy quiz)
  - **Bimodal** — distribution has two peaks (possible cheating clusters)
  - **Low discrimination** — top-10% of students did no better than bottom-10% on this quiz
  - **Many overrides** — teacher overrode >15% of attempts (possible bad question or unclear rubric)

Click into a quiz → the teacher's detail page, but in read-only mode for admin.

### 10.2 Anomaly flagging (heuristics, not accusations)

The admin view shows flags, never names "cheaters." Heuristics:

- **Identical wrong answers** — students A and B got the same 3 distractors on the same 3 questions, both far below class average. Flag for review.
- **Speed outliers** — a student finished in 30s on a 20-min quiz, scored 10/10. Flag.
- **Nav-away clusters** — a cluster of attempts with `navAwayCount > 10`. Flag.
- **Score-distribution shift** — section 9-B's average is 25 percentage points above section 9-A's on the same quiz. Flag.

The admin's job is to *look*, not to auto-punish. Every flagged item links to context.

### 10.3 Bulk regrade

If a question is bad and the teacher hasn't regraded it themselves, the admin can:

- Open the question on the admin view.
- Choose **Bulk regrade** with the same actions as §6.4 (add correct answer / throw out).
- Required reason; action is logged with admin's identity, time, the affected attempts, and the score deltas.

This is intentionally heavy. Admins don't grade routinely; this is for "the science HOD looked at the Q&A and the answer key was wrong."

### 10.4 Audit log

Every override, regrade, voided attempt, and result-release lands in the existing sensitive-actions audit log (`docs/features/sensitive-actions-audit-log.md`). Including:

- Who did it (teacher / admin).
- What changed (before → after).
- Affected students.
- Reason text.
- Timestamp.

---

## 11. Core flows (happy paths)

### 11.1 Teacher publishes a quiz

1. `TeacherAssignments` → New assignment → choose **Quiz (MCQ)**.
2. Title, course, sections, due Wed 10:00. Time limit 20 min. Attempts 1. Shuffle questions on. Results "after everyone submits."
3. Add 10 questions (8 single, 2 multi). Each with 4 choices, mark correct, optional explanation.
4. Click **Publish** (or **Schedule** for Wed 10:00 sharp).
5. The quiz lands in every selected section's `StudentDue` Today list (or shows as scheduled).

### 11.2 Student takes a quiz

1. Student opens `StudentDue`, taps the Math quiz card → pre-quiz screen.
2. Reads "10 q, 20 min, 1 attempt, results after everyone." Ticks the honor pledge. Starts.
3. Answers 9 questions, skips Q6, hits Review → jumps to Q6 → answers it.
4. Submits. Sees "Submitted at 10:34. Your teacher will release results."
5. Friday afternoon: a calm push lands. Score 7/10. Reviews each question with the teacher's explanations.

### 11.3 Teacher reviews & releases

1. After last student submits (or after due time), opens quiz detail.
2. Question-level tab: Q7 has 32% accuracy. Teacher sees that distractor C was actually defensible. Chooses **Make this correct too**, types reason "answer key oversight."
3. Distribution updates. Avg jumps from 65% to 71%.
4. Clicks **Release results**. 28 students get the calm "results ready" surfacing.

### 11.4 Parent's view across the week

1. Mon morning: digest mentions "Math quiz Wed."
2. Wed evening: dashboard shows "Math quiz submitted, awaiting results."
3. Fri 5pm digest: "Math quiz — Aarav 7/10 (median 7/10)."
4. At no point does the parent see Aarav's answers or the questions.

### 11.5 Admin spots a problem

1. Tuesday morning admin opens AdminQuizzes view, sorts by recently closed.
2. The science quiz from yesterday flags "high average" — section 9-A avg 98%, section 9-B avg 67%.
3. Opens it; sees that 9-A took it after lunch, 9-B before. Suspects an answer leak in the lunch break.
4. Doesn't punish anyone. Pings the teacher with the data; the teacher decides what to do (recast as practice, set a make-up).

---

## 12. Edge cases & failure modes

- **Student starts the quiz, immediately closes the tab, never comes back.** The clock keeps running. At `expiresAt`, the attempt auto-submits with whatever they answered (probably nothing). Score 0. Teacher can grant a retake.
- **Wifi dies mid-quiz.** Local answer cache continues to accept input. On reconnect, queued saves flush. If `expiresAt` passed offline, the next reconnect triggers auto-submit.
- **Two parents share a phone, one signs in as their kid by mistake to "help."** This is a school policy issue; the platform's defense is the honor pledge text and an account audit log. Not a technical guard in v1.
- **Teacher publishes a quiz with a wrong answer key.** They notice in real time once attempts come in (question-level accuracy is 5%). Use **Make this correct too** or **Throw out**. Audit log records.
- **Time-zone drift.** All times are stored as ISO UTC; the client renders in the school's configured zone. Never trust the device clock for `expiresAt` comparisons.
- **Two simultaneous attempts (multiple tabs).** Only one in-progress attempt per `(quizId, studentId)` is allowed. Opening a second tab shows "This quiz is open in another tab. Continue here?" Choosing here invalidates the other tab.
- **Student with screen reader takes the quiz.** No timer chatter; clear announcements; jump-bar is reachable; quiz works.
- **Question shuffle + multi-correct gotcha.** Shuffling choices must also shuffle the indices used for correct-answer comparison — i.e., correctness is computed by *choice ID*, not by position. (The data model already uses choice IDs; we just need to be careful in the UI.)
- **Mid-quiz, teacher tries to edit a question.** Blocked by the edit-lock rule (§2.7). The teacher can only fix-via-regrade after release.
- **Student finishes with 8 minutes to spare, wants to change an answer.** Free to navigate back; Submit doesn't lock until they confirm.
- **Submitted attempt, then teacher extends time / adds attempts.** New attempts are allowed; the prior submitted attempt stays in the record. Score policy (best / latest / average) decides what counts.
- **Voided attempt** (integrity). Attempt is soft-deleted (`state = "voided"`), excluded from gradebook, visible in audit. Teacher can grant a clean retake.

---

## 13. Out of scope (v1)

- **Short-answer, essay, numeric, matching, hot-spot, drag-and-drop, file-upload-in-quiz.** All deferred; MCQ-only.
- **Partial credit on multi-correct.** v1 is all-or-nothing. v2: configurable per-question (1 pt per correct, -0.5 per wrong, floor 0).
- **Question bank / library / reuse across quizzes.** Big v2 surface. v1 lets you duplicate a whole quiz; that's it.
- **Adaptive / branching quizzes.** No.
- **Question images.** No image upload in question prompts or choices. v2.
- **LaTeX / math rendering.** Markdown-light only. v2.
- **Proctoring** — webcam, screen lock, ID verification. Deliberately never v1; possibly never.
- **Lockdown browser** integration. No.
- **Group quizzes** (multi-student single submission). No.
- **Quiz comments / discussion** post-release. v2.
- **Exporting a quiz as printable PDF for paper-mode.** v2 (Indian schools will want this).
- **Importing from CSV / Google Forms / Quizizz.** v2.
- **AI question generation** ("turn this lesson into 10 MCQs"). v2.
- **Per-attempt feedback comments from the teacher** beyond the override reason. v2.
- **Practice mode** (untracked, just for studying) that uses the same question pool — covered by `src/features/student/StudentPractice.tsx` today; not part of this spec.
- **Mobile push to start a quiz at the open time.** v2 — for now the student sees it in their Due list.
- **Co-author / co-edit** of a quiz by two teachers. v2.
- **Question difficulty calibration** (IRT-style stats). Far-future.
- **Open-response grading rubrics** — N/A for MCQ.
- **Per-section question variants** ("section 9-A gets a different choice C"). No.

---

## 14. Acceptance criteria (build checklist)

### Composer (teacher)
- [ ] New assignment Sheet starts with a `Task` vs `Quiz (MCQ)` type chooser.
- [ ] Quiz composer supports `single` and `multi` only; `short` and `essay` hidden behind the same type but unselectable.
- [ ] Quiz composer adds question / removes question / reorders question (drag + keyboard `Alt-↑/↓`).
- [ ] Per-question: prompt, 2–8 choices, mark correct (radio for single, checkbox for multi), points, optional explanation.
- [ ] Quiz settings: time limit, attempts, score policy (only if attempts > 1), shuffle questions, shuffle choices, results release policy, late policy, lockdown stance.
- [ ] Validation prevents publish if any question lacks ≥ 1 correct answer or ≥ 2 choices.
- [ ] Save as draft, Schedule, Publish now all functional; scheduled quizzes auto-open at their time.
- [ ] After first attempt, structural edits to questions/choices/correct/points/time/shuffle lock; soft fields (title, description, explanation, due-date-extension, regrade) remain editable.

### Detail (teacher)
- [ ] Quiz detail view replaces the assignment detail's submissions / rubric / description tabs with attempts / question-level / settings.
- [ ] Stat strip shows submitted/expected, avg score, median time, flagged-question count.
- [ ] Per-attempt review Sheet shows right/wrong, time-per-question, override field with required reason.
- [ ] Per-question regrade with **Make correct too** / **Throw out** / **Leave as is**; rescoring runs across all attempts.
- [ ] Release-results button visible when policy is manual or "after everyone submits"; releases flip `resultsReleasedAt`.
- [ ] Nudge non-starters action sends a parent + student comm.

### Student
- [ ] Quiz card in `StudentDue` shows `quiz` chip, time limit, attempts used/allowed.
- [ ] Pre-quiz route renders instructions, accommodations (if any), honor pledge tickbox, Start button.
- [ ] Quiz-taking route: one question per page, jump bar, persistent timer, auto-save per change and per Next.
- [ ] Review-before-submit page lists every question + unanswered warning + hard Submit.
- [ ] Resume works after tab close / network drop, with `expiresAt` from server, not client.
- [ ] Auto-submit fires at `expiresAt`.
- [ ] Post-submit shows immediate score for `immediate` policy; "awaiting results" for the other two.
- [ ] Past-attempt review (after release) shows student answer, correct answer, per-question explanation.
- [ ] Calm-mode strips chrome, mutes notifications, suppresses toasts.
- [ ] Mobile layout passes manual test on a 5.5" device.
- [ ] Keyboard-only completion possible (`Tab`, `Space`, `←`, `→`, `1–8`).
- [ ] Screen reader announces question number, prompt, choices, and save events appropriately.
- [ ] Extended-time accommodation applies automatically per roster.
- [ ] Tab-switch and blur events logged into `navAwayCount`; no visible UI in default mode.
- [ ] Honor pledge gates Start.

### Parent
- [ ] `ParentAssignments` shows quiz cards with score only (when released), never per-question detail.
- [ ] Pre-release: card shows "Awaiting results" — no score.
- [ ] Friday calm digest includes quiz scores from the week, with class median for context.
- [ ] No parent action can affect the attempt (no proxy submit, no extend, no regrade).

### Admin
- [ ] Admin quiz oversight view lists recently-closed quizzes with stats + flags.
- [ ] Flags: high-average, bimodal, low discrimination, many overrides; clickable to context.
- [ ] Anomaly flags: identical wrong answers, speed outliers, nav-away clusters, section-distribution shift.
- [ ] Bulk regrade from admin view, with required reason, logged to audit.
- [ ] Every override, regrade, void, release lands in the sensitive-actions audit log.

### Auto-grading & scoring
- [ ] On submit (or auto-submit), `autoScorePoints` is computed and saved.
- [ ] Override score uses `overrideScorePoints` if present; otherwise auto.
- [ ] Multi-correct is all-or-nothing in v1.
- [ ] Regrade re-runs scoring across all attempts.
- [ ] Score policy (best / latest / average) determines gradebook entry when attempts > 1.

### Time & accommodations
- [ ] `expiresAt` computed server-side at startedAt; client trusts server.
- [ ] Extended-time accommodation multiplies `timeLimitMinutes` for that student only.
- [ ] Per-student manual extension supported (teacher action).
- [ ] Bulk due-date extension supported (teacher action).
- [ ] Untimed quizzes have no clock; due date still applies.

### Integrity (record-only by default)
- [ ] No webcam, no screen recording, no fullscreen lock.
- [ ] `navAwayCount` and `resumedFromCount` logged per attempt.
- [ ] Two opt-up modes ("warn on tab-switch", "allow tab-switching") configurable per quiz.

---

## 15. Open questions

- **Score policy default when attempts > 1**: best is the obvious default for learning-orientation, but some teachers will want "latest" to discourage gaming. Confirm with a teacher pilot.
- **Practice mode shared question pool?** Should authored quiz questions auto-populate `StudentPractice` as practice content? Pedagogically appealing, but raises "is this on the test" anxiety. Defer the cross-link to v2.
- **Late penalty scope for quizzes** — is the 15% deducted from the total, or per-question late-answer? Spec says total; confirm with realistic-school reviewer.
- **Multi-correct partial credit** — strong demand expected from secondary teachers. Hold the v1 line, but plan v2 carefully (1 pt per correct, -0.5 per wrong, floor 0 is the common shape).
- **Pause-on-visibility for younger grades** (Grade ≤ 5) — should it be on by default? Defer; needs UX research.
- **"Releasing results" UX** when 27/28 submitted and one is on family leave — auto-release at due-date is the rule, but should the teacher get a one-tap "release without waiting for Aarav, who's excused"? Probably yes.
- **Cross-section quiz** — currently each section gets its own assignment row (matches the task model). Should question-level stats roll up across sections of the same teacher? Worth a UX test.
- **Accommodation visibility to substitute teachers** — sub teachers proctoring a quiz still need to know about extended time without seeing diagnostic details. Solve through the existing accommodations spec, not here.
- **Honor pledge text customization** — per-school or per-quiz? Suggest per-school default with per-quiz override.

---

## 16. Notes for design

- **Density:** the quiz-taking screen is the most-spacious screen in the product. Generous line-height, generous touch targets, one focus at a time. Everything else (composer, detail, parent, admin) follows the editorial density of the rest of Scholastic.
- **Hierarchy on the pre-quiz screen:** title → constraints (q count, time, attempts) → expectations (release policy, late policy) → accommodations (if any) → honor pledge → Start. Reading it top-to-bottom should remove every surprise.
- **Urgency cues:** the timer changes weight, not color, as it counts down. Reserve red for actually-failed submit retries, never for time pressure.
- **Accessibility-critical interactions:** all four — keyboard-only completion, screen reader, extended-time accommodation, calm-mode chrome suppression. None can be flagged "polish" — all are MVP.
- **Empty states:** "No quizzes yet" in the teacher list should not show a stock illustration; show the type-chooser inline as a small invitation.
- **Calm-mode transition:** entering the quiz screen should feel like a doorway closing softly, not a security gate slamming. Single fade, half a second, no slide.
- **Don't decorate the score.** No confetti, no "Great job!" banner, no star animations. The score is the score; pedagogy is in the per-question explanations, not the celebration.
- **Parent's quiz row in `ParentAssignments` should feel like a calendar entry first, a grade entry second.** Lean into "Wed Oct 4, 10:00" as the primary anchor; the score is a secondary chip once released.
- **Admin's flagged-quiz row** should feel like a desk note, not a security alarm. Even bimodal-distribution should be presented as "worth a look," not "intervention required."

---

Next: ux-designer to wireframe the pre-quiz, quiz-taking, and review-before-submit screens; tech-lead to confirm the additive data-model fields against the existing `Assignment` / `Quiz` / `QuizQuestion` shape; qa-engineer to sketch the auto-submit / resume / time-zone-drift test plan.
