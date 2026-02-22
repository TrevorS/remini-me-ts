# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

Unofficial TypeScript SDK for the Remini.me childcare platform. There is no public API — this wraps a reverse-engineered web API (single PHP endpoint, URL-encoded POST requests with bracket-notation params).

## Commands

```bash
make validate       # lint + typecheck + test (run before commits)
pnpm test           # run all tests
pnpm vitest run tests/unit/session.test.ts   # run a single test file
pnpm vitest -t "calls loginWithEmail"        # run tests matching a name
pnpm build          # produce dist/ (ESM, CJS, .d.ts)
pnpm lint           # biome check
pnpm lint:fix       # biome check --write
pnpm typecheck      # tsc --noEmit
```

## Architecture

All API calls POST to `https://www.remini.me/indexWebWebWeb.php` with a `functionName` field and `params[key]=value` bracket-notation body. The SDK has three core layers:

- **Transport** (`src/transport.ts`) — HTTP layer. Builds the URL-encoded body, injects session credentials (`activeUserId`, `rsid`, `languageId`) into every request, handles timeouts via AbortController, and maps API error codes to typed exceptions.
- **Session** (`src/session.ts`) — In-memory auth state. Holds `activeUserId`, `rsid`, `languageId`. Emits change events via observer pattern. Returns defensive copies to prevent mutation.
- **ReminiClient** (`src/client.ts`) — Top-level entry point. Composes Session + Transport + 9 domain sub-clients. Accepts injected `fetch` for testability.

### Sub-Clients (`src/clients/`)

Nine thin wrappers around `transport.request()`, one per domain: auth, profiles, children, classrooms, feed, messages, attendance, calendar, notifications. Each receives Transport via constructor. AuthClient also receives Session to mutate state on login/logout.

### Key Utilities

- `src/utils/params.ts` — Serializes nested objects/arrays into `params[key][subkey]=value` URL-encoded format (the API's expected encoding).
- `src/utils/polling.ts` — Returns an `AsyncIterable` for long-polling patterns (e.g., new messages). Supports `AbortSignal` for cancellation.

### Error Hierarchy (`src/errors.ts`)

`ReminiError` base class with subclasses mapped from API error codes: `AuthError` (codes 10/11), `SessionExpiredError` (codes 98/99), `TimeoutError`, `HttpError`, `UntestedMethodError`.

### Strict Mode & Method Guards

`ReminiConfig.strict` (default `true`) controls whether untested/broken methods are callable. Transport exposes `guard(method, status)` which sub-clients call at the top of guarded methods. Two categories:

- `"untested"` — function name verified against source, never E2E tested
- `"broken"` — E2E tested and known to fail (teacher-only, 504, etc.)

In strict mode, calling a guarded method throws `UntestedMethodError`. Pass `{ strict: false }` to allow all calls. The CLI always uses `strict: false`.

## CLI

`src/cli.ts` builds to `dist/cli.js` — a CLI for manually testing SDK methods. Uses **citty** (UnJS) for command routing and **dotenv** for `.env` loading.

```bash
node dist/cli.js --help              # show all commands
node dist/cli.js login               # authenticate (reads REMINI_EMAIL/REMINI_PASSWORD from .env)
node dist/cli.js whoami              # show saved session
node dist/cli.js profiles children   # list children (requires login)
REMINI_DEBUG=1 node dist/cli.js ...  # enable request/response logging
```

Session persists to `~/.remini/session.json` after login. Output is JSON to stdout, errors to stderr.

## API Quirks (Discovered via Browser Interception)

- **Login function name is `"login"`** (not `"loginWithEmail"`) and requires a `token` param equal to the password
- **Login response shape differs**: user data is at `response.user` (not `response.details`), and the rsid field is `user.rsId` (capital I)
- **User-Agent required**: API returns 403 without a browser-like User-Agent header
- **Function names may differ from SDK**: The SDK's function names were guessed during reverse engineering. Verified names from the real web app include `login`, `getAllChildrenForTeacher`, `getAdultShowMessage`, `getNotificationsOfAdult`. Other SDK function names need verification.
- **Transport has `requestFull()`**: Returns the entire response body (not just `details`), needed for endpoints like login where data lives at the top level

## Testing Conventions

- Unit tests in `tests/unit/`, integration tests in `tests/integration/`
- `tests/helpers/mock-transport.ts` provides `createMockTransport()` and `asTransport()` for sub-client tests. The mock includes a no-op `guard` so guarded methods don't throw in tests.
- Sub-client tests verify that the correct `functionName` and params are passed to `transport.request()`
- Transport tests use a mock `fetch` to verify request encoding and error handling

## Constraints

- SDK has zero runtime dependencies — only platform APIs (fetch, AbortController). CLI adds dotenv + citty.
- Node >=18, pnpm only
- Full strict TypeScript (including `noUncheckedIndexedAccess`)
- Biome for formatting (tab indentation) and linting
- API typos are preserved in wire format (e.g., `pushNotificationRecieved`) with correct spelling in SDK method names
- Transport `params` type is `object` (not `Record<string, unknown>`) so typed interfaces pass without casting at call sites
