# SupportDesk API QA Bug Report

**Date:** 2026-11-30  
**Repository:** `Omkarbhagwat131/SupportDesk`, branch `revision/week1-deliverables`  
**Scope:** API contract and Postman test setup. No backend source changes were made.

## QA-001 — Existing ticket API documentation disagrees with the current API contract

- **Severity:** P2 (misleading API usage and test expectations)
- **Type:** Documentation defect
- **Evidence:** `postman/documents/SupportDesk API Reference.md` and `postman/documents/tickets-api-runs.md` describe ticket responses as raw objects/arrays, omit authentication from some CRUD examples, and describe DELETE as `204 No Content`. The current `apps/api/openapi.json`, route middleware, and local API responses use the `{data,error,meta}` envelope, require bearer auth for ticket routes, and specify/implement DELETE as `200` with a null `data` value.
- **Impact:** Clients and QA checks based on those older notes can send unauthorized requests or assert the wrong response shape/status.
- **Recommendation:** Treat `apps/api/openapi.json` as authoritative and refresh the older Markdown examples to match it.
- **Backend defect confirmed:** No. This pass verified the current envelope and auth responses; positive database-backed CRUD was not executable here.

## QA-002 — A public health request contained unrelated credential-like request data

- **Severity:** P2 (conditional on the value being a live credential)
- **Type:** Test artifact hygiene / potential secret exposure
- **Evidence:** The pre-existing Postman GET `/health` request included a JSON body with account-like data, although the health endpoint needs no body or authentication.
- **Action taken:** Removed the unnecessary request body and bearer auth from the local Postman request; no value is reproduced in this report.
- **Recommendation:** If the removed value was a real password, rotate it and check local Git history/remote exposure before sharing the collection. The file was untracked at inspection; no public exposure was established.

## Test environment limitation (not an API defect)

The backend health endpoint and safe negative API cases responded successfully. PostgreSQL was not listening on the expected local port, and no test-role tokens were provided. Postman initially timed out; after its downloaded update was installed and the app restarted, the registration request reached the API and returned `400 VALIDATION_ERROR` because `qaEmail` was empty. No account was created. Windows and WinHTTP proxy settings are disabled, so the earlier proxy hypothesis was not supported. Positive database-backed registration and ticket/comment CRUD remain unverified. Set valid test email/password values and rerun against an isolated database with customer, agent, and admin credentials.
