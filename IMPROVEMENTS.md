# Improvements

Checklist of work after the MVP. Done items stay here as a record. Open items are not implemented yet.

## Done

- [x] **English for project text** (2026-12-05). Docs, logs, tests, comments, and interface copy are in English. Conjugated forms, translations, `studyTip`, and didactic sheet labels stay in their original languages. `MELHORIAS.md` was renamed to `IMPROVEMENTS.md` so file history still follows.
- [x] **Learning language** (2026-12-05). The user picks the language they are learning. That language becomes the main conjugation column, and the person labels and tense names follow it. Spanish stays the default. The other languages, including Spanish when it is not the focus, remain comparison columns. Irregular highlighting still marks Spanish forms. Study mode and speech follow the main column.

## To do

- [ ] **Manual notice when an error shows on the sheet.** When the sheet fails, the user can notify the team with a button. The click sends what already happened on that attempt: the message shown, the error code, and what the browser console recorded. The technical detail already stays in the API log. The button is not a second diagnostic system. It only reports that someone hit the failure and wants the team to look.
- [ ] **Shared component library.** Add a package in the monorepo for UI components, and build or customize them with shadcn.
- [ ] **Message catalogs.** Move interface copy into files such as `en.json` and `pt-BR.json`, in the style of Next.js translations. Whether the web app should move from Vite to Next.js is a later study, not a decision yet.
- [ ] **Clean-code refactor.** Make the code easier to grow: fewer effects doing unrelated work, smaller components, and less copy and configuration hardcoded in the views.
