# Improvements

Checklist of work after the MVP. Done items stay here as a record. Open items are not implemented yet.

## Done

- [x] **English for project text** (2026-12-05). Docs, logs, tests, comments, and interface copy are in English. Conjugated forms, translations, `studyTip`, and didactic sheet labels stay in their original languages. `MELHORIAS.md` was renamed to `IMPROVEMENTS.md` so file history still follows.
- [x] **Learning language** (2026-12-05). The user picks the language they are learning. That language becomes the main conjugation column, and the person labels and tense names follow it. Spanish stays the default. The other languages, including Spanish when it is not the focus, remain comparison columns. Irregular highlighting still marks Spanish forms. Study mode and speech follow the main column.
- [x] **Language flags** (2026-12-08). Each sheet language (ES, PT, IT, FR, EN) has an SVG drawn in `apps/web/src/features/verbs/flags/`. The same file is used small in the learning-language control and the column headers, and larger where the header has room. The short language name stays in the text.
- [x] **Screen layout and print preview** (2026-12-08). On screen the conjugation grid uses the page width, and long forms wrap inside their cells. The reader can switch between a horizontal and a vertical arrangement; the choice is stored with the other preferences. Preview shows the printed page (A4 landscape, 8 mm margin) with the bar and controls outside. Print stays that single landscape sheet, including when preview is closed and when the screen arrangement is vertical.

## To do

- [ ] **Manual notice when an error shows on the sheet.** When the sheet fails, the user can notify the team with a button. The click sends what already happened on that attempt: the message shown, the error code, and what the browser console recorded. The technical detail already stays in the API log. The button is not a second diagnostic system. It only reports that someone hit the failure and wants the team to look.
- [ ] **Toolbar with the design system.** The learning-language and column controls are still two crowded rows of the same flags. Finish that bar when the shared component library exists, so picking a language and its comparison columns is one control. Arrangement, preview, print, and regenerate already share a Sheet menu; that menu should move onto the same components then.
- [ ] **Shared component library.** Add a package in the monorepo for UI components, and build or customize them with shadcn.
- [ ] **Message catalogs.** Move interface copy into files such as `en.json` and `pt-BR.json`, in the style of Next.js translations. Whether the web app should move from Vite to Next.js is a later study, not a decision yet.
- [ ] **Clean-code refactor.** Make the code easier to grow: fewer effects doing unrelated work, smaller components, and less copy and configuration hardcoded in the views.
