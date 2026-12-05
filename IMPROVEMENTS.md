# Improvements

Checklist of work after the MVP. Done items stay here as a record. Open items are not implemented yet.

## Done

- [x] **English for project text** (2026-12-05). Docs, logs, tests, comments, and interface copy are in English. Conjugated forms, translations, `studyTip`, and didactic sheet labels stay in their original languages. `MELHORIAS.md` was renamed to `IMPROVEMENTS.md` so file history still follows.
- [x] **Learning language** (2026-12-05). The user picks the language they are learning. That language becomes the main conjugation column. Spanish stays the default. The other languages, including Spanish when it is not the focus, remain comparison columns. Irregular highlighting still marks Spanish forms. Study mode and speech follow the main column.

## To do

- [ ] **Manual notice when an error shows on the sheet.** When the sheet fails, the user can notify the team with a button. The click sends what already happened on that attempt: the message shown, the error code, and what the browser console recorded. The technical detail already stays in the API log. The button is not a second diagnostic system. It only reports that someone hit the failure and wants the team to look.
