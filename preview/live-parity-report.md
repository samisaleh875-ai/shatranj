# Live-to-preview parity baseline

Checked: 2026-12-30
Repository: `samisaleh875-ai/shatranj`
Live baseline ref: `main` at `87530b358ce53bd73881274a84a7e92a0aa323ac`
Preview ref: `preview/encyclopedia-complete` at `800a4b885b31d69189615a5123cd218d1141631c`
Preview ID: `SHAT-PRV-001`

## Repository path parity

A recursive Git tree comparison was performed between the live baseline and the preview commit.

- Live baseline files: 780
- Preview files: 893
- Live paths missing from preview: 0
- Live path coverage in preview: 100% (780/780)
- Preview-only files: 113
- Of the preview-only files, 110 are under `preview/`; the remaining 3 are preview audit/test support files.
- Shared files changed on the preview branch: 7
- Shared files deleted: 0

This proves path-level preservation only. It does not prove that every route renders, every interaction works, every data source is equivalent, or that every page has been visually regression-tested.

## Shared-file changes requiring focused regression checks

- `books.js`: preview adds query-string prefill for book search.
- `endgames.js`: preview adds query-string prefill for endgame search.
- `engine.js`: hardened FEN parsing/validation and related chess rules handling.
- `pgnlib.js`: PGN parser hardening and multi-game handling.
- `qa-smoke.html`, `scripts/test-chess-engine.mjs`, `tools/site-gate.mjs`: test/gate changes.
- `scripts/test-pgnlib.mjs` and `scripts/test-swiss-pairing.mjs`: added test files.

## Current preview additions

The preview-only workspace includes a command center, unified search, knowledge map/graph, learning paths, learner dashboard, course and assessment labs, practice lab, tactical/endgame/opening atlases, PGN study, game review, tournament center, challenge/achievement center, personal knowledge, study journal, repertoire tools, and digital book studio.

## Visual and functional parity requirements before release

1. Preserve the live site's current pages, navigation, content, language routes, chess tools, data files, brand assets, PWA/install behavior, and SEO/robots/sitemap configuration.
2. Verify the preview homepage and all new navigation surfaces expose the full live feature inventory without dead ends.
3. Test every shared-file change against the corresponding live behavior.
4. Test all live HTML routes and their important local assets in the preview branch.
5. Run real browser QA at narrow mobile and desktop widths, including navigation, search, chessboard interactions, storage, language switching, print, and keyboard accessibility.
6. Validate chess positions, legal move sequences, PGN imports, puzzle solutions, and opening lines with rules-aware tests.
7. Do not merge, publish, change Pages settings, or alter DNS until the owner reviews and explicitly approves the preview.

## Safety boundary

All work described here is confined to `preview/encyclopedia-complete`. The live `main` branch and published GitHub Pages site were not modified or deployed.
