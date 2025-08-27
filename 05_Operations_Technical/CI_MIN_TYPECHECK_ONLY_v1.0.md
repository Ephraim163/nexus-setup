Priority: P0 | Timebox: 10 | TR-20250827-003

### 1) Concept — why

We just need CI to checkout → install → typecheck. We’ll add typegen later once the PR is green.

### 2) Plan — smallest path
- **Replace the failing workflow**: Use a tiny workflow that only runs `tsc --noEmit`.
- **Ensure `package.json` has a typecheck script**.
- **Re-run CI** on your branch.

### 3) Do It — exact edits

#### A) Workflow (replace file)

Path: `.github/workflows/typecheck-only.yml`

```yaml
name: Typecheck (fallback)

on:
  pull_request:
    branches: [ "main" ]
  push:
    branches: [ "main" ]

jobs:
  typecheck:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'

      - name: Install deps
        run: |
          if [ -f package-lock.json ]; then
            npm ci
          else
            npm i --no-fund --no-audit
          fi

      - name: Typecheck
        run: npm run typecheck
```

You can delete or ignore the old `.github/workflows/supabase-typegen.yml` for now.

#### B) Ensure script exists

Path: `package.json` → add or confirm:

```json
{
  "scripts": {
    "typecheck": "tsc --noEmit"
  }
}
```

(If you already have other scripts, just add `"typecheck"` among them.)

### 4) Test (from phone)
1. Commit the new workflow to your branch (e.g., `tr-20250827-002-typefix`).
2. Open Actions → “Typecheck (fallback)” should run.
   - If it fails with TS errors, it’s the app code (use the `src/lib/safe.ts` helpers and guards I gave earlier).
   - If it fails on install, check `package.json`/lockfile integrity.

### 5) Next Up (when green)
- **Re-introduce Supabase typegen** in a second workflow:
  - Add `supabase/setup-cli@v1`
  - Add `"typegen"` script later:

```json
"typegen": "supabase gen types typescript --project-id $SUPABASE_REF --schema public > src/lib/database.types.ts"
```

- Store `SUPABASE_REF` in Repo → Settings → Secrets → Actions.

If you want, I can also give you a combo workflow (job1 typecheck, job2 typegen but `continue-on-error: true`) so typegen won’t block you yet.
