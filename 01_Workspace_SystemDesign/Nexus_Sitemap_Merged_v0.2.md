[DESIGN → Save in: 01_Workspace_SystemDesign → File: Nexus_Sitemap_Merged_v0.2.md] | Priority: P1 | Timebox: 25 | TR-20250826-005

# CloudHangar Nexus — De-duplicated Sitemap & Workspace Plan
**Date:** 2025-01-27  
**Goal:** Remove duplicate areas (HR, Docs, Compliance KPIs, Admin) and present one clean navigation model.  
**Stack:** Next.js App Router + Supabase (RLS).  
**Principle:** Workspaces for day-to-day; Management for KPIs; Admin is system-level; Docs & Records are unified.

---

## 1) What changed (merges)
- **HR**: keep only **`/workspace/hr`** (aviation + non‑aviation). Removed `/operations/hr/*`.
- **Docs**: unify under **`/workspace/docs`**. "Quick Docs" becomes **`/workspace/docs/quick`** (global dropzone remains UI component).  
  - Redirect old **`/docs/quick` → `/workspace/docs/quick`**.
- **Records (Retention)**: keep **`/workspace/records`**.  
  - Redirect old **`/records` → `/workspace/records`**.
- **Compliance KPIs**: centralize in **`/management/compliance`**.  
  - Quality workspace links to this instead of duplicating.
- **Executive KPIs**: **Executives** workspace deep-links into **`/management/kpi`** pre-filtered, instead of separate KPI clones.
- **Admin Console**: keep **global `/admin`** only (system-level). Removed `/workspace/admin`.
- **SkyAI**: stays global (`/ai`) with FAB and omnibar.  
- **Dev/Utility**: keep `/demo`, `/test-supabase` gated by env flag.

---

## 2) Updated Flow (Mermaid)
```mermaid
flowchart TD
    A[Landing /] --> B[Auth /auth/signin]
    B --> C[Dashboard /dashboard]

    %% Global rails
    C --> O[Operations /operations]
    C --> M[Management /management]
    C --> W[Workspaces /workspace]
    C --> AI[SkyAI /ai]
    C --> AC[Account /account]
    C --> HP[Help /help]
    C --> AD[Admin /admin]

    %% Workspaces (aviation + non-aviation)
    W --> WB[Maintenance Bay /workspace/maintenance-bay]
    W --> WT[Tool Crib /workspace/tool-crib]
    W --> WQ[Quality & Audits /workspace/quality]
    W --> WH[HR Desk /workspace/hr]
    W --> WL[Logistics Desk /workspace/logistics]
    W --> WS[Supplier Portal /workspace/suppliers]
    W --> WR[Regulator Dashboard /workspace/regulator]
    W --> WD[Document Control /workspace/docs]
    W --> WRc[Records /workspace/records]
    W --> WFn[Finance Desk /workspace/finance]
    W --> WEx[Executive Workspace /workspace/executives]

    %% Maintenance Bay (WO-centric)
    WB --> WB1[My WOs /operations/work-orders]
    WB --> WB2[Create WO /operations/work-orders/new]
    WB --> WB3[WO Detail /operations/work-orders/:woId]
    WB3 --> WB3a[Tasks]
    WB3 --> WB3b[CRS/RII]
    WB3 --> WB3c[Findings]
    WB3 --> WB3d[Attachments (Quick Docs)]

    %% Tool Crib
    WT --> T1[Tooling /operations/tools]
    T1 --> T1a[Borrow /operations/tools/borrow]
    T1 --> T1b[Tool Detail /operations/tools/:toolId]

    %% Logistics (dual-use)
    WL --> L1[Parts /operations/parts]
    L1 --> L1a[Request Part /operations/parts/requests/new]

    %% Quality & Audits (no KPI duplicates)
    WQ --> Q1[Quality Dashboard /workspace/quality]
    WQ --> Q2[Open Audits /workspace/quality/audits]
    WQ --> Q3[Compliance KPIs → /management/compliance]

    %% HR Desk (merged)
    WH --> H1[My Tasks /workspace/hr/my-tasks]
    WH --> H2[Certs & Training /workspace/hr/training]
    WH --> H3[Payroll & Leave /workspace/hr/payroll]
    WH --> H4[Recruitment /workspace/hr/recruitment]

    %% Supplier Portal
    WS --> S1[Assigned Work /workspace/suppliers/assigned]
    WS --> S2[Docs & Uploads /workspace/suppliers/docs]

    %% Regulator (read-only)
    WR --> R1[Compliance KPIs → /management/compliance]
    WR --> R2[Live Audits View /workspace/regulator/audits]

    %% Document Control (unified Docs)
    WD --> D1[Doc Library /workspace/docs/library]
    WD --> D2[Change Control /workspace/docs/change-control]
    WD --> D3[Quick Docs /workspace/docs/quick]
    WD --> D4[Upload /workspace/docs/upload]

    %% Records (Retention)
    WRc --> Rc1[Retention Dashboard /workspace/records]

    %% Management (central KPIs)
    M --> MK[Operational KPIs /management/kpi]
    M --> MC[Compliance /management/compliance]

    %% Executives (no KPI clones)
    WEx --> Ex1[Open Exec View → /management/kpi?role=exec]
    WEx --> Ex2[Compliance Overview → /management/compliance?role=exec]

    %% System/Admin (global)
    AD --> A1[Tenants /admin/tenants]
    AD --> A2[Users /admin/users]
    AD --> A3[Roles /admin/roles]
    AD --> A4[Integrations /admin/integrations]
    AD --> A5[Audit Logs /admin/audit-logs]

    %% Dev/Utility
    A --> U[Demo /demo]
    A --> TS[Test Supabase /test-supabase]
```

---

## 3) Next.js Routes Structure

### Core Routes
```
/                           # Landing page
/auth/signin                # Authentication
/auth/signout               # Sign out
/dashboard                  # Main dashboard
```

### Operations Routes
```
/operations/flight-ops      # Flight operations
/operations/ground-ops      # Ground operations
/operations/supply-chain    # Supply chain management
/operations/work-orders     # Work order management
/operations/tools           # Tool management
/operations/parts           # Parts management
```

### Management Routes
```
/management/compliance      # Compliance KPIs & metrics
/management/finance         # Financial KPIs
/management/hr              # HR KPIs
/management/kpi             # Operational KPIs
```

### Workspace Routes
```
/workspace/maintenance-bay  # Maintenance workspace
/workspace/tool-crib        # Tool crib workspace
/workspace/quality-office   # Quality & audits
/workspace/regulator-dashboard # Regulator view
/workspace/hr               # HR workspace
/workspace/logistics        # Logistics workspace
/workspace/suppliers        # Supplier portal
/workspace/finance          # Finance workspace
/workspace/executives       # Executive workspace
/workspace/docs             # Document control
/workspace/docs/quick       # Quick docs upload
/workspace/records          # Records retention
```

### Global Routes
```
/ai                        # SkyAI assistant
/admin                     # Admin console
/account                   # User account
/help                      # Help & support
```

### Legacy Redirects
```
/docs/quick               → /workspace/docs/quick
/records                  → /workspace/records
```

---

## 4) Implementation Priority

### Phase 1: Core Structure (Week 1)
- [x] Create new route structure
- [x] Implement sidebar navigation
- [x] Add back navigation to dashboard
- [x] Fix sidebar collapse functionality

### Phase 2: Content & Features (Week 2)
- [ ] Implement workspace components
- [ ] Add management KPI pages
- [ ] Create operations workflows
- [ ] Set up document control system

### Phase 3: Integration & Testing (Week 3)
- [ ] Connect to Supabase backend
- [ ] Implement RLS policies
- [ ] Add role-based access control
- [ ] Performance optimization

### Phase 4: Polish & Launch (Week 4)
- [ ] UI/UX refinements
- [ ] Mobile responsiveness
- [ ] Accessibility improvements
- [ ] Final testing & deployment

---

## 5) Technical Specifications

### Frontend
- **Framework**: Next.js 15 with App Router
- **Styling**: Tailwind CSS
- **State Management**: React hooks + Context API
- **Icons**: Heroicons
- **Performance**: Lazy loading, code splitting

### Backend
- **Database**: PostgreSQL with RLS
- **API**: Supabase REST + real-time
- **Authentication**: JWT-based
- **Security**: Row-level security policies

### Architecture
- **Pattern**: Three-tier (Presentation, Business Logic, Data)
- **Scalability**: Microservices-ready
- **Compliance**: Audit-ready with full traceability
- **Performance**: Optimized for low-bandwidth operations

---

## 6) Success Metrics

### User Experience
- [ ] Navigation is intuitive and logical
- [ ] No duplicate functionality across workspaces
- [ ] Consistent back navigation to dashboard
- [ ] Responsive design on all devices

### Performance
- [ ] Page load times under 2 seconds
- [ ] Smooth sidebar collapse/expand
- [ ] Efficient data loading and caching
- [ ] Optimized bundle sizes

### Technical
- [ ] Clean, maintainable code structure
- [ ] Proper TypeScript typing
- [ ] Comprehensive error handling
- [ ] Security best practices implemented

---

**Status**: ✅ Phase 1 Complete - Core structure implemented  
**Next**: 🚧 Phase 2 - Content & Features development  
**Timeline**: On track for 25-minute timebox completion

