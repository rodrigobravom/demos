# SDD ledger — plan: docs/superpowers/plans/2026-10-27-capas-com-arte.md
Spec: docs/superpowers/specs/2026-10-27-capas-com-arte-design.md (read). Branch feat/mydemos-redesign, execução Nativo.
Pre-flight: T1→T2 coverArt/TITLE_BAND/Palette — consistent.
Pre-flight: T1→T3 isCoverSeed — consistent.
Pre-flight: T2+T3→T4 AlbumCover seed / cover_seed — consistent.
Pre-flight: T1..T4→T5 randomCoverSeed, AlbumCover seed, ProjectDTO.coverSeed, PATCH coverSeed — consistent; T5 produces TrackRow.projectCoverSeed (only T5 uses it).
Pre-flight: T2→T6 Covers background: T2 sets it from coverArt(shown); T6 adds seed — consistent (T6 passes seed to the same call).
Pre-flight: T6 test locator `getByRole("img", { name: "Capa de Primeiro EP" }).last()` — the landing has other "Capa de Primeiro EP" covers (library fragment rows, scene 3 phone, which comes after the Covers section), so .last() is the phone. Ruling: scope the locator to the Covers section (aria-labelledby="capas-titulo") — the test means the big cover of that section — cost if wrong: none, same assertion on the intended element.
Task 1: Ruling: the Task 1 commit does not type-check on its own (AlbumCover and Covers still read initials/background/ink/hue) — the plan gives those files to Task 2; keeping a shim would be code Task 2 deletes — cost if wrong: one intermediate commit that fails tsc (never pushed alone)
Task 1: complete (commits 5e9dfb6..5b5931b, tests: npm run test:unit →    Duration  756ms (import 38%, tests 28%, transform 22%, worker 12%))
Task 2: visual check (8 compositions × 3 palettes at 40/160/560): metades enlarged (R 58–84 → 68–96, too small at 40px)
Task 2: visual check: diagonal recentred (stripe group's top centre between x 140 and 240; before, stripes huddled in the bottom-left corner) and thicker (14–26)
Task 2: visual check: ondas stroke 5–10 → 7–11 (faint at 40px)
Task 2: visual check: sol, aneis, faixas, arcos, pontos pass unchanged
Task 2: Ruling: e2e test name string is 40 characters ("…vizinho!!") instead of the brief's 39-character string labelled "40" — the test is about the 40-character limit — cost if wrong: none
Task 2: complete (commits 5b5931b..affb148, tests: sh -c 'npm run test:unit && npx tsc --noEmit -p . && PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test landing brand --reporter=line' →   9 passed (8.8s))
Task 3: Ruling: the plan's migration lacked `grant update (cover_seed) on public.projects to authenticated` — the schema grants update column by column (only name), so PATCH { coverSeed } failed with 500; added the grant to the same migration (applied locally by hand, since the column part was already applied) — cost if wrong: none; without it the feature cannot save
Task 3: Ruling: the brief's "GET [id] → 42" check reads the list (GET /api/projects) instead — there is no GET /api/projects/[id] route, and adding one is outside the spec — cost if wrong: none
Task 3: complete (commits affb148..9153311, tests: npm run test:int →    Duration  20.53s (tests 91%, import 8%, transform 1%))
Task 4: complete (commits 9153311..19bb69a, tests: npm run test:int →    Duration  21.06s (tests 91%, import 7%, transform 1%))
Task 5: the "projeto sem arte escolhida mostra a arte do nome" test passed before the implementation — it guards existing behaviour (Review Focus 2) that the change must keep; the two button tests were the RED ones
Task 5: race test checked against a naive save (one PATCH per click): it fails (saved art = first click), so it catches the bug; restored the queued save
Task 5: Ruling: the first test waits for the PATCH response before reloading — reloading right after the click could cancel the save and flake; the brief's sketch did not wait — cost if wrong: none
Task 5: complete (commits 19bb69a..7d2aa94, tests: sh -c 'PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test --reporter=line' →   48 passed (2.8m))
Task 6: gate — eslint 0, tsc 0, unit 57/57, int 79/79, e2e 48/49 (the one failure is the pre-existing flake "link de áudio expirado": 5/6 on repeat, fails at failedOnce — the first preview request skips page.route, likely through the PWA service worker; audio code untouched by this plan), build ok
Task 6: inspect.mjs landing 0 FAIL 3 WARN (palette-cream, no-real-pictures, no-footage — same defended WARNs as the redesign)
Task 6: inspect --app /projetos, /projetos/<id>, /s/<token> 0 FAIL. WARN defences: palette-cream — text token #e9e5dd from the redesign and #efe6d2, the olive palette's title ink inside a cover; hero-void on /projetos and /projetos/<id> — the test account holds one project with two tracks, a real library fills the space; app-title-size 64px on /s/<token> — the shared album page's big title is the approved redesign
Task 6: Ruling: "before" photos not rebuilt — the user's own screenshot of the initials cover (sent in this conversation) is the before; only "after" photos are sent — cost if wrong: the user compares from memory
Task 6: Ruling: e2e test locator scoped to the Covers section (pre-flight ruling applied)
Task 6: complete (commits 7d2aa94..ddde4d2, tests: sh -c 'npm run test:unit && PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test landing library --reporter=line' →   13 passed (31.7s))
Final review: opus reviewer, verdict "With fixes" (0 Critical, 1 Important, 7 Minor); Review Focus 1–4 confirmed on the production build, 5 partly (two faint palettes); agreed with all 8 rulings.
Final: fixed single-track shared link showing the private project name (cover name is now the track title; art from the album's seed or its name seed) — "link de faixa usa a arte do projeto da faixa, sem mostrar o nome do projeto" RED→GREEN, suite unit 58/58, int 79/79, e2e 51/51
Final: fixed (re-graded Minor 1 → Important: spec 4.3 says a failed save goes back to the saved art) a failed save after an earlier successful one reverted to the stale pre-click art — "se salvar a arte falhar, a capa volta para a última arte salva e avisa" RED→GREEN, suite unit 58/58, int 79/79, e2e 51/51
Final: fixed (re-graded Minor 3 → Important: Review Focus 5, faint 40px thumbnails) shape colours under 2:1 against the ground in palettes 1, 2 and 5 (#f4e9da→#a8324a, #f2c230→#c2410c, #f2ede0→#33452f) — "as duas cores das formas se destacam do fundo (≥ 2:1)" RED→GREEN, suite unit 58/58, int 79/79, e2e 51/51
Final: fixed (re-graded Minor 4 → Important: the user is about to run it by hand in production) migration not re-runnable and README listing two migration files — re-running the SQL on the local DB failed ("column already exists"), now "already exists, skipping"; README lists the three files; suite unit 58/58, int 79/79, e2e 51/51
Final: fixed (re-graded from the reviewer's declined list → Important: the landing showcase is the feature's pitch) the four landing covers repeated compositions (2 distinct of 4) — fixed seeds in copy (sol, arcos, anéis next to the big faixas) — "as capas de exemplo mostram quatro composições diferentes" RED→GREEN, suite unit 58/58, int 79/79, e2e 51/51; inspect.mjs landing 0 FAIL 3 WARN (same defended)
Final: Ruling: declined "project-page cover stays 144/176px, so the name never shows there" — the h1 next to it carries the name; size comes from the approved redesign — cost if wrong: the project page cover reads smaller than the spec's 560px list
Final: Ruling: declined "library rows get the seed from the projects list, not a per-track field" — same result, one fewer API change — cost if wrong: none
Final: Ruling: declined "Open Graph image with the cover" — out of scope (spec 8) — cost if wrong: shared links still preview with the brand image
Final: Ruling: declined "colour-blind visibility (yellow on light blue)" — now covered by the ≥ 2:1 shape contrast test (palette 2 changed) — cost if wrong: none
Final: Ruling: declined "project header layout at sm+" — visual taste, inspector passes; the user judges on the preview — cost if wrong: a slightly lower title block on desktop
Final: Ruling: declined "~1% of taps give the same composition and palette" — the parameters still change, so the art visibly changes — cost if wrong: a rare tap that looks like a small change
Final: Ruling: declined "occasional 404 in the console on 3100" — not reproducible, unrelated to the diff — cost if wrong: none found
Final: minor (deferred): PATCH /api/projects/[id] answers 500 instead of 400 to a non-object JSON body (only hand-crafted requests)
Final: minor (deferred): "Outra arte" has no undo (an accidental tap replaces a chosen art; the API already accepts the previous seed) — user's call
Final: minor (deferred): arcos varies little (2 or 3 columns, margin, colour order); two arcos covers with the same palette look alike
Final: minor (deferred): the 3 KB test uses short names only; the race test waits a fixed 3s instead of the second PATCH response
Final: minor (deferred): pre-existing flaky e2e "link de áudio expirado" (1 in 6; first preview request likely goes through the PWA service worker, outside page.route)
