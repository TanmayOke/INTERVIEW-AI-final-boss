# PrepPilot Progress

- Phase 1 (done): `DESIGN.md`, `.gitignore`, `.env.example`, auth (`/api/auth/*`), landing, sign-up, login, logout.
- Phase 2 (done): `Interview` model, PDF upload + `pdf-parse` (<= 2 MB), PII sanitization, OpenRouter question generation, `/setup`.
- Phase 3 (done): `PATCH /api/interviews/:id/answers/:index`, `/interview/:id` room (Voice/Type, speech synthesis, timer, Skip/Submit/End).
- Phase 4 (done): `POST /api/interviews/:id/finish` one-call evaluation, server-side scoring, `evaluation_failed` retry, `/results/:id`.
- Phase 5 (done): Real-data `/dashboard` with KPI stats, SVG score trend chart, weak skills aggregation, interview history, empty state.
- Phase 6 (done): 360px mobile polish, `ErrorBoundary`, inline SVG favicon, production static serving, and `README.md` setup/deploy guide.
