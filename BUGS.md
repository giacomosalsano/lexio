# Fixed bugs

Short record of what used to break and how it stands now. The technical detail of a new failure stays in the API log, not on the screen.

## 2026-12-05 — Retired AI model and raw error on the sheet

Looking up a verb that was not saved yet (for example, `jogar`) showed Gemini's full JSON on the sheet. The default model `gemini-2.5-flash` is no longer available to new accounts.

- The default is now `gemini-3.5-flash-lite`. If the environment still points at `gemini-2.5-flash` or `gemini-2.0-flash`, the API swaps it on startup.
- The sheet receives only a short sentence. The technical reason (Gemini code, model name, stack) goes to the server log, with the code `AI_UPSTREAM`.
- The browser may still print the HTTP status line in the console. That is Chrome itself seeing a 502 response. The body of that response no longer carries the Gemini error.

## 2026-12-05 — New verbs failed before Gemini could answer

Looking up a Spanish infinitive that was not saved (`hacer` after it was deleted) returned HTTP 502. The sheet still showed only the short sentence. The API log was `INVALID_ARGUMENT` from Gemini.

- `gemini-3.5-flash-lite` rejects `thinkingBudget: 0`. The request now sends `thinkingLevel: MINIMAL` for that model. Models that still accept a zero budget keep `thinkingBudget: 0`.
- Nested `minItems` and `maxItems` on the response schema made Gemini reject the request (`too many states for serving`). Those limits stay in the Zod check, not in the Gemini schema. A missing verb can be generated and saved again with `source: "ai"`.

## 2026-12-05 — Glued conjugation and no way to open the suggested verb

Searching `jogar` explained that the Spanish verb is `jugar`, but the sheet had no control to open that verb. On `jugar`, the Portuguese form for vós in the present was stored as `jogaistrides`.

- A rejection that names another Spanish infinitive now includes it as `suggestion`. The sheet shows `Search “jugar”`, and that button runs the lookup.
- A regular form with extra letters glued on the end is cut back to the paradigm (`jogaistrides` becomes `jogais`) when the sheet is read, and the corrected sheet is saved. Forms that simply do not follow the regular pattern are left as they are.
