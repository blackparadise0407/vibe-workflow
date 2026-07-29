# Workflow Optimization Personal App Plan

## 1. Product Goal

Build a single-user workflow optimization app that helps one person capture work, decide what matters today, execute focused work sessions, and receive Telegram reminders. The app should be deployable to Vercel with minimal or no hosting cost, use Google sign-in, and store the app's JSON state in the user's Google Drive instead of a traditional database.

The core promise is:

> Help me choose the right work and actually get it done today, while keeping my data portable in my own Google Drive.

## 2. MVP Feature Scope

### 2.1 Task Capture and Prioritization

This is the foundation of the app. It gives the user a single trusted place to capture work, errands, reminders, ideas, and obligations.

MVP capabilities:

- Create a task quickly.
- Edit a task.
- Delete a task.
- Mark a task complete.
- Assign priority: high, medium, or low.
- Assign optional category or tag.
- Assign optional due date.
- Assign optional planned date.
- View active tasks, completed tasks, due tasks, and backlog tasks.

How it helps:

- Reduces mental clutter by moving tasks out of memory and into a system.
- Prevents important tasks from being forgotten.
- Makes it easier to choose the next important action.
- Provides the data foundation for daily planning, focus sessions, and Telegram commands.

### 2.2 Daily Planning Dashboard

This is the main execution screen. It shows only what matters today instead of showing the entire backlog.

MVP capabilities:

- Show today's planned tasks.
- Select up to three top priorities for the day.
- Add backlog tasks to today.
- Remove tasks from today.
- Carry over unfinished tasks from previous days.
- Show daily completion count.
- Show due-today and overdue tasks.

How it helps:

- Gives the day a clear structure.
- Reduces decision fatigue by pre-selecting what to work on.
- Prevents overloading the day with too many tasks.
- Makes progress visible throughout the day.
- Separates today's execution list from the larger backlog.

### 2.3 Focus Mode and Pomodoro Sessions

This feature turns plans into action by letting the user start timed work sessions tied to specific tasks.

MVP capabilities:

- Start a focus session from a task.
- Choose timer length, such as 15, 25, 45, or 60 minutes.
- Pause, resume, and finish a session.
- Save completed focus sessions.
- Track focused minutes per task.
- Capture distraction notes during a session.
- Mark the linked task complete after a session.

How it helps:

- Makes large tasks easier to start.
- Reduces multitasking by committing to one task for a defined time.
- Builds execution momentum.
- Makes actual effort visible, not just completed tasks.
- Creates lightweight data for later analytics.

## 3. Architecture Decision

The app should use a serverless-friendly architecture:

```txt
Browser
  ├── Next.js UI
  ├── Google sign-in session
  ├── Local optimistic state/cache
  └── Calls Next.js API routes

Vercel / Next.js
  ├── App Router pages
  ├── API route handlers
  ├── Google OAuth integration
  ├── Google Drive JSON storage adapter
  ├── Telegram webhook endpoint
  └── Telegram sender utility

Google Drive
  └── App JSON file in appDataFolder or app-created Drive file

Telegram
  ├── Bot sends reminders to user
  └── User sends commands to bot
```

Next.js on Vercel should not be treated as persistent storage. Vercel functions should be used as stateless compute that read and write the JSON state from Google Drive.


## 4. Detailed MVP Technical Plan

The MVP release should ship the first three features only:

1. Task Capture and Prioritization.
2. Daily Planning Dashboard.
3. Focus Mode and Pomodoro Sessions.

Google login, Google Drive JSON sync, and basic Telegram plumbing are enabling infrastructure for those features, but the product-facing MVP remains focused on the three-feature workflow loop:

```txt
Capture tasks → Plan today → Execute with focus
```

### 4.1 Recommended MVP Stack

Use a small, conventional Next.js stack that is easy to maintain and deploy on Vercel:

- **Framework:** Next.js App Router with TypeScript.
- **Runtime:** Node.js runtime for API routes that call Google Drive and Telegram APIs.
- **Authentication:** Auth.js / NextAuth with Google OAuth.
- **Storage:** Google Drive API with one JSON state file in `appDataFolder`.
- **Validation:** Zod schemas for request payloads and stored app state.
- **Styling:** Tailwind CSS or CSS Modules; choose one and avoid mixing styling systems.
- **State management:** React hooks plus small feature-specific client stores only when needed.
- **Testing:** Unit tests for domain services and route-level tests for API handlers.
- **Deployment:** Vercel Hobby with environment variables configured in the Vercel dashboard.

### 4.2 Source Design Principles

The codebase should be intuitive, reusable, and boring in the best way. Every module should have one clear reason to exist.

#### SOLID

- **Single Responsibility:** UI components render UI, services contain business logic, repositories handle persistence, and API routes orchestrate request/response flow.
- **Open/Closed:** Add new task commands, Telegram commands, or storage adapters by adding new modules rather than rewriting existing core logic.
- **Liskov Substitution:** Storage implementations should satisfy the same `StateRepository` contract so a future SQLite or local-file adapter can replace Google Drive without changing feature services.
- **Interface Segregation:** Keep interfaces small, such as `readState`, `writeState`, and `mutateState`, instead of one oversized app service.
- **Dependency Inversion:** Feature services should depend on repository interfaces, not directly on Google Drive fetch calls.

#### KISS

- Use one JSON state file for MVP.
- Avoid Redux, event sourcing, complex queues, or plugin architecture until there is real need.
- Keep Telegram commands simple and text-based.
- Prefer explicit functions over generic abstractions.
- Prefer simple server mutations over complex client-side synchronization.

#### DRY

- Define task, daily plan, focus session, and app state schemas once.
- Reuse the same domain services from web API routes and Telegram command handlers.
- Centralize date formatting and timezone helpers.
- Centralize Google Drive read/write behavior in one repository.
- Centralize auth checks in one server helper.

### 4.3 Layered Architecture

Use a light layered architecture so each part of the app has a clear job:

```txt
app/ routes and pages
  ↓
feature UI components
  ↓
server actions or API handlers
  ↓
feature services / use cases
  ↓
state repository interface
  ↓
Google Drive repository implementation
```

Layer responsibilities:

- **Pages:** Load route-level data and compose feature components.
- **Components:** Render forms, lists, dashboard cards, and timers.
- **API handlers:** Authenticate the user, validate input, call a use case, return JSON.
- **Use cases:** Implement task, daily plan, focus, Telegram, and reminder behavior.
- **Repository:** Load and save the full app state from Google Drive.
- **Domain schemas:** Validate state shape and provide shared types.

### 4.4 Proposed MVP Source Layout

```txt
app/
  (app)/
    layout.tsx
    page.tsx
    tasks/page.tsx
    today/page.tsx
    focus/page.tsx
    settings/page.tsx
  api/
    auth/[...nextauth]/route.ts
    state/route.ts
    tasks/route.ts
    today/route.ts
    focus-sessions/route.ts
    telegram/webhook/route.ts
    cron/reminders/route.ts

components/
  layout/app-shell.tsx
  tasks/task-form.tsx
  tasks/task-list.tsx
  tasks/task-card.tsx
  today/daily-dashboard.tsx
  today/top-priorities.tsx
  focus/focus-timer.tsx
  focus/distraction-notes.tsx
  settings/export-import-panel.tsx

features/
  tasks/task-service.ts
  tasks/task-selectors.ts
  today/today-service.ts
  today/today-selectors.ts
  focus/focus-service.ts
  focus/focus-selectors.ts
  telegram/telegram-command-router.ts
  telegram/commands/*.ts
  reminders/reminder-service.ts

lib/
  auth/require-user.ts
  auth/auth-options.ts
  drive/google-drive-client.ts
  storage/state-repository.ts
  storage/google-drive-state-repository.ts
  storage/state-mutations.ts
  telegram/telegram-client.ts
  time/date-utils.ts
  env.ts

types/
  app-state.ts
  task.ts
  daily-plan.ts
  focus-session.ts
```

### 4.5 Core Interfaces

The storage boundary should be defined by a small interface:

```ts
export type StateRepository = {
  readState(userId: string): Promise<AppState>;
  writeState(userId: string, state: AppState): Promise<AppState>;
};
```

Feature services should receive the repository as a dependency:

```ts
export async function createTask(
  repository: StateRepository,
  userId: string,
  input: CreateTaskInput,
): Promise<AppState> {
  const state = await repository.readState(userId);
  const nextState = addTaskMutation(state, input);
  return repository.writeState(userId, nextState);
}
```

This keeps business logic reusable across:

- Web task API routes.
- Telegram `/add` command.
- Future server actions.
- Future storage adapters.

### 4.6 MVP API Routes

#### State

- `GET /api/state`: return the full app state after authentication.
- `PUT /api/state`: replace state during JSON import after validation.

#### Tasks

- `POST /api/tasks`: create a task.
- `PATCH /api/tasks/:id`: update task fields.
- `DELETE /api/tasks/:id`: delete a task.
- `POST /api/tasks/:id/complete`: mark a task complete.

#### Today

- `GET /api/today`: return today's dashboard data.
- `POST /api/today/tasks`: add a task to today.
- `DELETE /api/today/tasks/:id`: remove a task from today.
- `PUT /api/today/top-priorities`: set up to three top priority task IDs.
- `POST /api/today/carry-over`: move unfinished tasks into today's plan.

#### Focus

- `POST /api/focus-sessions`: start a focus session.
- `PATCH /api/focus-sessions/:id`: pause, resume, or finish a session.
- `POST /api/focus-sessions/:id/distractions`: append a distraction note.

#### Telegram

- `POST /api/telegram/webhook`: receive Telegram updates and route commands.

### 4.7 Feature Implementation Details

#### Feature 1: Task Capture and Prioritization

Implementation units:

- `features/tasks/task-service.ts` owns create, update, delete, complete, and restore use cases.
- `features/tasks/task-selectors.ts` owns derived task views such as active tasks, completed tasks, overdue tasks, and tasks planned for a date.
- `components/tasks/task-form.tsx` owns task input only and should not know how Google Drive persistence works.
- `components/tasks/task-list.tsx` renders lists using callbacks passed from the page or container.
- `app/api/tasks/route.ts` validates requests and delegates to `task-service.ts`.

Acceptance criteria:

- Creating a task writes to Google Drive and returns the updated app state.
- Editing task title, priority, category, due date, and planned date works without page refresh.
- Completing a task records `completedAt` and updates `updatedAt`.
- Deleting a task removes it from task lists and daily plans.
- Task logic is reusable by both web routes and Telegram commands.

#### Feature 2: Daily Planning Dashboard

Implementation units:

- `features/today/today-service.ts` owns daily plan mutations.
- `features/today/today-selectors.ts` builds dashboard view models from raw app state.
- `components/today/daily-dashboard.tsx` composes today's tasks, top priorities, overdue tasks, and completion progress.
- `components/today/top-priorities.tsx` manages the top-three selection UI only.
- `app/api/today/route.ts` returns the computed dashboard payload.

Acceptance criteria:

- Today's plan is created automatically if missing.
- User can add tasks to today from the backlog.
- User can remove tasks from today without deleting them.
- User can choose no more than three top priorities.
- Overdue and due-today tasks are visible.
- Unfinished tasks can be carried over into today.

#### Feature 3: Focus Mode and Pomodoro Sessions

Implementation units:

- `features/focus/focus-service.ts` owns start, pause, resume, finish, cancel, and distraction-note use cases.
- `features/focus/focus-selectors.ts` computes active focus session, task focus totals, and daily focus totals.
- `components/focus/focus-timer.tsx` owns timer display and local countdown behavior.
- `components/focus/distraction-notes.tsx` owns note entry during an active session.
- `app/api/focus-sessions/route.ts` validates focus-session mutations and delegates to `focus-service.ts`.

Acceptance criteria:

- User can start a focus session from a task.
- User can select 15, 25, 45, 60, or custom minutes.
- User can pause, resume, finish, or cancel a session.
- User can add distraction notes without changing tasks.
- Finishing a session saves actual time and can mark the task complete.
- Focus-session data is persisted to Google Drive.

### 4.8 MVP Release Definition

The MVP is ready when the user can complete this full workflow on desktop and mobile:

1. Sign in with the allowed Google account.
2. Create several tasks with priority, category, due date, and planned date.
3. Open the daily dashboard and select today's tasks.
4. Choose up to three top priorities.
5. Start a focus session for a task.
6. Record distraction notes during the session.
7. Finish the focus session and optionally mark the task complete.
8. Reload on another device and see the same synced state from Google Drive.
9. Use Telegram `/today`, `/add`, and `/done` against the same Drive-backed data.

### 4.9 MVP Non-Goals

Do not build these in the first release:

- Team accounts or collaboration.
- Full calendar sync.
- AI prioritization.
- Rich analytics dashboards.
- Mobile push notifications.
- Complex recurrence rules.
- Multiple workspaces.
- Full offline conflict resolution.

These are intentionally excluded to keep the first release focused, maintainable, and achievable.

## 5. Google Authentication and Drive Storage Plan

### 5.1 Why Google Login Is Required

Google login is required because the app needs permission to read and write the user's JSON state in Google Drive. The authentication flow should request Google identity plus the minimum Drive scope needed for app data storage.

Recommended approach:

- Use Auth.js / NextAuth-style Google OAuth integration.
- Store the Google access token and refresh token in an encrypted JWT session or secure server-side session strategy.
- Configure Google OAuth with `access_type: "offline"` and `prompt: "consent"` so the app receives a refresh token before Drive calls are built.
- Restrict the app in the NextAuth `signIn` callback by requiring `profile.email_verified === true` and `profile.email === process.env.ALLOWED_GOOGLE_EMAIL`.
- Refresh expired Google access tokens in the NextAuth `jwt` callback by calling Google's token endpoint server-side, then updating `access_token`, `refresh_token`, and `expires_at`.

### 5.2 Drive Storage Location Options

#### Preferred: Google Drive `appDataFolder`

Use Google Drive's hidden application data folder for the app's JSON state.

Benefits:

- The app data is hidden from the user's normal Drive file list.
- The app gets a dedicated storage area.
- It keeps the user's Drive uncluttered.
- It aligns with the goal of storing private app state rather than user-facing documents.

Tradeoffs:

- The file is not easily visible or manually editable in Google Drive UI.
- Export/import should still be provided from the app UI.

#### Alternative: Visible App Folder

Create a folder such as `Workflow App` in the user's Drive and store `app.json` there.

Benefits:

- The user can see, download, and manually inspect the JSON file.
- Easier to understand during early development.

Tradeoffs:

- Requires broader Drive permissions than `appDataFolder` in many designs.
- More visible clutter in the user's Drive.
- Higher risk of the user accidentally editing or deleting the file.

### 5.3 Recommended MVP Choice

Use `appDataFolder` for the main synced state and add in-app export/import buttons for transparency.

The app should maintain one primary JSON file:

```txt
workflow-app-state.json
```

Initial JSON shape:

```json
{
  "version": 1,
  "updatedAt": "2026-07-29T00:00:00.000Z",
  "tasks": [],
  "dailyPlans": [],
  "focusSessions": [],
  "telegram": {
    "chatId": null,
    "allowedUserId": null,
    "lastReminderSentAt": {
      "morningPlanning": null,
      "eveningReview": null,
      "dueToday": null
    }
  },
  "settings": {
    "timezone": "Etc/UTC",
    "defaultFocusMinutes": 25
  }
}
```

## 6. Sync Strategy

### 6.1 Source of Truth

Google Drive is the source of truth. Browser state is only a cache for UI responsiveness.

### 6.2 Read Flow

On app load:

1. User signs in with Google.
2. App requests current session.
3. App calls `/api/state`.
4. API route uses the user's Google token to find `workflow-app-state.json` in Drive.
5. If the file does not exist, the API creates it with default state.
6. API returns parsed JSON state to the browser.
7. Browser stores a local cache for fast rendering.

### 6.3 Write Flow

When the user changes data:

1. Browser performs an optimistic UI update.
2. Browser sends a mutation request to a Next.js API route.
3. Repository acquires the short-lived Drive lock file.
4. API route fetches the latest state from Drive.
5. API route applies the mutation server-side.
6. Repository runs `pruneState(state)` before persistence.
7. API route writes the full updated JSON back to Drive.
8. Repository deletes the lock file.
9. API route returns the saved state.
10. Browser reconciles local state with saved state.

### 6.4 Conflict Handling

Because this is single-user, conflicts are expected to be rare, but multiple tabs or devices can still write at the same time.

MVP conflict strategy:

- Add a short-lived lock file named `workflow-app-state.lock` in Drive `appDataFolder`.
- Before any mutation, `withStateLock` tries to create the lock file with `{ owner: <request-id>, acquiredAt }`.
- If the lock already exists and is younger than about 10 seconds, retry with backoff for 2–3 attempts, then fail with a friendly "try again" response.
- If the lock is older than about 10 seconds, treat it as stale from a crashed function and overwrite it.
- Run read → mutate → prune → write → delete-lock inside the lock.
- Keep the monotonically increasing `revision` number as a second guard.
- Every write includes `baseRevision` from the client.
- If the Drive state revision has changed, the API rejects the write with a conflict response.
- The client reloads latest state and asks the user to retry.
- Keep the lock protocol inside `lib/storage/google-drive-state-repository.ts` or `lib/drive/google-drive-client.ts` so feature services do not know it exists.

Later improvement:

- Move from full-state writes to append-only events.
- Merge non-conflicting task-level changes by ID and `updatedAt` timestamp.

## 7. Telegram Integration Plan

### 7.1 Telegram Use Cases

Telegram should support two categories of interaction:

1. Notifications from the app to the user.
2. Commands from the user to the app.

MVP commands:

- `/help` shows available commands.
- `/open` sends the web app URL.
- `/today` shows today's plan.
- `/add <task>` creates a task.
- `/done <task search>` marks the best matching task complete.
- `/overdue` shows overdue tasks.

MVP notifications:

- Morning planning reminder.
- Evening review reminder.
- Due-task reminder.
- Focus-session completion message if triggered by server-side flow.

### 7.2 Webhook Endpoint

Create a Next.js route:

```txt
POST /api/telegram/webhook
```

Webhook responsibilities:

- Parse Telegram update payload.
- Ignore unsupported update types.
- Validate sender against the configured Telegram user ID.
- Load state from Google Drive.
- Apply command mutation if needed.
- Save updated state back to Google Drive.
- Reply to Telegram with a success or error message.

### 7.3 Telegram Identity Binding

The app should include a Telegram settings screen:

1. User signs in with Google.
2. User opens Telegram bot.
3. User sends `/start`.
4. Webhook receives Telegram `chat.id` and `from.id`.
5. App stores the allowed Telegram user ID and chat ID in Drive state after a verification step.

Simpler MVP option:

- Configure `TELEGRAM_ALLOWED_USER_ID` and `TELEGRAM_CHAT_ID` as Vercel environment variables.
- Add UI-based binding later.

### 7.4 Scheduled Notifications with External Scheduler

Do not use Vercel Cron for the MVP. Keep the existing reminder endpoint portable and trigger it with a free external scheduler such as GitHub Actions scheduled workflows or cron-job.org. The scheduler should call:

```txt
GET /api/cron/reminders
```

Reminder route responsibilities:

- Verify `CRON_SECRET` from a query string parameter or request header.
- Load state from Google Drive.
- Determine whether any reminder is actually due, such as morning planning, evening review, or due-today reminders.
- Send Telegram messages only when the app logic says a reminder is due.
- Update `telegram.lastReminderSentAt` per reminder type to prevent duplicate sends during 15–30 minute polling intervals.

Recommended scheduler setup:

- Use GitHub Actions `schedule:` in a repository you already have and run `curl` against `/api/cron/reminders` every 15–30 minutes.
- Use cron-job.org as an equally acceptable alternative if a GitHub scheduled workflow is not desired.
- Keep all reminder decision logic in application code, not in the external scheduler configuration, so the app remains portable if it ever moves off Vercel.

## 8. Security Plan

### 8.1 Web App Access

The app is single-user, so it should reject all Google accounts except the owner's account.

Required environment variable:

```txt
ALLOWED_GOOGLE_EMAIL=you@example.com
```

Every protected API route should verify:

- The user is signed in.
- The signed-in email matches `ALLOWED_GOOGLE_EMAIL`.
- Google reported the email as verified before sign-in was allowed.

### 8.2 Google Token Safety

- Never expose refresh tokens to client-side code.
- Store OAuth secrets only in Vercel environment variables.
- Request the minimum Drive scope needed.
- Handle token refresh on the server in the NextAuth `jwt` callback.
- Persist `access_token`, `refresh_token`, and `expires_at` in the encrypted JWT/session strategy.
- Refresh through Google's token endpoint whenever `Date.now() > expires_at`.

### 8.3 Telegram Safety

Required environment variables:

```txt
TELEGRAM_BOT_TOKEN=...
TELEGRAM_ALLOWED_USER_ID=...
TELEGRAM_CHAT_ID=...
TELEGRAM_WEBHOOK_SECRET=...
```

Telegram route safeguards:

- Reject messages from unknown Telegram users.
- Use a webhook secret token if supported by the webhook setup.
- Never return private task data to unknown users.
- Keep bot token server-only.

## 9. Proposed Next.js Project Structure

```txt
app/
  page.tsx
  tasks/
    page.tsx
  today/
    page.tsx
  focus/
    page.tsx
  settings/
    page.tsx
  api/
    auth/
      [...nextauth]/
        route.ts
    state/
      route.ts
    tasks/
      route.ts
    today/
      route.ts
    focus-sessions/
      route.ts
    telegram/
      webhook/
        route.ts
    cron/
      reminders/
        route.ts

components/
  task-form.tsx
  task-list.tsx
  daily-dashboard.tsx
  focus-timer.tsx
  telegram-settings.tsx

lib/
  auth.ts
  google-drive.ts
  state-store.ts
  mutations.ts
  telegram.ts
  reminders.ts
  dates.ts

types/
  app-state.ts
  task.ts
  daily-plan.ts
  focus-session.ts
```

## 10. Data Model Draft

### 10.1 Task

```ts
type Task = {
  id: string;
  title: string;
  notes?: string;
  status: "active" | "completed" | "deferred";
  priority: "high" | "medium" | "low";
  category?: string;
  dueDate?: string;
  plannedFor?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
};
```

### 10.2 Daily Plan

```ts
type DailyPlan = {
  date: string;
  taskIds: string[];
  topPriorityTaskIds: string[];
  review?: {
    completedTaskIds: string[];
    carriedOverTaskIds: string[];
    notes?: string;
    reviewedAt: string;
  };
};
```

### 10.3 Focus Session

```ts
type FocusSession = {
  id: string;
  taskId: string;
  plannedMinutes: number;
  actualMinutes?: number;
  status: "active" | "paused" | "completed" | "cancelled";
  distractionNotes: string[];
  startedAt: string;
  endedAt?: string;
};
```

## 11. Build Phases

### Phase 1: Planning and Project Setup

Deliverables:

- Confirm architecture.
- Scaffold Next.js app.
- Add styling approach.
- Add TypeScript types.
- Add base app layout.

Exit criteria:

- App deploys to Vercel.
- Landing page loads.
- Basic protected route structure exists.

### Phase 2: Google Login

Deliverables:

- Configure Google OAuth app.
- Add sign-in and sign-out.
- Restrict access to the allowed verified Google account in the NextAuth `signIn` callback.
- Request Drive app-data scope.
- Set Google provider authorization params to `access_type: "offline"` and `prompt: "consent"`.
- Implement NextAuth `jwt` callback refresh logic for `access_token`, `refresh_token`, and `expires_at`.

Exit criteria:

- User can sign in with Google.
- Unauthorized or unverified Google accounts are blocked.
- Server can access the Google token for Drive calls.
- Manual test passes: revoke and re-grant app access in Google account settings, then confirm a refresh token still arrives and token refresh works.

### Phase 3: Google Drive JSON Store

Deliverables:

- Implement Drive file lookup.
- Create default JSON state if missing.
- Read state from Drive.
- Write state to Drive.
- Add revision number to state.
- Add `withStateLock` around writes using `workflow-app-state.lock`.
- Add centralized `pruneState(state)` in `lib/storage/state-mutations.ts` and run it on every write.
- Prune completed tasks and focus sessions older than 90 days for the MVP.
- Add JSON export/import immediately after Drive storage lands.

Exit criteria:

- State persists across devices after Google sign-in.
- Reloading the app fetches state from Drive.
- Writes survive Vercel function restarts and redeploys.
- Concurrent writes are serialized by the short-lived Drive lock and still protected by revision checks.
- Export/import works as a day-one safety net.
- Old completed tasks and old focus sessions are pruned on write.

### Phase 4: Task Capture

Deliverables:

- Task list UI.
- Add/edit/delete task.
- Mark complete.
- Priority, category, due date, and planned date fields.

Exit criteria:

- Tasks can be managed from the browser.
- Task changes sync through Google Drive.

### Phase 5: Daily Dashboard

Deliverables:

- Today page.
- Add task to today.
- Choose top three priorities.
- Show due and overdue tasks.
- Carry over unfinished tasks.

Exit criteria:

- User can create a useful daily plan.
- Daily plan persists to Google Drive.

### Phase 6: Focus Mode

Deliverables:

- Focus timer UI.
- Start session from task.
- Pause/resume/finish.
- Save focus sessions.
- Add distraction notes.

Exit criteria:

- Focus sessions can be created and reviewed.
- Focus time is linked to tasks.

### Phase 7: Telegram Bot Commands

Deliverables:

- Telegram webhook route.
- Telegram sender utility.
- User ID validation.
- `/help`, `/open`, `/today`, `/add`, `/done`, and `/overdue` commands.

Exit criteria:

- Telegram bot can read and mutate Drive-backed state.
- Unknown Telegram users are ignored.

### Phase 8: Reminders

Deliverables:

- Reminder settings.
- Cron-compatible reminder route.
- GitHub Actions or cron-job.org external scheduler setup notes.
- Morning and evening reminder logic.
- Due-today reminder logic.
- Duplicate notification prevention through `telegram.lastReminderSentAt`.

Exit criteria:

- External scheduler can hit `/api/cron/reminders` every 15–30 minutes.
- App sends Telegram reminders only when due.
- `telegram.lastReminderSentAt` prevents repeated reminders.

### Phase 9: Hardening and Polish

Deliverables:

- Error states.
- Loading states.
- Conflict handling UI.
- Basic responsive styling.

Exit criteria:

- App is comfortable to use on phone and desktop.
- Conflict states are understandable and recoverable.

## 12. Environment Variables

```txt
NEXTAUTH_URL=https://your-app.vercel.app
NEXTAUTH_SECRET=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
ALLOWED_GOOGLE_EMAIL=you@example.com
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
TELEGRAM_BOT_TOKEN=...
TELEGRAM_ALLOWED_USER_ID=...
TELEGRAM_CHAT_ID=...
TELEGRAM_WEBHOOK_SECRET=...
CRON_SECRET=...
```

## 13. Deployment Plan

1. Create the Google Cloud OAuth client.
2. Enable Google Drive API.
3. Configure OAuth consent screen.
4. Add local redirect URI for development.
5. Add Vercel redirect URI for production.
6. Add environment variables in Vercel.
7. Deploy Next.js app to Vercel.
8. Sign in with the allowed Google account.
9. Verify that Drive state is created.
10. Create Telegram bot with BotFather.
11. Register the Telegram webhook URL.
12. Test Telegram commands.
13. Enable cron reminders if needed.

## 14. Important Tradeoffs

### Benefits

- No traditional database.
- Free or near-free deployment path.
- Works with serverless Vercel functions.
- Cross-device sync works through the user's Google Drive.
- Data remains portable as JSON.
- Telegram can interact with the same Drive-backed state.

### Costs and Limitations

- Google Drive is now the storage provider, so the app is not provider-free.
- OAuth token handling adds complexity.
- Drive JSON writes are slower than database writes.
- Conflict handling is required for multi-device safety.
- Telegram scheduled reminders depend on a free external scheduler that pings the app endpoint; reminder decision logic stays inside the app.
- Google OAuth setup and consent configuration are required before launch.

## 15. MVP Recommendation

Build the first MVP in this order:

1. Google login with single-account restriction.
2. Drive-backed `workflow-app-state.json` storage.
3. Task capture and prioritization.
4. Daily planning dashboard.
5. Focus mode.
6. Telegram command webhook.
7. Telegram reminders through an external scheduler.
8. Conflict polish.

This order solves storage and identity first, which is necessary before Telegram can reliably read or mutate app state.
