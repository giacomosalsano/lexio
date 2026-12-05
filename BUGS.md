# Fixed bugs

Short record of what used to break and how it stands now. The technical detail of a new failure stays in the API log, not on the screen.

## 2026-12-05 — Retired AI model and raw error on the sheet

Looking up a verb that was not saved yet (for example, `jogar`) showed Gemini's full JSON on the sheet. The default model `gemini-2.5-flash` is no longer available to new accounts.

- The default is now `gemini-3.5-flash-lite`. If the environment still points at `gemini-2.5-flash` or `gemini-2.0-flash`, the API swaps it on startup.
- The sheet receives only a short sentence. The technical reason (Gemini code, model name, stack) goes to the server log, with the code `AI_UPSTREAM`.
- The browser may still print the HTTP status line in the console. That is Chrome itself seeing a 502 response. The body of that response no longer carries the Gemini error.
