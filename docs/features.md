# Features

How to add a feature, and how to remove the demo gallery or the test-results example once you no
longer need them. Test results is the template: an owner-scoped CRUD feature written the way the
rest of the codebase expects. See [architecture](architecture.md) for why it is shaped this way.
The backend side of each step is in the backend's `docs/features.md`
(`../spring-postgres-boilerplate/docs/features.md`).

Run the verify chain after any of these (it mirrors CI's verify job, `make verify`):

```sh
pnpm run typegen && pnpm run lint && pnpm run check:types && pnpm run check:deps \
  && pnpm run check:i18n && pnpm test && pnpm run build
```

## Add a feature

Copy the test-results slice and rename. If it is already removed, use `src/components/files/` and
its action and query as the pattern, or git history. For a feature `<Name>` (URL `<name>`):

1. **Backend first.** Add the endpoint as in the backend's `docs/features.md`. Then `make api-types`
   (or `pnpm api:types` with the backend up) regenerates `src/libs/api/schema.d.ts`.
2. **Validation**: `src/validations/<Name>Validation.ts`, mirroring the backend's request rules.
   Copy `TestResultValidation.ts`. Messages are `Validation` locale keys, not text.
3. **Reads** in `src/libs/api/Queries.ts` (copy `listTestResults`). **Writes** as server actions in
   `src/actions/<Name>Actions.ts` (copy `TestResultActions.ts`): validate, call the backend, map
   errors with `toActionError`, then `revalidatePath`.
4. **Page**: `src/app/[locale]/(auth)/dashboard/<name>/page.tsx`, following the Pages conventions
   in `AGENTS.md` (copy `dashboard/test-results/page.tsx`). If the page reads data, add a
   `loading.tsx` beside it (copy `dashboard/test-results/loading.tsx`).
5. **Components** in `src/components/<name>/` (the folder form is `src/components/files/`; the
   older flat form is `TestResultForm.tsx`, `DeleteTestResultButton.tsx`). Style them from
   `DESIGN.md`; do not copy the gallery.
6. **Text**: a `<Name>Page` namespace in `src/locales/en.json` **and** `src/locales/fr.json`, plus
   one per component that calls `useTranslations` (copy `TestResultsPage`, `TestResultForm`).
7. **Navigation**: an entry in the `main` section of `src/components/app/navItems.ts` (copy the
   `test_results` line) and its label key in the `AppNav` namespace of both locales.
8. **Tests**: `*.test.ts(x)` beside the code (copy `src/validations/Validation.test.ts` for the
   schema), and `tests/e2e/<Name>.e2e.ts` with its own user: call `signUp` from
   `tests/e2e/helpers.ts` (copy `tests/e2e/TestResults.e2e.ts`). Add the route to `routes` in
   `tests/e2e/Showcase.e2e.ts` so axe checks it.
9. **Done** when `AGENTS.md` → "Definition of done" is met.

## Remove the demo gallery

The gallery is the showcase components, the campus pages and every `dashboard/` route that is not
a product page. Product routes that stay: `account`, `files`, `users`, `test-results`, the
dashboard home, and `error.tsx`, `layout.tsx`, `loading.tsx`.

1. **Delete** (all of each path):
   - `src/components/showcase/`, `src/components/campus/`, `src/components/RichTextEditor.tsx`
   - route folders under `src/app/[locale]/(auth)/dashboard/`: `analytics`, `apps`, `base`,
     `buttons`, `campus`, `charts`, `editors`, `forms`, `google-maps`, `icons`, `notifications`,
     `pages`, `plugins`, `tables`, `theme`, `widgets`
   - `src/libs/api/CampusPlaceholders.ts`
   - `src/actions/TwoFactorActions.ts`, `src/validations/TwoFactorValidation.ts`,
     `src/validations/TwoFactorValidation.test.ts` (only campus uses them)
   - `src/validations/ShowcaseFormValidation.ts`, `src/validations/ShowcaseFormValidation.test.ts`
   - `tests/visual/__screenshots__/` except `sign-in.png`: `base-cards.png`,
     `buttons-standard-buttons.png`, `campus.png`, `forms-basic-forms.png`, `theme-colors.png`,
     `theme-typography.png`, `widgets.png`
   - `public/assets/images/avatars/`, `public/assets/images/social/`,
     `public/assets/images/mfu-logo.svg` (only the gallery and campus use them)
2. **Edit** `src/components/app/navItems.ts`: keep only the `main` section. Delete the sections
   `section_campus`, `section_theme`, `section_components`, `section_extras`, the `sub` helper,
   and the lucide imports no longer used. Keep the `NavLink`, `NavGroup` and `NavSection` types
   (`AppNav.tsx` imports them).
3. **Edit** `src/libs/api/Queries.ts`: delete the `./CampusPlaceholders` import, `listOrgUnits`
   and `getCampusProfile`.
4. **Edit** `src/components/Combobox.test.tsx`: it imports `US_STATES` from
   `@/components/showcase/forms/data`. Replace that import with a small `const US_STATES` of its
   own at the top of the test file, typed `ComboboxOption[]` (import the type from `./Combobox`),
   with at least `{ value: 'AK', label: 'Alaska' }`, `{ value: 'AS', label: 'American Samoa',
   disabled: true }`, `{ value: 'CA', label: 'California' }` and `{ value: 'TX', label: 'Texas' }`:
   the test clicks those four. `Combobox.tsx` itself stays: the test still uses it.
5. **Edit the e2e and visual tests:**
   - `tests/e2e/Showcase.e2e.ts`: in `routes`, keep `/dashboard`, `/dashboard/test-results`,
     `/dashboard/files`, `/dashboard/account`, `/dashboard/users`, `/dashboard/users/1`; delete
     every other entry. Delete the `Showcase navigation` describe (it opens Base > Cards).
   - `tests/e2e/a11y-baseline.json`: every key is a gallery route, so the file becomes `{}`. An
     empty object no longer fits the `string[]` return type of `knownViolations` in
     `Showcase.e2e.ts`: write its body as
     `(a11yBaseline as Record<string, string[]>)[route] ?? []`.
   - `tests/visual/Screens.visual.ts`: delete the `screens` array and the `Signed-in screens`
     describe, then the `signUp` import. Keep the `sign-in page` test.
6. **Locales**: delete these namespaces from **both** `src/locales/en.json` and `fr.json`:

   ```sh
   node -e "
   const fs = require('fs');
   const drop = 'AnalyticsPage ChartsPage ChartExamples WidgetsPage WidgetsDropdown WidgetsBrand TrafficCard TrafficSales AnalyticsUsers BasePlacements BaseTones BreadcrumbsPage CardsPage CarouselsPage CollapsesPage JumbotronsPage ListGroupsPage NavbarsPage NavsPage PaginationsPage PopoversPage ProgressBarsPage SwitchesPage TabsPage TooltipsPage AlertsPage BadgesPage BrandButtonsPage ButtonVariants MenuButton TogglePressedDemo LoadingButtonDemo StandardButtonsPage ColorTheme ColorsPage DropdownsPage ButtonGroupsPage IconGallery CoreuiIconsPage BrandsPage FlagsPage ModalsPage ToasterPage TypographyPage AdvancedFormsPage BasicFormsPage CodeEditorsPage TextEditorsPage RichTextEditor ValidationFormsPage DataTable UsersTable TablesPage AdvancedTablesPage InvoicePage EmailNav MailToolbar InboxPage MessagePage ComposePage DraggablePage DraggableGrid CalendarPage EventCalendar SpinnersPage GoogleMapsPage GoogleMapDemo Error404Page Error500Page ErrorPreviewSearch TwoFactorActions CampusPage CampusLauncher CampusProfile CampusMessageDialog CampusLoading CampusSignInHelp CampusTwoFactor CampusDialogs CampusAccountMenu CampusFiltersPage CampusFilters CampusContentPage CampusContent CampusQrCodePage CampusQrCode'.split(' ');
   for (const f of ['src/locales/en.json', 'src/locales/fr.json']) {
     const j = JSON.parse(fs.readFileSync(f, 'utf8'));
     for (const k of drop) delete j[k];
     fs.writeFileSync(f, JSON.stringify(j, null, 2) + '\n');
   }"
   ```

   In the `AppNav` namespace of both locales keep only `nav_label`, `dashboard`, `test_results`,
   `account`, `files`, `users`. Then run `pnpm run check:i18n`; it must pass. It does not report
   unused `Validation` keys (for example `two_factor_code`, `min_3_characters`,
   `strong_password`), so find them yourself: for each key in the `Validation` namespace,
   `git grep -n "<key>" -- src` must show a use outside `src/locales`; delete the ones that do
   not, in both locales.
7. **Unused files and dependencies**: run `pnpm run check:deps`. It reports the shadcn primitives
   only the gallery used under `src/components/ui/` (expect `accordion`, `alert`, `avatar`,
   `breadcrumb`, `calendar`, `carousel`, `chart`, `checkbox`, `dialog`, `dropdown-menu`,
   `input-otp`, `pagination`, `progress`, `radio-group`, `select`, `separator`, `sonner`,
   `spinner`, `switch`, `tabs`, `toggle`, `toggle-group`, `tooltip`). Delete each file it lists,
   and repeat until no unused file is left, because deleting one can free another. Then clear the
   `Unused exports` it lists in `src/components/ui/` (`buttonVariants`, `CardDescription`,
   `CardFooter`, `InputGroupButton`, `InputGroupText`, `InputGroupInput`, `PopoverDescription`,
   `PopoverHeader`, `PopoverTitle`): drop the name from the file's `export { ... }` and delete its
   function, plus whatever that leaves unused (`lint` names it: for example the
   `inputGroupButtonVariants` constant and the `Button` and `Input` imports in `input-group.tsx`).
   `buttonVariants` is used inside `button.tsx`: only drop its export. Then remove the
   dependencies only the gallery used:

   ```sh
   pnpm remove @codemirror/lang-html @codemirror/lang-javascript @codemirror/lang-markdown \
     @coreui/icons @dnd-kit/core @dnd-kit/sortable @tanstack/react-table @tiptap/pm @tiptap/react \
     @tiptap/starter-kit @uiw/react-codemirror @vis.gl/react-google-maps date-fns \
     embla-carousel-react input-otp qrcode.react react-day-picker react-imask recharts sonner
   ```

   Keep `cmdk` (`Combobox` uses it) and `radix-ui`. Run `pnpm run check:deps` again and
   `pnpm remove` any other dependency it still lists as unused.

   If `check:deps` still reports `lefthook` as an unused devDependency, the git hooks are not
   installed in this clone (knip counts lefthook as used through them): run
   `pnpm exec lefthook install` (`make setup` does it) and rerun. Everything else it prints must be
   gone; it must exit 0.
8. **Docs**: delete Visual design rule 6 in `AGENTS.md`. `docs/testing.md` stays as it is: its
   Accessibility row and paragraph describe `tests/e2e/Showcase.e2e.ts`, which is kept under that
   name because it is the axe route sweep.
9. Run the verify chain above.
10. Stage everything (`git add -A`; `git grep` skips untracked files), then find leftovers:

    ```sh
    git grep -n -i -E "showcase|campus" -- . ":!docs/plans/" ":!docs/features.md"
    ```

    Expected: only `tests/e2e/Showcase.e2e.ts` (its filename and its `Showcase screens` describe
    title) and its mentions in `docs/testing.md`.

## Remove the test-results example

Pair it with the backend's "Remove the testresult example". The home page and the auth layout
use the `Mark` tick, so it stays. This works on its own or after the gallery removal. If you keep
the gallery, delete only what `check:deps` lists in step 8, and expect the gallery's test-results
links and strings in the step 12 grep.

1. **Delete:**
   - `src/actions/TestResultActions.ts`, `src/validations/TestResultValidation.ts`
   - `src/components/TestResultForm.tsx`, `src/components/DeleteTestResultButton.tsx`
   - `src/app/[locale]/(auth)/dashboard/test-results/` (with its `loading.tsx`)
   - `tests/e2e/TestResults.e2e.ts`
   - in `src/components/report/` everything except `Mark.tsx`: `ResultsTable.tsx`,
     `ResultsTable.stories.tsx`, `ResultsTable.test.tsx`, `SampleCard.tsx`, `StatusMark.tsx`,
     `TotalsStrip.tsx`, `freshRows.ts`, `freshRows.test.ts`
2. **`src/components/report/Mark.tsx`** imports `TestStatus` from the deleted validation. Define it
   there instead: `export type TestStatus = 'PASSED' | 'FAILED' | 'PENDING';`.
   `src/app/[locale]/(auth)/(center)/layout.tsx` imports the same type; import it from
   `@/components/report/Mark`. That layout also reads the labels `status_PASSED`, `status_FAILED`,
   `status_PENDING` from the `TestResultForm` namespace: move those three keys into the
   `AuthLayout` namespace of both locales and read them with `getTranslations({ locale,
   namespace: 'AuthLayout' })` (drop the `tStatus` call).
3. **Rewrite `src/app/[locale]/(auth)/dashboard/page.tsx`**: keep `getCurrentUser`, the redirect on
   `unauthorized`, and the `PageHeader` with the greeting. Delete the `listTestResults` call, the
   totals section and the latest-results card, and the imports they used.
4. **Rewrite `src/app/[locale]/(marketing)/page.tsx`**: it imports `SampleCard`, `StatusMark` and
   `Mark` for the card, the key and the row sections. Keep `generateMetadata`, the hero (`title`,
   `intro`, the two buttons) and the closing section; delete the key, row and feature sections and
   their `marks`, `fields`, `features` arrays.
5. **`src/libs/api/Queries.ts`**: delete `listTestResults`.
6. **`src/components/app/navItems.ts`**: delete the `test_results` entry and the unused
   `ClipboardListIcon` import.
7. **Tests**: in `tests/e2e/Showcase.e2e.ts` delete `'/dashboard/test-results'` from `routes`.
   In `tests/e2e/Auth.e2e.ts` the redirect test visits `/fr/dashboard/test-results`; point it at
   `/fr/dashboard/files`. In `src/validations/Validation.test.ts` delete the `TestResultValidation`
   import and its `describe` block.
8. **Locales**, both files: delete the namespaces `Totals`, `ResultsTable`, `TestResultsPage`,
   `TestResultForm`; in `DashboardPage` keep only `title`, `hello_message`, `account_details`; in
   `Index` keep only `meta_title`, `meta_description`, `title`, `intro`, `cta`, `secondary_cta`,
   `close_title`, `close_text`; in `AppNav` delete `test_results`. Before deleting `TestResultsPage`,
   move its four keys `pagination_label`, `previous_page`, `next_page`, `page_of` into a new
   `Pagination` namespace in both locales (copy the existing text) and change
   `src/components/Pagination.tsx` to `useTranslations('Pagination')`: the files and users pages
   use it. Then run `pnpm run check:i18n` (it must list no undefined key) and delete the unused
   `Validation` keys yourself, as in the gallery removal (for example `score_range`,
   `invalid_number`, `invalid_date`).
   No dependency becomes unused, but two more things do: run `pnpm run check:deps` and delete what
   it lists. After the gallery removal that is `src/components/ui/textarea.tsx` and the
   `CardAction` export and function in `src/components/ui/card.tsx`.
9. **Regenerate the types** against a backend without the endpoint: `make api-types` (or
   `pnpm api:types`). `src/libs/api/schema.d.ts` loses the `/api/v1/test-results` paths and
   schemas. Skip this only when the backend still serves them.
10. **Docs**: remove the test-results mentions in `README.md` (lines about the CRUD example, the
    `Test results` sign-up hint, the `src/actions/` description), `AGENTS.md` (line 11 and the
    `src/components/report/` layout line, now only `Mark`), `docs/testing.md` (the e2e list),
    `docs/backend-integration.md` (the `/api/v1/test-results` example: use `/api/v1/files`),
    `PRODUCT.md` and `DESIGN.md` (the report-card framing and the Domain rule, which names the
    deleted components). Also what the grep in step 12 finds in code: the fixture path in
    `src/libs/api/ApiError.test.ts` (use `/api/v1/files`), and in both locales the sentences that
    mention test results (`About.replace_paragraph`, `DashboardLayout.meta_description`,
    `UserPage.delete_text`, `UserForm.confirm_text`).
11. Run the verify chain above.
12. Stage everything (`git add -A`), then find leftovers:

    ```sh
    git grep -n -i "test.\?result" -- . ":!docs/plans/" ":!docs/features.md" ":!.github/" \
      ":!.gitignore" ":!.vscode/" ":!vitest.config.ts"
    ```

    Expected: only `docs/testing.md` (Playwright's own `test-results/` output folder), the
    `/api/v1/test-results` entries in `src/libs/api/schema.d.ts` until you regenerate it, and any
    product prose you chose to keep in `PRODUCT.md` / `DESIGN.md`.
