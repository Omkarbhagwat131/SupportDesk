# Runtime Validation Report

**Generated**: 2026-12-01T10:13:42+05:30
**Target**: C:\coding\QLOAX\supportDesk

## Summary

| Step | Status | Exit Code | Details |
|------|--------|-----------|---------|
| Environment | PASS | n/a | Docker daemon responsive; Node.js v24.20.0 available |
| Startup | PASS | n/a | API health endpoint `/health` available; Vite frontend available on port 5173 |
| API Unit Tests | PASS | 0 | 38 Node tests + 77 Jest tests passed |
| Frontend Unit Tests | PASS | 0 | 14 Vitest files and 34 tests passed |
| API Integration Tests | PASS | 0 | 11 tests passed against Docker PostgreSQL test database |
| API Build | PASS | 0 | TypeScript build completed |
| Frontend Build | PASS | 0 | TypeScript build and Vite production build completed |
| Frontend Lint | PASS | 0 | oxlint completed |
| E2E Browser Tests | PASS | 0 | 3 Playwright Chromium flows passed |

**Overall**: PASS

## Environment Verdict

```text
environment:
  docker: AVAILABLE — docker info succeeded; PostgreSQL development and test containers started
  node: AVAILABLE — v24.20.0
  playwright: AVAILABLE — npx playwright install --with-deps chromium completed successfully
  infra-tier: PRIMARY(Docker-based) — PostgreSQL 16 via Docker Compose
  browser-tier: PRIMARY(Playwright) — Chromium headless through @playwright/test
startup: PASS — API npm start + Vite dev server, health/readiness and frontend URLs reachable
integration: PASS — exit_code: 0, passed: 11, failed: 0, skipped: 0, scope: Docker PostgreSQL API integration suite
e2e: PASS — exit_code: 0, passed: 3, failed: 0, flows tested: invalid login, customer registration, customer ticket create/read-back
overall: PASS — all attempted capability tiers passed
```

## Legacy Test Migration

No legacy Playwright suite or user-provided browser suite was present. Three new runnable Playwright journeys were added:

| Test file | Journey |
|-----------|---------|
| `apps/web/e2e/auth-failure.spec.ts` | Authentication failure |
| `apps/web/e2e/customer-registration.spec.ts` | Customer setup |
| `apps/web/e2e/ticket-workflow.spec.ts` | Registration, login, ticket creation, and persisted read-back |

## Test Evidence

- API Node test command: `npm test --prefix apps/api`
- Frontend unit test command: `npm test --prefix apps/web`
- API integration command: `npm run test:integration --prefix apps/api`
- API build command: `npm run build --prefix apps/api`
- Frontend build command: `npm run build --prefix apps/web`
- Frontend lint command: `npm run lint --prefix apps/web`
- Playwright command: `npm run test:e2e --prefix apps/web`
- Playwright report: `apps/web/playwright-report/index.html`
- Playwright traces: `apps/web/test-results/`

## Issues Found

| # | Severity | Description | Resolution |
|---|----------|-------------|------------|
| 1 | Test | Initial password locators matched both the input and visibility button | Test locators now target `#login-password` directly |
| 2 | Test | Initial authentication assertion expected "invalid" but the UI returns "Email or password is incorrect." | Assertion updated to the exact stable UI response |

No application production-code defects or unresolved test failures remain.
