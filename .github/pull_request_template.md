**Trace ID:** TR-YYYYMMDD-###  
**Scope:** Phone-safe edits (no CLI).  
**Agent:** Cursor Background Agent (guardrailed)

### What changed
- [ ] App code only (src/**)
- [ ] SQL migration (01_Core_Schema/sql/**)
- [ ] CI update (build.yml only)
- [ ] Docs/ops (05_Operations_Technical/**)

### Compliance notes
- RLS preserved (no policy regressions).
- No edits to `.github/workflows/*` except `build.yml`.
- Supabase typegen is **manual-only** (`workflow_dispatch`).

### Tests
- [ ] CI / build ✅
- [ ] Smoke SQL (if applicable)

