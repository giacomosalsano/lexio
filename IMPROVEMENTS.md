# Improvements

Checklist of work after the MVP. Done items stay here as a record. Open items are not implemented yet.

## Done

- [x] **English for project text** (2026-12-05). Docs, logs, tests, comments, and interface copy are in English. Conjugated forms, translations, `studyTip`, and didactic sheet labels stay in their original languages. `MELHORIAS.md` was renamed to `IMPROVEMENTS.md` so file history still follows.
- [x] **Learning language** (2026-12-05). The user picks the language they are learning. That language becomes the main conjugation column, and the person labels and tense names follow it. Spanish stays the default. The other languages, including Spanish when it is not the focus, remain comparison columns. Irregular highlighting still marks Spanish forms. Study mode and speech follow the main column.
- [x] **Language flags** (2026-12-08). Each sheet language (ES, PT, IT, FR, EN) has an SVG drawn in `apps/web/src/features/verbs/flags/`. The same file is used small in the learning-language control and the column headers, and larger where the header has room. The short language name stays in the text.
- [x] **Screen layout and print preview** (2026-12-08). On screen the conjugation grid uses the page width, and long forms wrap inside their cells. The reader can switch between a horizontal and a vertical arrangement; the choice is stored with the other preferences. Preview shows the printed page (A4 landscape, 8 mm margin) with the bar and controls outside. Print stays that single landscape sheet, including when preview is closed and when the screen arrangement is vertical.
- [x] **Review before a generated sheet is shown** (2026-12-18). A second model pass checks the conjugations and the study tip before a new sheet is saved. If that pass fails, the draft is not returned. Sheets already in the cache or the database are not sent through the model again.
- [x] **Quieter sheet chrome** (2026-12-18). The learning language is a dropdown. Comparison columns are chosen on the equivalents themselves. Source sits on the persons row, and the listen hint is an info icon. Interface chrome is English; conjugated forms, translations, tense names, and the study tip stay in their own languages.
- [x] **Brazilian Portuguese flag** (2026-12-18). The Portuguese flag is Brazil. The column keeps tu and vós. você is not a row; it uses the ele/ela form. Spanish stays Peninsular, with vosotros.

## To do

- [ ] **Manual notice when an error shows on the sheet.** When the sheet fails, the user can notify the team with a button. The click sends what already happened on that attempt: the message shown, the error code, and what the browser console recorded. The technical detail already stays in the API log. The button is not a second diagnostic system. It only reports that someone hit the failure and wants the team to look.
- [ ] **Toolbar with the design system.** Learning is a dropdown, and comparison columns are toggled on the equivalents. When the shared component library exists, move that dropdown, those toggles, and the Sheet menu onto the same components.
- [ ] **Shared component library.** Add a package in the monorepo for UI components, and build or customize them with shadcn.
- [ ] **Message catalogs.** Move interface copy into files such as `en.json` and `pt-BR.json`, in the style of Next.js translations. Whether the web app should move from Vite to Next.js is a later study, not a decision yet.
- [ ] **Clean-code refactor.** Make the code easier to grow: fewer effects doing unrelated work, smaller components, and less copy and configuration hardcoded in the views.
