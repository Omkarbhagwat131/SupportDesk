# SupportDesk API Test Cases

**Document refreshed:** 2026-12-01  
**Base URL:** `{{baseUrl}}` (default: `http://localhost:3000`)  
**Contract source:** `apps/api/openapi.json` and current API routes  
**Postman collection:** `api-qa-submission/SupportDesk API Testing.postman_collection.json`  
**Postman environment:** `api-qa-submission/SupportDesk Environment.postman_environment.json`

## Run setup

1. Start the API and local PostgreSQL database; ensure migrations are applied.
2. Import the collection and environment into Postman and select the SupportDesk environment.
3. Set `baseUrl`, and a test-only `qaPassword` of at least 12 characters. TC-AUTH-01 generates a unique `qaEmail` for each run.
4. Provide test-only `agentEmail`/`agentPassword` and `adminEmail`/`adminPassword` credentials for pre-provisioned staff users. TC-AUTH-10 and TC-AUTH-11 log in and save the role tokens for later requests.
5. Run registration before login; save the returned customer token as `customerToken`. Create a ticket before its read-back, update, comment, or deletion tests.
6. Use disposable test data. Ticket deletion is irreversible. The API does not expose a customer deletion endpoint.

The exported collection currently has **37 requests**: 11 Authentication, 3 Users, 15 Tickets, 7 Comments, and 1 health check. It contains 91 assertions. The API also exposes AI reply and categorization endpoints; their recommended coverage is listed separately because those cases are not in the current exported collection.

## Response checks

Standard JSON responses use `{ "data": ..., "error": ..., "meta": ... }`. For success, assert the expected 2xx status and `error: null`. For JSON errors, assert the expected status, `data: null`, a non-empty `error.code` and `error.message`. `GET /health` is public and returns `200`.

| Status | Typical use |
|---|---|
| `200` | Successful read, login, update, deletion, or password-flow response |
| `201` | Successful registration, ticket creation, or comment creation |
| `400` | Invalid/missing request values |
| `401` | Missing/invalid token or invalid credentials |
| `403` | Authenticated role is not permitted |
| `404` | Missing/inaccessible resource or unsupported route |
| `409` | Duplicate registration email |
| `422` | AI endpoint has no usable ticket context |
| `429` | Rate limit reached |
| `502` / `503` | AI provider error / AI feature not configured |

## Authentication

| ID | Request and scenario | Expected result |
|---|---|---|
| TC-AUTH-01 | `POST /api/auth/register` with valid name, unique `qaEmail`, and valid password | `201`; safe CUSTOMER profile returned; no password hash |
| TC-AUTH-02 | Repeat registration with the same email | `409`; duplicate-email error |
| TC-AUTH-03 | Register with invalid email, blank name, and short password | `400`; validation envelope |
| TC-AUTH-04 | Register without `password` | `400`; validation envelope |
| TC-AUTH-05 | `POST /api/auth/login` with TC-AUTH-01 credentials | `200`; save returned bearer token as `customerToken`; no password hash |
| TC-AUTH-06 | Login with invalid email or empty password | `400`; validation envelope |
| TC-AUTH-07 | Login with valid email and wrong password | `401`; generic invalid-credentials response |
| TC-AUTH-08 | `POST /api/auth/reset-password` with malformed token/payload | `400`; validation envelope |
| TC-AUTH-09 | `POST /api/auth/forgot-password` for a syntactically valid unknown email | `200`; generic response does not disclose account existence |
| TC-AUTH-10 | Login with pre-provisioned agent credentials | `200`; save returned bearer token as `agentToken` |
| TC-AUTH-11 | Login with pre-provisioned admin credentials | `200`; save returned bearer token as `adminToken` |

## Users

| ID | Request and scenario | Expected result |
|---|---|---|
| TC-USR-01 | `GET /api/users/agents` with `adminToken` | `200`; safe agent records, no secret fields |
| TC-USR-02 | Same request without bearer token | `401`; unauthorized envelope |
| TC-USR-03 | Same request with `customerToken` | `403`; forbidden envelope |

## Tickets

| ID | Request and scenario | Expected result |
|---|---|---|
| TC-TKT-01 | `GET /api/tickets` as customer with valid page/filter parameters | `200`; only own tickets and pagination metadata |
| TC-TKT-02 | List tickets without bearer token | `401`; unauthorized envelope |
| TC-TKT-03 | List tickets with `limit=101` | `400`; validation envelope |
| TC-TKT-04 | `POST /api/tickets` as customer with valid subject, requester email, and description | `201`; save `data.id` as `ticketId`; requester identity is scoped to authenticated customer |
| TC-TKT-05 | Create ticket without description | `400`; validation envelope |
| TC-TKT-06 | Create ticket with unsupported priority | `400`; validation envelope |
| TC-TKT-07 | `GET /api/tickets/{{ticketId}}` after TC-TKT-04 | `200`; created ticket persists and fields match |
| TC-TKT-08 | Get a non-existent ticket as an authenticated user | `404`; not-found envelope |
| TC-TKT-09 | `PUT /api/tickets/{{ticketId}}` with valid status as agent | `200`; updated field persists on read-back |
| TC-TKT-10 | Update ticket with empty JSON object as agent | `400`; validation envelope |
| TC-TKT-11 | Update ticket as customer | `403`; forbidden envelope |
| TC-TKT-12 | `DELETE /api/tickets/{{deleteTicketId}}` as agent | `200`; standard success envelope with `data: null` |
| TC-TKT-13 | Delete non-existent ticket as agent | `404`; not-found envelope |
| TC-TKT-14 | `PATCH /api/tickets/{{ticketId}}` | `404`; no PATCH route is implemented |
| TC-TKT-15 | Create a separate disposable ticket for TC-TKT-12 | `201`; save its ID as `deleteTicketId` |

## Comments

| ID | Request and scenario | Expected result |
|---|---|---|
| TC-CMT-01 | `GET /api/tickets/{{ticketId}}/comments` as customer | `200`; public comments for own ticket only |
| TC-CMT-02 | List comments without bearer token | `401`; unauthorized envelope |
| TC-CMT-03 | Create non-empty public comment as customer | `201`; author derived from token; save comment ID |
| TC-CMT-04 | Create comment with blank body | `400`; validation envelope |
| TC-CMT-05 | Create internal comment as customer | `403`; forbidden envelope |
| TC-CMT-06 | Include an unrecognized `authorId` in comment JSON | `400`; strict request validation rejects forged author |
| TC-CMT-07 | Read comments after TC-CMT-03 | `200`; created comment is present |

## Additional API coverage not in the exported collection

These routes are implemented and documented in the OpenAPI contract. Add them to the collection if AI API coverage is required. AI-backed success tests may incur provider usage; use a test account/key and avoid real customer data.

| Suggested ID | Request and scenario | Expected result |
|---|---|---|
| TC-AI-01 | `POST /api/tickets/{{ticketId}}/suggest-reply` as agent with a ticket containing context | `200`; `text/event-stream` includes delta and terminal event; draft is not sent automatically |
| TC-AI-02 | Suggest reply without bearer token | `401`; unauthorized |
| TC-AI-03 | Suggest reply as customer | `403`; forbidden |
| TC-AI-04 | Suggest reply for missing ticket | `404`; not found |
| TC-AI-05 | `POST /api/tickets/{{ticketId}}/categorize` as agent or admin | `200`; schema-valid category and priority suggestion; ticket remains unchanged |
| TC-AI-06 | Categorize without bearer token | `401`; unauthorized |
| TC-AI-07 | Categorize as customer | `403`; forbidden |
| TC-AI-08 | Categorize a ticket with no usable subject/description | `422`; empty-context response |
| TC-AI-09 | Exercise provider failure/configuration cases in an isolated environment | `502` provider/output failure or `503` feature not configured, per OpenAPI |

## Execution evidence and status

The collection was run with Newman against the isolated `supportdesk_test` PostgreSQL database. The Newman run used temporary customer, agent, and admin test identities; their passwords and bearer tokens were not saved in the exported environment or report.

| Verification | Result | Evidence |
|---|---|---|
| API Node tests | PASS: 38 tests | `npm test --prefix apps/api` |
| API Jest tests | PASS: 77 tests | `npm test --prefix apps/api` |
| API integration tests | PASS: 11 tests | `npm run test:integration --prefix apps/api` against Docker PostgreSQL |
| Postman/Newman collection | PASS: 37 requests, 91 assertions, 0 failures | [api-test-report.html](../reports/api-test-report.html); full run against isolated PostgreSQL |

The exported Postman environment intentionally contains blank credential/token values. For a full rerun, provide `qaPassword` and test-only agent/admin credentials for pre-provisioned staff users. The report has been checked for and sanitized of transient bearer tokens and passwords.

For the full environment, startup, frontend, and browser validation summary, see [runtime-validation-report.md](../../runtime-validation-report.md).
