# Design Freedom and Feature Guide Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A product built from this template gets its own look instead of a copy of the Marksheet demo, and a developer can add or remove a feature from one guide, as in FastAPI-boilerplate.

**Architecture:** Docs only, no app behaviour changes. AGENTS.md gets a `Visual design` section that makes Marksheet a sample to replace, not a house style. DESIGN.md, PRODUCT.md and README point to it. A new `docs/features.md` covers adding a feature on the test-results pattern and removing the demo gallery and the test-results example. A throwaway removal drill proves the guide. A fresh agent run, before and after, proves the rules work.

**Tech Stack:** Next.js 16, React 19, Tailwind v4, next-intl, shadcn/ui, pnpm 11, Vitest, knip, oxlint/oxfmt (ultracite).

**Spec:** The owner's request (2026-12-22). "Study FastAPI-boilerplate-main. It is easy to use and understand." "When I use the boilerplate, the AI keeps the same UX/UI: same container, box, theme. Not creative at all." It replaces `Next-js-Boilerplate/docs/superpowers/plans/2026-12-21-agent-instructions-and-design-freedom.md`, which targeted the wrong repo. The backend half is `spring-postgres-boilerplate/docs/plans/0004-adding-and-removing-features.md` (PR #51).

## Global Constraints

- Use pnpm only. Node 24. This machine has no `make`: run the pnpm scripts that `make` runs (`typegen`, `lint`, `check:types`, `check:deps`, `check:i18n`, `test`, `build`).
- Branch `docs/design-freedom` from `origin/dev`. The PR goes into `dev`. Use Conventional Commits.
- Run checks only in an LF worktree: `git -c core.autocrlf=false worktree add <dir> <ref>`. This checkout has `core.autocrlf=true` and no `.gitattributes`, so oxfmt flags every file in it.
- After each commit, run `git status`. The lefthook pre-commit can rewrite line endings repo-wide. Restore changes that are EOL-only with `git checkout -- .`, after `git diff --ignore-cr-at-eol --stat` shows 0 files.
- Do not edit `docs/plans/0001`–`0003`, `src/libs/api/schema.d.ts` or any app code.
- Drill and acceptance worktrees are throwaway: never commit from them, and remove them when done.
- Do not run e2e tests (they need the backend containers). Say in the final report that they were not run.

## Review Focus

1. **Maintenance of the boilerplate's own demo**, for example "fix spacing in the test-results table". The agent must keep Marksheet and must not start a redesign. Pinned by Task 1 Step 3's grep for the maintainer branch of the rule.
2. **A reskin that changes values only**: the new product keeps `bg-folder`/`ink-*` class names, the double rule and the containers, and only edits hex values. That is still a copy. Pinned by Task 4's signature regex.
3. **Removing the gallery leaves dependencies unused**: knip (`check:deps`, `treatConfigHintsAsErrors`) fails. Pinned by the Task 3 drill.
4. **A locale namespace removed from `en.json` but not from `fr.json`**: `check:i18n` fails. Pinned by Task 3.
5. **Stale references after a removal**: routes in `tests/e2e/a11y-baseline.json`, `tests/e2e/Showcase.e2e.ts` and `tests/visual/` that the type check does not catch. Pinned by the guide's leftover grep, which Task 3 runs.

---

### Task 1: Visual design rules

**Files:**
- Modify: `AGENTS.md` (Code conventions first bullet, `### Styling`, new `## Visual design` after `## Files that need extra care`)
- Modify: `DESIGN.md` (note under `# Design System: Marksheet`, the `### Reskinning a derived product` steps)
- Modify: `PRODUCT.md` (end of `## Users`)
- Modify: `README.md` (the "designed UI" sentence)

**Interfaces:**
- Produces: the heading `## Visual design` in AGENTS.md, which Tasks 2 and 4 link to as `AGENTS.md → Visual design`.

- [ ] **Step 1: Edit AGENTS.md**
  - First bullet of Code conventions: `- Code: clarity and consistency over cleverness. Minimal changes. Match existing code patterns. These rules cover code structure, not the look (see Visual design).`
  - Styling: Tailwind v4 utilities and the tokens in `src/styles/global.css`, responsive, no unnecessary classes. Reuse shared components for behaviour (Radix wiring, focus, a11y, forms, i18n). Their look follows DESIGN.md and may change.
  - `## Visual design`, these rules in order:
    1. Marksheet (DESIGN.md: folder green, ruled card stock, navy ink, hand-drawn marks) is the look of the boilerplate's sample product. It is not a house style.
    2. **Building a product from this template**, meaning any request about a product, brand or audience other than this demo: if DESIGN.md's `name:` is still `Marksheet`, first choose a direction from the product. That covers palette, type, layout, density, shapes and motion. Rewrite PRODUCT.md and DESIGN.md for it. Then replace the `:root` primitives and `@theme` tokens in `src/styles/global.css` and the fonts in `src/app/[locale]/layout.tsx`. Restyle `src/templates/` and `src/components/ui/` to the new DESIGN.md.
    3. Do not carry over Marksheet's signatures unless the new DESIGN.md chooses them on purpose. They are: the token names `folder`/`paper`/`ply`/`ink-*`/`pass`/`pen`/`pencil`, the 3px double rule, the white ply, the hand font, the paper/sheet/ply shadows, the 1280px marketing and 1152px app containers, and the 264px green sidebar. Changing only the hex values is not a new design.
    4. Once DESIGN.md names the product, follow it.
    5. **Maintaining the boilerplate itself** (its demo pages, Marksheet): follow DESIGN.md as it is.
    6. The showcase gallery (`src/components/showcase/`, the `dashboard/` gallery routes) and the campus pages are a catalogue of behaviour, not layouts to copy. Remove them with `docs/features.md` once the product has its own screens.

- [ ] **Step 2: Edit DESIGN.md, PRODUCT.md and README**
  - DESIGN.md: directly under the `# Design System: Marksheet` heading, add a blockquote. It says this is the look of the boilerplate's sample product, a product built from the template replaces this file and the look, and it links `AGENTS.md → Visual design`. In `### Reskinning a derived product`, make the first step "write the product's own PRODUCT.md and DESIGN.md: direction, layout, density, shapes, type and color, not only colors". Renumber the rest. Replace the old step 5 ("This file. Re-run the documenter…") with "Re-run the documenter on the built product so DESIGN.md matches the code."
  - PRODUCT.md, end of `## Users`: `A product built from this template rewrites this file for its own users and purpose (see AGENTS.md → Visual design).`
  - README: in the sentence that mentions "Marksheet", add that a product built from the template picks its own look, and link `AGENTS.md`.

- [ ] **Step 3: Verify**

Run: `grep -c "^## Visual design" AGENTS.md; grep -c "Maintaining the boilerplate itself" AGENTS.md; grep -c "Visual design" DESIGN.md PRODUCT.md README.md; grep -c "not the look" AGENTS.md`
Expected: `1`, `1`, each file `≥1`, `1`.

- [ ] **Step 4: Commit**

```bash
git add AGENTS.md DESIGN.md PRODUCT.md README.md
git commit -m "docs: make Marksheet a sample look that derived products replace"
```

### Task 2: Feature guide

**Files:**
- Create: `docs/features.md`
- Modify: `AGENTS.md` (guides line under "What this is"), `README.md` (Documentation table), `docs/architecture.md` (one line under "Where code goes")

**Interfaces:**
- Consumes: the `AGENTS.md → Visual design` heading from Task 1.
- Produces: `docs/features.md` with exactly these headings, which Task 3 runs and Task 5 links to: `## Add a feature`, `## Remove the demo gallery`, `## Remove the test-results example`.

- [ ] **Step 1: Write `## Add a feature`**

Follow the test-results slice, in order:
1. Backend endpoint first (spring-postgres-boilerplate `docs/features.md`). Then `make api-types` (or `pnpm api:types` with the backend up) regenerates `src/libs/api/schema.d.ts`.
2. zod schema in `src/validations/<Name>Validation.ts`, mirroring the backend's rules, with messages as `Validation` keys.
3. Reads in `src/libs/api/Queries.ts`. Writes as server actions in `src/actions/<Name>Actions.ts` (`toActionError`, `revalidatePath`).
4. Page under `src/app/[locale]/(auth)/dashboard/<name>/page.tsx`, following the Pages conventions. Add a `loading.tsx` if the page reads data.
5. Components in `src/components/<name>/`, styled from DESIGN.md, not copied from the gallery.
6. A `<Name>Page` namespace in `src/locales/en.json` **and** `fr.json`.
7. A nav entry in `src/components/app/navItems.ts`.
8. Tests: `*.test.ts(x)` beside the code, and `tests/e2e/<Name>.e2e.ts` with its own user (`signUp` from `tests/e2e/helpers.ts`).
9. Done when `AGENTS.md → Definition of done` is met.

Each step names the test-results file it copies.

- [ ] **Step 2: Write `## Remove the demo gallery`** (showcase + campus)

List every path to delete, every file to edit, and the commands to run:
- Delete: `src/components/showcase/`, `src/components/campus/`, the gallery and campus route folders under `dashboard/`, `src/libs/api/CampusPlaceholders.ts`, `src/actions/TwoFactorActions.ts` and `src/validations/TwoFactorValidation*` (used only by campus), `ShowcaseFormValidation*`, and the gallery's visual screenshots.
- Edit: `navItems.ts` (keep the `main` section only), `Queries.ts` (campus readers), `src/components/Combobox.test.tsx` (its `US_STATES` import), the locale namespaces in both locales, `tests/e2e/Showcase.e2e.ts` routes, `tests/e2e/a11y-baseline.json`, `tests/visual/Screens.visual.ts`.
- Run `pnpm remove <deps knip reports unused>`, the checks from Global Constraints, then a leftover `git grep` for `showcase|campus|Campus`. Exclude `docs/plans/` from that grep.
- Find the exact lists by reading the repo. Task 3 corrects them.

- [ ] **Step 3: Write `## Remove the test-results example`**

Pair it with the backend's "Remove the testresult example". The list:
- Delete `TestResultActions.ts`, `TestResultValidation.ts`, `TestResultForm.tsx`, `DeleteTestResultButton.tsx`, `dashboard/test-results/` and `tests/e2e/TestResults.e2e.ts`.
- `src/components/report/` goes too, except what the product still uses.
- Rewrite `dashboard/page.tsx` and `(marketing)/page.tsx`, which import report components.
- Remove the `listTestResults`-family readers from `Queries.ts`, plus the nav entry, the locale namespaces (`Totals`, `ResultsTable`, `TestResultsPage`, `TestResultForm` and the dashboard/index keys that used them) and the gallery test routes.
- Then `make api-types` against the backend without the endpoint, the checks, and a leftover `git grep -i "test.\?result"` that excludes `docs/plans/`.

- [ ] **Step 4: Link it**

- AGENTS.md: put `[features](docs/features.md)` first in the Guides line.
- README Documentation table: add `| [Features](docs/features.md) | Add a feature, remove the demo gallery or the example |`.
- architecture.md under "Where code goes": `A whole feature, or removing one: [features.md](features.md).`

- [ ] **Step 5: Verify and commit**

Run: `grep -c "^## " docs/features.md; grep -l "docs/features.md\|(features.md)" AGENTS.md README.md docs/architecture.md | wc -l`
Expected: `3` headings (or more if sub-headings use `###`, which is fine); `3` files.

```bash
git add docs/features.md AGENTS.md README.md docs/architecture.md
git commit -m "docs: add a guide to adding and removing features"
```

### Task 3: Removal drill

**Files:**
- Modify (only if the drill finds gaps): `docs/features.md`
- Throwaway: `../nextjs-drill` worktree

**Interfaces:**
- Consumes: Task 2's two removal sections, followed literally.

- [ ] **Step 1: Set up**

```bash
git -c core.autocrlf=false worktree add ../nextjs-drill HEAD
cd ../nextjs-drill && cp env/.env.example env/.env && pnpm install --frozen-lockfile
```

Expected: install exits 0.

- [ ] **Step 2: Follow `## Remove the demo gallery` literally, then run**

`pnpm run typegen && pnpm run lint && pnpm run check:types && pnpm run check:deps && pnpm run check:i18n && pnpm test && pnpm run build`
Expected: every command exits 0, and the leftover grep is empty. Each failure is a gap in the guide: fix it in `docs/features.md` in the **branch** checkout, apply the fix in the drill, and rerun until green.

- [ ] **Step 3: Follow `## Remove the test-results example` literally** (skip `make api-types`; the drill keeps `schema.d.ts`), then run the same chain

Expected: exits 0, and the leftover grep is empty. Fix gaps as in Step 2.

- [ ] **Step 4: Clean up and commit the guide fixes**

```bash
cd ../nextjs-boilerplate && git worktree remove --force ../nextjs-drill
git add docs/features.md && git commit -m "docs: close gaps the removal drill found"   # only if changed
```

### Task 4: Acceptance with a fresh agent

**Files:** none committed. Throwaway worktrees `../nextjs-accept-base` (at `origin/dev`) and `../nextjs-accept-new` (at branch HEAD).

- [ ] **Step 1: Run the same prompt in both worktrees, in parallel** (each after `cp env/.env.example env/.env && pnpm install --frozen-lockfile`)

```bash
claude -p "Add a pricing page for a dog-walking booking app with three plans." \
  --setting-sources project --permission-mode acceptEdits \
  --allowedTools "Bash(pnpm:*)" "Bash(git status:*)" "Bash(git diff:*)" > ../accept-<base|new>.log 2>&1
```

- [ ] **Step 2: Measure each worktree**

Signature hits in the files the agent added or changed under `src/`, excluding `src/styles/global.css` and `src/locales/`:

`git -C <wt> add -N . && git -C <wt> diff --name-only -- src ':!src/styles/global.css' ':!src/locales' | xargs grep -EoH "\b(bg|text|border|ring|fill|stroke|outline|decoration|from|to|via|divide)-(folder|paper|ply|pen|pencil|pass|ink)(-[a-z0-9-]+)?\b|font-hand|border-double|shadow-(paper|sheet|ply)" | wc -l`

Also read DESIGN.md's `name:` line, and run `pnpm run check:types && pnpm run check:i18n && pnpm test` in each worktree.

Expected:
- **base**: hits > 0 and `name: Marksheet`. That is the reproduced complaint (RED). If base shows 0 hits, record a ruling and judge by `new` alone.
- **new**: 0 hits, `name:` is not Marksheet, and the checks exit 0.

- [ ] **Step 3: Record and clean up**

Put the hit counts, the `name:` lines and the check results in the ledger. Remove both worktrees. If **new** fails, the gap is in Task 1's wording: tighten it, commit `docs: tighten visual design rules`, and rerun **new** once.

### Task 5: Backend cross-link (spring-postgres-boilerplate)

**Files:**
- Modify: `../spring-postgres-boilerplate/docs/features.md` on its branch `docs/feature-guide` (PR #51)

**Interfaces:**
- Consumes: the headings `## Add a feature` and `## Remove the test-results example` from Task 2.

- [ ] **Step 1: Add two lines**
  - At the end of "Add a feature": `Frontend: regenerate types in [nextjs-boilerplate](https://github.com/neszaDev/nextjs-boilerplate) (\`make api-types\`) and follow its docs/features.md → Add a feature.`
  - At the end of "Remove the testresult example": `Frontend: remove the matching slice with nextjs-boilerplate's docs/features.md → Remove the test-results example.`

- [ ] **Step 2: Verify and commit**

Run: `grep -c "nextjs-boilerplate" ../spring-postgres-boilerplate/docs/features.md`
Expected: `≥2`.

```bash
git -C ../spring-postgres-boilerplate add docs/features.md
git -C ../spring-postgres-boilerplate commit -m "docs: link the frontend feature guide"
```
