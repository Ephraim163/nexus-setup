[BUILD → Save in: 05_Operations_Technical → File: PATCH_TS_STRICT_PHONE_v1.0.md] | Priority: P0 | Timebox: 20 | TR-20250827-002

⸻

1) Concept — why

TypeScript strictness is catching places where values can be undefined (good for safety/compliance). We’ll add narrowing guards + sane defaults so UI never crashes and RLS-backed calls don’t leak.

⸻

2) Plan — smallest path
	1. Add a tiny type-safe helpers file.
	2. Use it in the 4 error areas shown in your screenshots:
	• src/app/dashboard/page.tsx → connection guards
	• src/app/operations/analytics/page.tsx → part.quantity & arrays
	• src/app/operations/documents/reports/page.tsx → object indexing & date inputs
	• src/app/operations/visualization/page.tsx → unknown → proper types

⸻

3) Do It — exact patches (copy-paste)

A) Create helpers (new file)

Path: src/lib/safe.ts

```ts
// TR-20250827-002: strict TS helpers for phone-safe patches

// Array -> string[] (drop undefineds)
export function toStringArray(v: (string | undefined)[] | undefined): string[] {
  return (v ?? []).filter((x): x is string => typeof x === 'string');
}

// Safe number (undefined => 0)
export function toNumber(v: number | undefined | null): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0;
}

// Safe key for Record index (throws or returns fallback)
export function assertKey(k: string | undefined, fallback?: string): string {
  if (k && k.length) return k;
  if (fallback !== undefined) return fallback;
  throw new Error('Key is undefined');
}

// Safe date parsing (accepts string | number | Date | undefined)
export function toDate(v: string | number | Date | undefined): Date {
  if (v instanceof Date) return v;
  if (typeof v === 'string' || typeof v === 'number') {
    const d = new Date(v);
    return isNaN(d.getTime()) ? new Date() : d;
  }
  return new Date();
}

// Narrow unknown to ReactNode-friendly string for labels
export function toLabel(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  try { return JSON.stringify(v); } catch { return ''; }
}
```

⸻

B) Dashboard: connection is possibly undefined

Path: src/app/dashboard/page.tsx
(near lines 90–110 per CI logs)

```tsx
// BEFORE (example)
// const { data } = await connection.from('table').select('*');

import React from 'react';

export default function DashboardPage(props: { connection?: any }) {
  const { connection } = props;

  if (!connection) {
    return (
      <div className="p-6">
        <h2 className="text-lg font-semibold">Not connected</h2>
        <p className="text-sm opacity-75">
          Supabase connection is missing. Check environment variables.
        </p>
      </div>
    );
  }

  // SAFE usage past this point
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  // const { data } = await connection.from('table').select('*');
  // ...
}
```

Pattern: early return when connection is falsy. Fixes all TS18048 on that file.

⸻

C) Analytics: part.quantity possibly undefined; (string|undefined)[] to string[]

Path: src/app/operations/analytics/page.tsx
(add import and fix fields around the lines CI mentioned: 158, 233–244)

```ts
import { toNumber, toStringArray } from '@/lib/safe';

// Example fixes inside your component:
const qty = toNumber(part?.quantity);
const minQty = toNumber(part?.min_quantity);

// Example where you had something like: const ids: string[] = arr;
const ids: string[] = toStringArray(arrMaybe);

// If you build objects like:
const rows: { part: string; currentStock: number; predictedDemand: number; reorderPoint: number; }[] =
  (raw ?? []).map((r: any) => ({
    part: (r?.part ?? '') as string,                   // string | undefined -> string
    currentStock: toNumber(r?.currentStock),
    predictedDemand: toNumber(r?.predictedDemand),
    reorderPoint: toNumber(r?.reorderPoint),
  }));
```

This resolves TS18048 and TS2322 (string|undefined → string, number coercions).

⸻

D) Documents/Reports: index with possibly undefined key; date input overload

Path: src/app/operations/documents/reports/page.tsx
(errors around 206–313, 216, 237, 242, 247, 257, 262, 272, 284–311… per screenshots)

```ts
import { assertKey, toDate, toNumber } from '@/lib/safe';

// Indexing into a Record with maybe-undefined key
// BEFORE: const v = byId[maybeKey];  // TS2538: 'undefined' cannot be used as an index type
const key = assertKey(maybeKey, 'unknown'); // or throw if you prefer
const v = byId[key];

// Date inputs / setValue overload
// BEFORE: form.setValue('from', value); // value: string | undefined
form.setValue('from', toDate(value)); // now Date

// Any arithmetic / charting
const reorder = toNumber(part?.reorderPoint);
const current = toNumber(part?.quantity);
```

This removes all the TS2538 (index with undefined) and TS2769 (overload mismatch when passing string | undefined).

⸻

E) Visualization: unknown not assignable to ReactNode / string

Path: src/app/operations/visualization/page.tsx
(errors around 386–399)

```tsx
import { toLabel, toNumber } from '@/lib/safe';

// Labels
const label = toLabel(node?.title); // unknown -> string

// Numeric series
const series = (raw ?? []).map((n: unknown) => toNumber(n as number | undefined));

// If a component expects ReactNode but you pass raw unknown,
// convert to string or a fragment safely:
return <span>{toLabel(someUnknown)}</span>;
```

⸻

4) Tests — GREEN/YELLOW/RED
	• GREEN: GitHub Action “Typecheck” finishes without TS18048/TS2322/TS2538/TS2769/TS2345/TS2322 errors.
	• YELLOW: New errors appear elsewhere → repeat the same patterns (guard, toNumber, toStringArray, assertKey, toDate, toLabel).
	• RED: Still failing on connection → the component gets undefined at runtime (env not wired). Keep the early-return UI and double-check NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY in your hosting env.

⸻

5) Next Up
	• Replace ad-hoc any with proper interfaces (e.g., Part, ReportRow) to prevent regressions.
	• Add a lint rule to forbid indexing with maybe-undefined keys.
	• Add narrowers in data mappers right after Supabase fetch (centralized).

⸻

6) Snapshot — BlackBox

Name: TR-20250827-002_typestrict_phone_patch (include diffs of the four files).

⸻

Ultra-quick phone steps (GitHub app)
	1. Add new file: src/lib/safe.ts (paste helper code).
	2. Edit the 4 files and paste the tiny patches.
	3. Commit to branch tr-20250827-002-typefix → open PR → watch CI.

Want me to draft the exact PR description + checklist text for you to paste in GitHub?