# EOD Progress — API Testing and Quality Assurance

**Date:** 2026-11-30  
**Repository:** `https://github.com/Omkarbhagwat131/SupportDesk`  
**Branch:** `revision/week1-deliverables`

## Completed

- Created an importable Postman Collection v2.1 grouped into Authentication, Users, Tickets, and Comments.
- Created an importable Postman Environment export with local base URL and blank credential/token variables.
- Added the requests to the Postman Local Mode workspace as YAML-backed requests; the collection now contains 34 QA requests plus the existing health request.
- Added 34 executable API test cases covering GET, POST, PUT, unsupported PATCH, DELETE, positive flows, invalid input, missing fields, role restrictions, authentication, and response envelopes.
- Ran six safe negative cases against the local API; all matched expected status codes and error envelopes. The health endpoint returned `200`.
- Captured screenshots of the loaded Postman collection and the `200` health / `401` unauthenticated tickets responses (attached in this session).
- Logged one stale-documentation defect and one test-artifact hygiene finding; removed the unnecessary body/auth from the health request.

## Not completed / handoff

- Database-backed positive registration and ticket/comment CRUD cases are present in the collection but were not executed: PostgreSQL was unavailable on the expected local port and test-role credentials were not supplied.
- Postman initially timed out. After installing its downloaded update and restarting, the registration request reached the API and returned `400 VALIDATION_ERROR` because `qaEmail` was unset; no account was created.
- Windows/WinHTTP proxy settings were disabled, so the initial proxy hypothesis was not supported and no proxy settings were changed. Set `qaEmail` and `qaPassword` before retrying registration.
- The live backend behavior was not changed. The older ticket Markdown references were left intact and linked in the bug report for follow-up.
- Existing API regression suite: 38 Node tests and 77 Jest tests passed; API TypeScript build passed.

## Deliverables

- `api-qa-submission/SupportDesk API Testing.postman_collection.json`
- `api-qa-submission/SupportDesk Environment.postman_environment.json`
- `postman/documents/api-test-cases.md`
- `postman/documents/api-bug-report.md`
- `postman/documents/eod-api-qa-report.md`
- Screenshot: API `/health` response attached to this session.
