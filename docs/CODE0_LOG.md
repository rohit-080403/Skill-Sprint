## 1. Reviewing the Sprint model virtuals

- **What I asked Code0:** Review Sprint.js for validation gaps and edge cases in the progress and status virtuals.
- **What it produced:** 5 findings: completed-vs-overdue precedence, invalid deadline fallback, lean()/plain-object handling, toObject() excluding virtuals, no test coverage.
- **What I verified myself:** Checked each against how the app uses the model. Dropped the invalid-deadline and lean() findings (the schema requires deadline and the API never uses lean()). Kept toObject() and test coverage. Found a bug Code0 missed: a sprint due today turned "overdue" at 5:30 AM IST because the deadline is stored as midnight UTC.
- **Final outcome:** Added toObject virtuals, changed overdue to compare against end of the deadline day, and noted the UTC limitation in the README. Tests for these cases come in Phase 3.