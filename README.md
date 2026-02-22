# remini-me

Unofficial TypeScript SDK and CLI for the [Remini.me](https://www.remini.me) childcare platform.

> **Disclaimer:** This is not affiliated with or endorsed by Remini.me. The API was reverse-engineered from the web app and may change without notice.

## Install

```bash
pnpm add remini-me
```

Requires Node 18+. Zero runtime dependencies.

## SDK

```ts
import { ReminiClient } from "remini-me";

const client = new ReminiClient();

await client.auth.login({ email: "you@example.com", password: "..." });

const data = await client.profiles.getActiveUserChildren();
console.log(data.children);
```

### Configuration

```ts
const client = new ReminiClient({
  fetch: customFetch,     // default: globalThis.fetch
  timeout: 30_000,        // request timeout in ms (default: 45000)
  languageId: "1",        // 1 = English
  baseUrl: "https://...", // override API endpoint
});
```

### Sub-clients

| Sub-client | Methods |
|---|---|
| `auth` | `login`, `signup`\*, `resetPassword`\*, `changePassword`\*, `checkSession`\*, `logout` |
| `profiles` | `getProfile`, `getDetails`, `update`\*, `getActiveUserChildren`, `getParameters`, `updateSeenIntro`\* |
| `children` | `getProfile`, `create`\*, `edit`\*, `remove`\*, `getExtendedInfo`\*\*, `editExtendedInfo`\*, `copyToClass`\*, `switchClass`\*, `sendMailToParent`\*, `addEditContact`\*, `deleteContact`\*, `addEditImmunization`\*, `deleteImmunization`\* |
| `classrooms` | `getAll`, `create`\*, `edit`\*, `getProfile`\*, `getTeacherFramePeriods`\*, `getFrameProfileForChild`\*, `fetchAllProfiles`\*, `getFramesTags`\*, `getAllParents`\*, `openNewFrameYear`\*, `removeFramePeriod`\* |
| `feed` | `getFeed`, `getTags`, `editPost`\*, `deletePost`\*, `getEntities`\*, `addTagToEntities`\*, `deleteAlbumFromEntities`\* |
| `messages` | `getConversations`, `getMessages`, `send`\*, `openConversation`\*, `getNewMessages`, `pollNewMessages` |
| `attendance` | `getAttendance`\*\*, `checkTeacherCode`\*, `checkParentCode`\*, `kioskReport`\* |
| `calendar` | `getEvents`, `addEvent`\*, `editEvent`\*, `removeEvent`\* |
| `notifications` | `getNotifications`, `markSeen`\*, `pushNotificationReceived`\*, `getShowMessage`\* |

\* Untested against the real API. Function names and params are verified against the web app source but have not been E2E tested.

\*\* Known issues:
- `children.getExtendedInfo` — appears to be teacher-only; returns an error for parent accounts
- `attendance.getAttendance` — returns 504 Gateway Timeout for parent accounts; likely teacher-only

### Session Management

Session state is held in memory. After login, credentials are injected into every request automatically.

```ts
client.isAuthenticated; // boolean

// Persist session externally
const unsub = client.onSessionChange((session) => {
  fs.writeFileSync("session.json", JSON.stringify(session));
});

client.auth.logout();
```

### Message Polling

```ts
const ac = new AbortController();

for await (const messages of client.messages.pollNewMessages(ac.signal)) {
  console.log(messages);
}

ac.abort(); // stop polling
```

### Error Handling

```ts
import { AuthError, SessionExpiredError, HttpError, TimeoutError } from "remini-me";

try {
  await client.auth.login({ email, password });
} catch (err) {
  if (err instanceof AuthError) {
    // code 10 = email not found, 11 = wrong password
  } else if (err instanceof SessionExpiredError) {
    // codes 98/99 — re-authenticate
  }
}
```

## CLI

Included for manual testing. All output is JSON — pipe to `jq` for formatting.

### Setup

```bash
pnpm build
node dist/cli.js --help

# Or link globally
pnpm link --global
remini --help
```

### Authentication

```bash
# Login (saves session to ~/.remini/session.json)
remini login --email you@example.com --password secret

# Or via env vars / .env file
REMINI_EMAIL=you@example.com REMINI_PASSWORD=secret remini login

remini whoami       # show session
remini logout       # clear session
```

### Commands

```bash
# Profiles
remini profiles get <userId>
remini profiles details <userId>
remini profiles children
remini profiles params

# Children
remini children get <childId>
remini children info <childId>                    # teacher-only, may fail
remini children create --parent <id> --first <name> --last <name> --gender <boy|girl> --birthdate <YYYY-MM-DD>
remini children remove <childId>

# Classrooms
remini classrooms list
remini classrooms get <frameId>
remini classrooms parents <frameId>

# Feed
remini feed list [--user <id>] [--type <0|1>] [--page <n>] [--count <n>]
remini feed tags --entities <id1,id2> [--type <adult|frame>]
remini feed delete <postId> --adult <adultId>

# Messages
remini messages conversations
remini messages list <conversationId>
remini messages send <conversationId> --text "hello"
remini messages poll [--interval <ms>]

# Attendance
remini attendance get <frameId> [--date <YYYY-MM-DD>]  # teacher-only, may 504

# Calendar
remini calendar events [--frame <frameId>]
remini calendar add --title "Field trip" --start 2026-03-01 --end 2026-03-01
remini calendar remove <eventId>

# Notifications
remini notifications list
remini notifications mark-seen --user <userId> --ids <id1,id2>
```

### Debug Mode

```bash
REMINI_DEBUG=1 remini profiles children
```

Prints request/response details to stderr.

## Development

```bash
pnpm install
pnpm test              # run all tests
pnpm vitest run tests/unit/session.test.ts  # single file
pnpm build             # produce dist/
make validate          # lint + typecheck + test
```

## License

MIT
