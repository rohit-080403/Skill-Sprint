## 1. Reviewing the Sprint model virtuals

- **What I asked Code0:** Review Sprint.js for validation gaps and edge cases in the progress and status virtuals.
- **What it produced:** 5 findings: completed-vs-overdue precedence, invalid deadline fallback, lean()/plain-object handling, toObject() excluding virtuals, no test coverage.
- **What I verified myself:** Checked each against how the app uses the model. Dropped the invalid-deadline and lean() findings (the schema requires deadline and the API never uses lean()). Kept toObject() and test coverage. Found a bug Code0 missed: a sprint due today turned "overdue" at 5:30 AM IST because the deadline is stored as midnight UTC.
- **Final outcome:** Added toObject virtuals, changed overdue to compare against end of the deadline day, and noted the UTC limitation in the README. Tests for these cases come in Phase 3.

## 2. Reviewing the sprint routes and error handler
- **What I asked Code0:** Review sprints.js and error.js for missing error cases and security issues, without changing files.
- **What it produced:** Claims that error.js ignores httpError and CastError and has no 500 fallback, plus a TypeError risk when req.body is missing, and notes on auth, CORS and rate limiting.
- **What I verified myself:** Disproved the error-handler claims (my requests returned 400 Invalid id, 404 Sprint not found and 404 Route not found, and error.js has those branches). Confirmed the missing-body bug: a POST with no body returned 500. Confirmed the auth/CORS point is valid but outside the task scope.
- **Final outcome:** Fixed the missing-body crash with `req.body ?? {}` and `req.body?.title`, so it now returns 400. Documented the auth, CORS and rate-limit gaps as known limitations.