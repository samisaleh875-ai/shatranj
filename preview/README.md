# Shatranj — isolated preview workspace

## Preview identity
- Stable preview ID: `SHAT-PRV-001`
- Display name: `النسخة المرجعية المتكاملة — مركز القيادة والبحث الموحد`
- Recovery checkpoint: `67348f5657bff07a567282294d3f2fe9fd42e5ea` (2026-12-30 03:50 UTC)
- Working branch: `preview/encyclopedia-complete`
- This ID names the isolated preview only; it is not a release or publication approval.

## Baseline
- Source repository: `samisaleh875-ai/shatranj`
- Baseline branch: `main`
- Preview branch: `preview/encyclopedia-complete`
- Baseline commit: `87530b358ce53bd73881274a84a7e92a0aa323ac`
- This branch began from the full publishing tree. The live `main` branch is not modified by preview work.

## Non-negotiable scope
1. Preserve the existing visual identity and interaction language. Do not redesign the shell, typography, color system, navigation, cards, or responsive layout without an explicit reason and a recorded comparison.
2. Improve educational material, Arabic editorial quality, chess-data accuracy, technical reliability, accessibility, and source/license traceability.
3. Keep all changes on this preview branch. Do not merge, publish, change GitHub Pages settings, DNS, or deployment workflows without the owner's explicit approval.
4. Treat every chess position and move sequence as unverified until checked with a rules-aware chess library or trusted chess source.
5. Treat third-party books, images, videos, PGNs, and datasets as restricted until their license or permission is recorded.

## Workstreams
- Inventory: page map, data map, dependencies, localization coverage.
- Editorial: Modern Standard Arabic, terminology consistency, spelling, grammar, clarity.
- Chess correctness: FEN syntax and legality, PGN parsing, SAN legality, puzzle solution verification, opening line integrity.
- Technical QA: internal references, duplicate IDs, missing metadata, JavaScript errors, responsive behavior, accessibility.
- Rights: per-asset source, license, attribution, and permitted-use register.
- Release readiness: reproducible checks and a review report before any merge proposal.

## Automated preflight
Run from repository root:
```bash
python .github/scripts/preview_audit.py
```
The script writes `preview/audit-report.json`. It scans local HTML references and duplicate IDs, then parses the six core learning datasets and checks required metadata, duplicate keys, material bodies, question-to-lesson references, task-to-course references, and answer-index bounds. Findings are diagnostic and must be reviewed; this does not prove chess legality, answer correctness, copyright clearance, or browser compatibility.

## Learning ecosystem integration gate

Run the dedicated Node.js integration test from the repository root:

```bash
node scripts/test-preview-ecosystem.mjs
```

The gate checks uniqueness of the main dataset identifiers, required lesson/material fields, question-to-lesson links, task-to-course links, answer-index bounds, knowledge-graph edge endpoints, graph references to lessons/questions/tasks, and the existence of the core learning-hub pages and indexed source targets. It exits non-zero when it finds a failed assertion and prints a JSON report. It is a static data/link integration test; it does not run browser interactions, prove chess correctness, or certify rights.

The knowledge graph is now linked directly from the course library, practice lab, book studio, and unified search navigation, reducing the number of isolated entry points between the learning hubs.

## Editorial quality gate

The mandatory chapter review checklist, chess-accuracy rules, Arabic editing criteria, rights/source checks, and release controls are documented in [`EDITORIAL-QA-GATE.md`](./EDITORIAL-QA-GATE.md). Draft presence in the library is not approval for publication.

## Digital book studio — preview work
The isolated preview now includes `book-studio.html`, `book-studio.css`, and `book-studio.js`.

Implemented in the preview branch:
- Browse the 543-entry search index and search/filter source material.
- Add indexed rich-content entries or attempt to extract full source-page text on demand.
- Compose and reorder chapters; edit chapter title and body; add custom chapters.
- Optional FEN diagram per chapter, with structural FEN validation and print rendering.
- PGN import into a chapter using the repository's `engine.js` and `pgnlib.js` parser.
- Basic Markdown formatting in chapter bodies: headings, lists, bold, italic, and inline code.
- Local draft persistence, JSON project import/export, cover and contents page, print-to-PDF workflow, and source-path attribution for indexed pages.

Known limitations:
- The PDF workflow uses the browser print dialog; it is not yet a dedicated PDF-generation engine.
- Only one FEN diagram is currently supported per chapter.
- PGN import supports converting one selected game or importing all valid games as separate chapters.
- Full-page extraction depends on the browser being able to fetch the selected same-origin page. The 84 rich-content records are used as fallback material when available.
- No browser-rendered visual QA or mobile/desktop interaction test has been completed.
- Additional preview stability fixes: the achievement weekly challenge uses the computed weekly activity list; opening-trainer root nodes are guarded when recording seen positions; tournament edits cannot change format after rounds exist; knockout rounds reject drawn results; tournament local-storage failures are handled without an uncaught exception.
- Catalog navigation includes the book studio, and the search page's catalog link returns to the catalog section rather than exposing the JavaScript file.
- The PGN study workspace now exposes a game selector and can load multiple valid games from one PGN file; each game's analysis state is reset when switching games.
- This branch is not published as a live preview URL; Pages settings and deployment workflows remain untouched.

## Current status
The preview branch remains isolated. The live `main` branch, published website, GitHub Pages settings, DNS, and deployment workflows have not been changed. The complete preview build and browser QA remain in progress.


## Original Arabic book materials
- `preview/book-materials.json` contains 59 original Arabic draft chapters in the Digital Book Studio library (schema version 4). Each item includes a unique virtual source path, title, group, keywords, description, section headings, editable body text, and editorial/rights status. The 27 newest additions cover decision-making under time pressure, pawn-structure mapping, prophylaxis, exchanges, initiative, active defense, rook and minor-piece endings, tournament preparation, game annotation, ethics and rights, learning design, chess historiography, board visualization, central control, open files, bishop-pair strategy, knight outposts, pawn breaks, converting advantages, defensive resources, queen-and-rook coordination, pawn-endgame opposition, personal opening files, chess variants, study journals, and terminology.

These materials are original editorial drafts prepared for the preview project, not externally copied book text. They remain drafts requiring chess-content review, language editing, source verification, and rights review before publication. Do not treat a draft label as proof of legal clearance. The Book Studio loads this collection alongside the repository search index and rich-content index. Selecting a chapter adds its text as an editable book chapter; standalone HTML files for all virtual `preview-materials/...html` paths have not been generated.
## Publication metadata and source apparatus
- The Book Studio now stores a series name, volume identifier, editor, language, release date, rights statement, and a bibliography (one verified reference per line) alongside the existing title and author fields.
- The metadata is included in locally saved and exported project JSON. The print layout includes publication details on the cover and a separate references section when references are supplied.
- Bibliography text has a separate 12,000-character import-validation limit; ordinary metadata fields retain the 1,000-character limit. These fields document author-entered claims and do not independently verify licenses, publication rights, or source accuracy.

## Multiple independent book projects
- The Digital Book Studio now maintains a local project collection with up to 50 separate book projects in the current browser profile.
- Authors can create a new project, switch between projects, duplicate a project as an independent working copy, and delete a selected project after an explicit browser confirmation. At least one project is retained.
- Each project stores its own publication metadata and chapter list. The legacy single-project local draft is migrated into the collection on first load when no project collection exists.
- Project data remains in browser local storage; it is not synchronized between devices and can be lost if browser site data is cleared. Export project JSON backups before changing devices or clearing site data.
- Project-management behavior has been syntax-checked and its controls/storage paths inspected. Browser interaction and storage-quota behavior still require live browser QA.


## Per-chapter editorial review workflow
- Every chapter can carry an editorial state: draft, in review, or internally reviewed.
- The chapter editor stores reviewer identity/role, review notes, a chapter-level source/reference description, and a rights/licensing note.
- These fields travel with chapter data through local project storage and project JSON export/import; imports validate allowed status values and field lengths.
- Chapter cards display the editorial state and reviewer where supplied. The print layout uses the chapter-level source description when present.
- “Internally reviewed” is a workflow label only; it is not proof of chess correctness, source authenticity, license permission, or publication approval. Those checks still require documented evidence and qualified review.
- Static integration checks confirm all controls, persistence, import validation, export, and responsive styling are present. A live browser interaction test remains outstanding.


## Book front matter and library-wide backups
- Book metadata now includes dedication, introduction, conclusion, and private author notes. The private notes are retained in project data but are not inserted into the print layout.
- Print composition adds optional front-matter pages and a structured contents list before chapter pages. Chapter entries are numbered in the contents list and chapters receive a visible chapter kicker.
- Authors can export the full local book-project collection as one JSON backup and restore a validated collection from that backup.
- Collection restore validates format/version, project count, unique IDs, metadata field limits, chapter counts, and chapter editorial metadata before replacing the local collection. If local persistence fails, the previous in-memory collection is restored.
- The collection backup is limited to 20 MB and 50 projects; it is local browser data, not cloud synchronization. Keep backups in a separate safe location.
- Static checks verify the new fields, print composition, backup/restore controls, validation and responsive styles. Actual browser print pagination and file-picker behavior still require live browser QA.


## Editorial revision metadata and publication preflight
- Chapter edits record creation/update timestamps, an incrementing revision number, the last internal-review timestamp when applicable, and a bounded history of the latest 20 create/edit events. These fields travel with chapter JSON and project/library backups.
- The print contents list labels its trailing value as a chapter number, not a page number; actual page numbers are generated by the browser print engine and are not calculated in the editor.
- An interactive preflight checks title/chapter structure, editorial review state, source and rights notes, FEN structure, and book-level rights/references. Structural blockers stop printing; editorial and rights warnings remain for human review and are not legal or chess validation.
- Library restore persists the selected project's legacy compatibility record after applying it, so the older single-project storage key matches the restored active project.
- Static integration checks are required after these changes. No live browser or print-preview validation is claimed until those tests are run.


## Expanded Arabic author library and revision visibility
- The original Arabic editorial library now contains 32 distinct draft chapters. Eight new topics cover dynamic strategy, square control, active defence, rook files, closed positions, pawn endings, post-game error diagnosis, and competition/data ethics.
- The chapter editor now displays the bounded revision history in reverse chronological order. Chapter cards also show the revision number and last-edit date when available.
- All 32 chapters remain original draft material. Chess claims and illustrative positions still require specialist editorial review; the new chapters intentionally avoid presenting unverified move sequences as authoritative examples.


## Author and knowledge-product studio
- Added `creator-library.json` as a structured planning library for six course curricula, fifteen book concepts, twelve author toolkits, and ten printable worksheet concepts.
- Course outlines include target level, description, modules, lesson-plan components, learning outcomes, assessment ideas, deliverables, and draft status. These are curriculum blueprints, not completed video courses or fully authored lesson scripts.
- Book concepts include editorial descriptions, proposed contents, and deliverables. Toolkits and worksheets include their planned components and use cases.
- Added `creator-studio.html`, `creator-studio.css`, and `creator-studio.js`: searchable/filterable product library, product-detail views, JSON export for one product or the full library, and an editable author/brand profile saved locally in the browser.
- Linked the studio from the preview home navigation and hero actions. No payment, checkout, pricing, customer account, or sales processing is enabled.
- All new product plans are marked as concepts/outlines/planned assets. Commercial release requires original content completion, chess and language review, rights clearance, final file QA, and applicable legal/business setup.

- Added five planned educational bundles combining the course, book, toolkit, and worksheet concepts, plus a ten-stage production/release pipeline and a reusable rights-register field schema. Bundle entries reference internal product IDs; they are package concepts, not published offers or priced items.


## Authored course lesson lab
- Added `course-lessons.json` with twelve fully written original Arabic lesson units: two units for each of the six planned courses. Each unit contains a learning objective, explanatory text, practical activity, comprehension question, model answer, assignment, and a quality-control note.
- Added `course-lab.html`, `course-lab.css`, and `course-lab.js`: searchable course filtering, lesson detail view, answer reveal, local reading-progress tracking, JSON lesson-pack export, and print stylesheet.
- Lesson text is original project material and remains an editorial draft. No unverified move sequences or external positions are embedded. Any future FEN/PGN examples require legal validation and source/license records.
- This expands the course library beyond curriculum outlines, but it does not constitute recorded video courses or final accredited teaching materials.
- Static checks performed for this batch: JSON parsing, 12 lessons and six course mappings, required lesson fields, unique lesson IDs, script syntax, HTML references, and presence of mobile/desktop responsive rules. No live browser visual test or print-engine test is claimed.


## Interactive assessment center
- Added `assessment-questions.json` with 25 original conceptual multiple-choice questions linked to the authored lesson library. Every question has four options, one keyed answer, and a short explanation.
- Added `assessment-lab.html`, `assessment-lab.css`, and `assessment-lab.js`: course filtering, configurable test length, shuffled practice sessions, answer selection, previous/next navigation, final scoring, per-question explanations, JSON result export, and a locally stored attempt history export.
- Question bank is original draft material and deliberately avoids unverified board positions or move sequences. It is a practice aid, not an official rating or certification test.
- Local attempt history stays in the current browser profile. No account sync, server storage, payment, or external analytics is enabled.
- Static checks for this batch: JSON validity, unique question IDs, exactly four choices per question, correct-answer bounds, valid lesson references, JS syntax, HTML ID uniqueness, responsive breakpoints, export and local-history controls. Browser interaction and visual QA remain outstanding.


## Local learner profile dashboard
- Added `learner-dashboard.html`, `learner-dashboard.css`, and `learner-dashboard.js`.
- Reads lesson completion from `shatranj-course-lab-done-v1` and assessment attempts from `shatranj-assessment-history-v1`, matching the existing lesson and assessment labs.
- Shows completed lessons, stored attempts, average and best valid scores, pass rate, recent attempts, and recurring weak course areas derived only from incorrect answers in saved attempts.
- Builds a lightweight review plan from observed weak areas, or points to the next unread lesson when no error pattern exists.
- Exports a local JSON learner report. The explicit two-step clear control removes only the two progress keys from the current browser profile; it does not clear course content or other book/project data.
- Handles absent or malformed local data without fabricating performance. Invalid records are excluded from score calculations and surfaced as a status warning. No account, cloud sync, analytics, or server-side learner storage is introduced.
- Static checks: JavaScript syntax, HTML IDs, data-key alignment, JSON references, and responsive CSS rules. Browser rendering, mobile/desktop interaction, and storage behavior in a live browser remain to be tested.


## Data-driven achievements and challenge center
- Added `challenge-center.html`, `challenge-center.css`, and `challenge-center.js`.
- Seven milestone badges are derived from locally stored lesson completion and valid assessment attempts; badges are not awarded from sample or fabricated activity.
- Six actionable training challenges cover lesson reading, completing an assessment, reaching the practice pass threshold, reviewing recorded mistakes, and completing the lesson library.
- Challenge progress reads the same two local storage keys used by the course and assessment labs. Malformed storage is reported without being overwritten.
- The challenge center is linked from the preview home and learner dashboard. Challenge cards link to the relevant learning tool.
- No leaderboard, competitive ranking, public profile, account, cloud sync, or official certification is implied.
- Static checks: JSON/JS syntax, unique HTML IDs, referenced DOM IDs, source storage keys, challenge targets, and responsive breakpoints. Browser visual and interaction QA remain outstanding.


## Progressive learning pathways
- Added `learning-paths.html`, `learning-paths.css`, and `learning-paths.js`.
- Maps the six authored course tracks to progressive learning levels, using the existing 12 lesson units and 25-question assessment bank.
- Track completion is based on local lesson completion. Where a track has linked assessment questions, the next track requires a recorded best course-specific attempt of at least 70% as well as completion of all lessons in the current track.
- Tracks without a dedicated question in the current bank do not invent a test requirement; their gate is lesson completion. The page clearly labels the level as an internal learning guide, not an official chess rating or certification.
- The diagnostic area reports the best saved assessment score as a training indicator and links to the existing assessment center; it does not claim validated placement testing.
- Linked from the preview home and challenge center. Local storage remains on the user's browser.
- Static checks: JS syntax, DOM references, data mapping, sequential prerequisite logic, unique HTML IDs, and responsive breakpoints. Browser rendering and live interaction QA remain outstanding.


## Practical training lab — preview work
- Added `practice-lab.html`, `practice-lab.css`, and `practice-lab.js`, plus `practice-tasks.json`.
- Includes knowledge-retrieval sessions using the existing assessment question bank, kept separate from assessment attempts.
- Includes six original written reflection exercises, one for each learning course, with self-review criteria and no automatic grading.
- Saves sessions locally under `shatranj-practice-history-v1`; exports a JSON backup.
- No new FEN, PGN, move sequence, or chess position was introduced. No cloud sync, ranking, certification, or publication was added.


## Game analysis and error review — preview work
- Added `game-review.html`, `game-review.css`, and `game-review.js` as a local human-review workspace.
- Reads validated PGN records from `shatranj-study-journal-v1`, re-parses them with the existing `engine.js` / `pgnlib.js`, and lets the learner select individual plies.
- Records a self-assessed severity, review theme, thinking process, overlooked information, optional alternative, lesson, corrective action, and follow-up completion state.
- Provides per-game annotation history, recurring-theme counts, and JSON import/export with validation and conflict-aware merging under `shatranj-game-review-notes-v1`.
- Hands a selected saved PGN to the existing PGN Study lab for its local Stockfish 18 Lite per-move / full-game review. Engine analysis is not silently treated as human root-cause assessment.
- The learner profile includes review-note counts and exported annotations. Its explicit clear-progress action removes this new key alongside the existing local progress keys.
- No game data is uploaded; no new moves or positions are created; engine evaluations remain approximate and browser-dependent.


## Unified learner analytics
- Extended the local learner profile with a derived analytics view aggregating completed lessons, per-course answer accuracy from valid assessment items, practical-training session counts, and self-reported game-review themes.
- Shows the latest assessment-attempt trend as a compact bar sequence and gives a rule-based next-study suggestion only when supporting records exist.
- Keeps assessment accuracy, practice participation, and self-assessed review annotations as distinct measures; no official rating or automated diagnosis is produced.
- All analytics are derived at runtime from existing localStorage keys; no stored records are rewritten and no data is transmitted.


## Adaptive weekly training coach
- Added `coach.html`, `coach.css`, and `coach.js` as a local, rule-based weekly training planner in the isolated preview.
- Builds a seven-day schedule from existing lesson, assessment-question, practice-task, and game-review records. It prioritizes recorded incorrect answers and recurring self-review themes when available; with no evidence it uses a clearly labelled foundational plan rather than inventing weaknesses.
- Every generated activity references an existing lesson, question, or practice task and links to its existing workspace. No FEN, PGN, move, chess position, rating, or credential is generated.
- Learners can mark activities complete, save personal notes, regenerate a plan while retaining matching day/activity completion and notes, and export/import a JSON backup with schema, size, activity-type, internal-link, and content-reference validation.
- Plan state is stored separately under `shatranj-coach-plan-v1`; source lesson, assessment, practice, and game-review records are read only. The coach is a local adaptive rules engine, not a cloud AI service, official rating, diagnosis, or certification.
- Linked from the preview home navigation and learner dashboard.
- Static QA for this batch: script syntax, JSON parsing and data-reference integrity, unique activity IDs, import validation, local-storage round-trip, source-key immutability, and responsive layout checks. No live browser-rendered visual QA is claimed.
- This feature remains on `preview/encyclopedia-complete`; no changes to `main`, GitHub Pages settings, DNS, deployment workflows, or the published site.

- The learner dashboard now displays the adaptive coach plan's activity completion and last update, and its JSON report includes the plan plus a compact coach analytics snapshot. The explicit clear-progress action also clears the local coach plan after confirmation.


## Spaced repetition revision center
- Added `revision-center.html`, `revision-center.css`, and `revision-center.js` as a local review scheduler based on the existing twelve authored lesson units.
- Seeds one review card per lesson. Lessons with recorded incorrect assessment answers and lessons not yet marked complete are scheduled first; other lessons receive an initial later review date. No weakness is inferred when the learner has no saved attempts.
- Learners can open lesson-backed cards, review the learning objective and a bounded lesson excerpt, see a related existing question when available, add a private note, and self-rate recall as again, hard, good, or easy. The current intervals are 1, 2, 5, and 14 days respectively.
- Schedules are stored separately under `shatranj-spaced-review-v1`. Existing lesson, assessment, practice, and game-review records are read only.
- JSON export/import validates the format, card count, lesson references, dates, and field types. Imports merge by lesson and preserve the locally stored card unless the incoming record has a later review timestamp. Failed persistence restores the previous in-memory state.
- Linked from the preview home, adaptive coach, and learner dashboard. The dashboard reports due cards and review counts and includes the review deck in its local JSON export. The explicit clear-progress control clears the schedule only after its existing confirmation step.
- Static checks for this batch: JavaScript syntax, JSON and lesson-reference validation, unique DOM IDs, script-to-DOM references, storage-key isolation, backup schema checks, and responsive CSS breakpoints. No live browser-rendered visual QA is claimed.
- The feature remains isolated on `preview/encyclopedia-complete`; no main-branch, live-site, Pages, DNS, or deployment change was made.


## Connected knowledge graph — preview
- Added `knowledge-graph.html`, `knowledge-graph.css`, `knowledge-graph.js`, and generated `knowledge-map.json`.
- The map is derived only from the existing `course-lessons.json`, `assessment-questions.json`, and `practice-tasks.json` fields: courseId, courseTitle, lessonId, and moduleTitle.
- It contains 6 courses, 12 distinct module-title concept nodes, 12 lessons, 25 questions, and 6 practical tasks (61 nodes; 55 explicit edges).
- Search and filters narrow the node list; selecting a node displays its source and direct, typed relationships. Relation buttons are keyboard-operable native controls.
- Practice tasks are linked to courses only because the current task records do not provide lessonId. No unsupported lesson-to-task relationship is inferred.
- The graph is a local content explorer, not a chess-theory ontology or AI inference engine. No learner data is transmitted or changed.
- Static checks: JSON parse, node/edge reference integrity, unique IDs, script syntax, and navigation links. Live browser/mobile/desktop visual QA remains outstanding.


## Unified search engine — preview enhancement
- Expanded the existing search page to combine the 543-page repository index, 84 extracted page-content records, 12 lesson records, 25 assessment questions, and 6 practical tasks.
- Added Arabic normalization (diacritics/tatweel removal and common alef/ya normalization), title-weighted relevance, source-type filtering, group filters, alphabetical ordering, and progressive result display.
- Lesson results deep-link to the selected lesson via `course-lab.html?lesson=...`; assessment-question and practical-task results open the exact item in Practice Lab via `practice-lab.html?question=...` or `?task=...`.
- Existing page-index paths remain the source of truth for page destinations. Search is local and does not transmit queries or learner data.
- This remains a static client-side index: it does not crawl unindexed page text, search inside PDF binaries, or claim semantic/AI retrieval.
- Static checks: data references, syntax, DOM IDs, and direct-link handlers. Browser-rendered interaction QA remains outstanding.


## Knowledge-guided next step recommendations
- The Knowledge Center now offers one next action derived from local learner state: most recent incorrect assessment item, then due spaced-review lesson, then first incomplete lesson, then a real practice task if all lessons are complete.
- Each recommendation includes its rule and source trace. Missing/invalid local data is treated as empty for recommendation purposes and is not overwritten.
- Selected lesson, question, task, and lesson-linked concept nodes expose direct navigation to their existing source activities.
- No learner data leaves the browser; no recommendation is described as a chess rating or expert diagnosis.
- Browser visual QA and live-device interaction remain outstanding.


## Personal knowledge intelligence center — preview
- Added `personal-knowledge.html`, `personal-knowledge.css`, and `personal-knowledge.js` as a dedicated learner-facing local analytics view, linked from the Knowledge Center and learner dashboard.
- Aggregates actual browser-local lesson completion, stored assessment attempts, valid answered items, practical-training records, game-review annotations, and due spaced-review cards.
- Keeps attempt count separate from answer count; accuracy is computed only from items with a boolean `correct` field in structurally valid attempts. Practice records are not converted into assessment scores.
- Course-level completion and answer accuracy are derived from existing lesson and assessment references. Unknown or absent data is labelled as unavailable rather than presented as a learner achievement.
- Displays source-read status and warns about malformed assessment records without modifying or clearing local data.
- Exports a versioned JSON snapshot with timestamp, source keys, definitions, course-level metrics, and limitations; also exports a UTF-8 CSV metrics sheet.
- The page is read-only with respect to all existing learner storage keys. No learner records are rewritten, uploaded, or synchronized.
- Static validation for this batch: JavaScript compilation, unique HTML IDs, all script DOM references, source-key alignment, read-only storage behavior, JSON/CSV export hooks, data schema and relationship integrity, navigation links, mobile breakpoints, and reduced-motion support passed. Missing storage is distinguished from a stored zero. Live browser/device visual QA remains outstanding.


## Temporal learning intelligence — preview enhancement
- Expanded the Personal Knowledge Center with a time-range selector (30 days, 90 days, or all available history), a six-bucket timeline, actual attempt averages, latest score, and first-to-last score difference.
- Added course-level evolution comparisons using only valid, timestamped assessment attempts and question-to-lesson references. Course metrics are calculated from the actual answered items within each attempt.
- Attempts without a valid completion timestamp or answer records are excluded from temporal scoring; no missing period is filled with fabricated results.
- Included the temporal summary and bucket/course comparisons in the versioned JSON report, and added key temporal indicators to CSV export.
- Linked the Personal Knowledge Center from the preview home page for direct discovery.
- Static QA: JavaScript syntax, DOM IDs/references, timeline source-field alignment, export fields, mobile breakpoints, and reduced-motion support. A mocked runtime test with timestamped sample attempts verified the all-history and 30-day filters, timeline rendering, and period-change handler. Live browser/device visual QA remains outstanding.


## Unified command center — preview work
- Added `command-center.html`, `command-center.css`, and `command-center.js` as a dedicated, read-only operational dashboard.
- Reads the local lesson-completion, assessment, practice, game-review, spaced-review, study-journal, adaptive-coach, and study-planner stores without writing or clearing them.
- Shows source availability/parse health, verified counts where the stored shape is known, dated recent activity, due spaced-review cards, and a rule-based next action.
- Missing or malformed stores are distinguished from valid empty arrays; missing data is not presented as proof of zero learner activity.
- The dashboard is linked from the preview homepage. It is not a visitor analytics system, cloud profile, official rating, or certificate service.
- Local storage is browser/device-specific. Cross-device synchronization and server-side analytics are not implemented.
- Automated checks completed: JavaScript syntax, duplicate HTML IDs, JavaScript-to-DOM ID references, and responsive/reduced-motion CSS presence. No live browser/mobile/desktop rendering test has been performed.


## Unified search integration — preview work
- Added a command-center search launcher that opens the existing unified search index with the user's encoded query.
- Added command-center navigation to the search page and a direct search-page link from the command center.
- The search page now accepts `?q=` and a validated `?type=` filter on initial load, so links can preserve search intent without changing the indexed content or local learner records.
- Search remains based on the existing static page/content/lesson/question/task indexes; no live web crawling, PDF binary indexing, or remote user profiling is introduced.
- Responsive launcher styles are included for narrow screens.


## Unified search — library and chess-domain expansion
- Expanded the local search index with 32 original author-material drafts from `book-materials.json`; results open the Book Studio with the selected title prefilled.
- Added deep-linkable search for 446 library copies representing 361 works in `books-data.js`; results open the library page with the title prefilled, preserving its own language/topic/level filters.
- Added lazy-loaded search across 3,864 opening records from `openings-data.js`; each result opens the Opening Explorer with its UCI move line preloaded.
- Added lazy-loaded search across 44 endgame positions from `endgames-data.js`; results open the Endgames page with the selected title prefilled.
- Added lazy-loaded search across 14 checkmate motifs from `mate-patterns-data.js`; results link to the corresponding motif card.
- The initial index now contains 702 records (543 pages, 84 page-content records, 12 lessons, 25 questions, 6 tasks, and 32 author materials); loading all specialized sources expands it to 5,070 records. Multi-term ranking requires all meaningful query terms, reducing broad false-positive result floods.
- Search remains local and client-side. Specialized datasets load only when their type is selected or a multi-source search is performed. No PDF binary crawling, remote query logging, or learner-data upload is introduced.
- The stable identifier `SHAT-PRV-001` is recorded here for future recovery. All changes remain on `preview/encyclopedia-complete`; no main/live-site/Pages/DNS/deployment change is made.


## Original editorial library — expansion batch 2026-12-30
- The original Arabic author library has expanded from 32 to **46** distinct entries; this batch adds 14 new long-form draft chapters on time management, pawn structures, prophylaxis, exchanges, initiative, active defence, rook endings, minor-piece endings, match preparation, game annotation, chess ethics and digital rights, learning design, historical research, and visual literacy.
- The new chapters are available in the Digital Book Studio through `preview/book-materials.json`; each is a selectable rich-content source and can be assembled into an independent local book project.
- Stable recovery entrypoint: `preview/START-HERE.md` (ID `SHAT-PRV-001`).
- Authorship and rights workflow: `preview/RIGHTS-CHARTER.md`. The text is original draft material, not certified legal clearance; factual claims, chess examples, similarities, and every external asset still require review before commercial release.
- No checkout, payment, or commercial publishing has been enabled. No changes were made to the live branch or its deployment.


## Original Arabic author library — expansion batch 2
- The structured author library now contains **59** original Arabic draft chapters. This second expansion adds 13 topics: central control, open files and entry squares, the bishop pair, knight outposts, pawn breaks, conversion of advantages, drawing resources, heavy-piece coordination, king opposition, personal opening preparation, chess variants, the study journal, and a unified chess glossary.
- The new items are appended to `preview/book-materials.json` and loaded by the existing Digital Book Studio as rich-content entries; no new publication or payment workflow was enabled.
- These chapters are original editorial drafts, not certified chess instruction or legal clearance. Verify all factual claims, rule descriptions, examples, external assets, and similarity before release.


## Unified learner backup and restore center
- Added `learner-data-center.html`, `learner-data-center.css`, and `learner-data-center.js` as a local-only backup and restore workspace for eight established preview storage keys: lesson completion, assessment attempts, practice sessions, game-review annotations, adaptive coach plan, spaced-review cards, study-journal PGNs, and the study planner.
- Exports raw JSON values with a versioned envelope so each existing feature can continue reading its own storage format after restore.
- Import checks file size, backup format/version, exact key set, duplicate/unknown keys, JSON parseability, and expected array/object shape before displaying a preview. No storage is changed during validation or preview.
- Restore requires an explicit button press. A downloadable pre-restore snapshot is generated first; if a write fails, the script attempts to roll back all eight keys. Browser storage quota or device failure can still prevent rollback, so keeping an external backup remains important.
- The restore operation replaces only the eight documented keys; unrelated localStorage keys are left untouched. The feature is local to the current browser origin and does not implement cross-device synchronization.
- Linked from the command center and learner dashboard. The integration gate now checks page assets, unique DOM IDs, script-to-DOM references, storage-key alignment, and required validation/restore entry points.
- Static source inspection completed. A full browser round-trip, mobile/desktop rendering, and storage-quota failure simulation have not yet been executed.
- Remains isolated on `preview/encyclopedia-complete`; no live branch, publishing, Pages settings, DNS, or deployment workflow was changed.


## Read-only learner data integrity audit
- Added `data-audit.html`, `data-audit.css`, and `data-audit.js` as a local diagnostic view for the same eight learner storage keys used by the backup center.
- Checks JSON parseability, expected array/object shape, non-object array entries, duplicate record identifiers where a recognized ID field exists, and missing/invalid dates in dated activity collections.
- Shows missing stores separately from malformed stores; a missing key is not treated as an error or as proof that the learner has no activity.
- Exports a diagnostic JSON report containing store names, key names, status, record counts, byte sizes, and findings. It does not export the learner's stored record contents.
- The audit performs read-only access and does not repair, normalize, delete, or overwrite any local data. It cannot establish chess correctness or resolve all orphaned references without a shared record schema.
- Linked from the command center and learner dashboard. The ecosystem integration gate now checks the audit page assets, expected storage keys, DOM references, and export/inspection entry points.
- Static source inspection only; browser execution, mobile/desktop visual QA, and controlled malformed-storage test cases remain outstanding.
- All files remain on `preview/encyclopedia-complete`. The live `main` branch and publication configuration are untouched.


## Unified learner activity journey
- Added `learner-activity.html`, `learner-activity.css`, and `learner-activity.js` as a read-only activity stream across the eight existing learner stores.
- The timeline combines dated assessment attempts, practical sessions, game-review annotations, study-journal records, spaced-review due dates, and coach activities only where a real completion timestamp exists.
- Lesson completion IDs and planner state are intentionally not assigned invented timestamps. Coach completion checkboxes currently do not persist a dedicated completion date, so completed coach tasks are reflected in summary counts rather than fabricated timeline events.
- The page shows source-store readability, current coach-plan completion counts, due review count, and missing-date signals. It filters the event stream by source and exports a summary-only JSON report without raw learner records.
- This is a presentation/integration layer only: each feature keeps its existing localStorage key and record format; no cross-store migration, mutation, or synchronization is performed.
- Linked from the command center and learner dashboard. The ecosystem integration gate now checks the page assets, storage-key coverage, DOM references, and report builder/export entry points.
- JavaScript syntax and static DOM-reference checks were performed. Browser execution, sample-data behavior tests, accessibility review, and mobile/desktop visual QA remain outstanding.
- All work remains on `preview/encyclopedia-complete`; no changes were made to `main`, publication settings, DNS, or deployment workflows.


## Shared learner storage contract — 2026-12-30
- Added `learner-storage-contract.json` as the shared schema registry for the eight established browser-local learner stores.
- Records each key's expected top-level shape, owning workspace, and the timestamp fields permitted for dated activity. Untimed lesson-completion identifiers and planner state remain excluded from the timeline unless a real timestamp is documented.
- Extended `scripts/test-preview-ecosystem.mjs` to validate the contract's exact eight-key set, unique keys, expected data kinds, owners, and presence of every key in the backup, audit, and activity consumers.
- Corrected the DOM-ID and JavaScript-to-DOM-reference regular expressions in the integration gate; the previous over-escaped patterns could silently miss duplicate IDs and unresolved element references.
- Static source verification confirmed the corrected expressions, contract presence, eight-store count, and integration-gate coverage. The Node integration gate itself has not been executed in a checked-out runtime in this session; browser and device QA remain outstanding.
- Changes remain isolated to `preview/encyclopedia-complete`; no live branch, Pages configuration, DNS, workflow, or publication was changed.


## Isolated learner-tools runtime smoke suite — 2026-12-30
- Added `scripts/test-learner-tools-runtime.mjs`, a Node VM smoke suite for the backup center, data audit, and unified learner activity page.
- Uses synthetic localStorage fixtures only, stubs the DOM and browser download primitives, and makes every storage write/removal throw. Each page is loaded in isolation and the fixture map is compared before/after to assert startup does not mutate learner data.
- Wired the runtime suite's existence and safety assertions into the preview ecosystem integration gate.
- The suite is authored but has not been executed in a Node runtime in this session. It is a startup smoke test, not a substitute for real browser interaction, accessibility, mobile/desktop rendering, or restore failure testing.
- All changes remain on `preview/encyclopedia-complete`; no live deployment or `main` change.
