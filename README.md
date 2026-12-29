# CodeAuditor-AI

AI-powered GitHub Pull Request code reviewer built with Next.js App Router, Prisma, Better Auth, Octokit, Inngest, Pinecone, OpenRouter, and Razorpay.

When a pull request is opened, synchronized, or reopened on a connected repository, CodeAuditor-AI automatically fetches the diff, indexes it alongside optional repository-wide codebase context in Pinecone, generates a structured markdown code review using OpenRouter, posts the review back onto the GitHub PR, and surfaces all activity in the dashboard.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **UI & Styling:** Tailwind CSS v4, shadcn/ui (Radix UI), Phosphor Icons, Shiki / Streamdown (markdown & syntax highlighting)
- **Database & ORM:** PostgreSQL (Neon) with Prisma 7 (`@prisma/adapter-pg`)
- **Authentication:** Better Auth (GitHub OAuth)
- **GitHub Integration:** `octokit` (GitHub App installation auth, repository listing, PR diffs, issue/PR comments, webhook HMAC verification)
- **Background Jobs:** Inngest (`review-pull-request` & `sync-repo-codebas` workflows)
- **Vector Search (RAG):** Pinecone (PR diff namespaces + synced repository namespaces)
- **AI / LLM:** Vercel AI SDK (`ai`) + `@openrouter/ai-sdk-provider` (`openrouter/free`)
- **Billing:** Razorpay Subscriptions + Webhook verification
- **Client State:** TanStack React Query

---

## Project Structure

```text
app/
├── (auth)/                          # Public auth routes (redirects to /dashboard if signed in)
│   ├── layout.tsx                   # Server layout calling requireUnAuth()
│   └── sign-in/page.tsx             # GitHub sign-in page
├── (protected)/                     # Authenticated routes (requireAuth())
│   ├── layout.tsx                   # Auth guard
│   └── dashboard/
│       ├── layout.tsx               # Wraps pages in DashboardShell
│       ├── page.tsx                 # Overview (connection status, repo stats, recent activity)
│       ├── repos/page.tsx           # Connected repositories & codebase vector sync
│       ├── pull-request/
│       │   ├── page.tsx             # Paginated list of pull requests & review statuses
│       │   └── [id]/page.tsx        # Single PR metadata + rendered AI review markdown
│       ├── github/page.tsx          # Install / disconnect GitHub App
│       └── settings/page.tsx        # User profile, monthly usage quota, Pro subscription billing
└── api/
    ├── auth/[...all]/route.ts       # Better Auth OAuth & session handler
    ├── github/
    │   ├── callback/route.ts        # Post-installation callback saving installationId
    │   ├── repos/route.ts           # Paginated installation repositories + sync status API
    │   └── webhook/route.ts         # GitHub webhook endpoint (POST)
    ├── inngest/
    │   ├── route.ts                 # Inngest serve endpoint (GET/POST/PUT)
    │   └── function.ts              # Starter processTask sample function
    └── razorpay/webhook/route.ts    # Razorpay subscription lifecycle webhook

features/
├── ai/                              # OpenRouter provider instance
├── auth/                            # Auth server actions, proxy route guard, sign-in form, UserMenu
├── billing/                         # Razorpay client, subscription CRUD, monthly free-tier usage checks
├── dashboard/                       # Dashboard shell, sidebar, nav, header, repo table, settings UI
├── github/                          # GitHub App client, installation DB helpers, webhook handler, UI cards
├── inngest/                         # Inngest client (`id: "CodeAuditor-AI"`)
├── overview/                        # Dashboard overview aggregators (activity feed & repo summary)
├── pinecone/                        # Pinecone index client
├── pull-requests/                   # PR list/detail queries, status metadata, markdown renderer
├── repo-sync/                       # Repo codebase indexing action, button, and Inngest job
├── reviews/                         # PR diff fetcher, chunker, Pinecone vector search, AI review & comment poster
└── settings/                        # Settings page server loader

lib/
├── auth.ts                          # Better Auth server configuration
├── auth-client.ts                   # Better Auth React client
├── billing.ts                       # Server actions for starting/canceling Pro subscription
├── db.ts                            # PrismaPg singleton client
└── utils.ts                         # Shared utility helpers

prisma/
└── schema.prisma                    # User, GithubInstallation, PullRequest, RepoSync, Session, Account, Verification
```

---

## How the Application Works

### 1. Authentication & Route Guarding
- **`proxy.ts` + `features/auth/utils/auth-proxy.ts`**: Intercepts `/sign-in`, `/dashboard`, and `/dashboard/:path*`.
  - Signed-in users visiting `/sign-in` are redirected to a safe `callbackUrl` (validated via `getSafeCallbackPath`) or `/dashboard`.
  - Unauthenticated users visiting `/dashboard/*` are redirected to `/sign-in?callbackUrl=...`.
- **Auth Components & Actions**: `GithubSignInForm` invokes `signInWithGithub` (`features/auth/actions/index.ts`), which initiates Better Auth's GitHub OAuth flow via `/api/auth/[...all]`. `UserMenu` / `UserMenuWithSession` handle client-side sign-out via `authClient.signOut()`.

### 2. Dashboard Layout & Pages
- **`DashboardShell` → `DashboardSidebar` + `DashboardNav` + `SidebarUserButton`**: Provides a collapsible sidebar with links to `Overview`, `Repositories`, `PullRequests`, `GitHub App`, and `Settings`, plus `DashboardHeader` on each page.
- **`/dashboard` (`app/(protected)/dashboard/page.tsx`)**: Aggregates GitHub App connection status, synced repository & chunk counts, and a combined timeline of recent PR reviews and repo syncs.
- **`/dashboard/github`**: Uses `GithubConnectCard` to link users to `https://github.com/apps/CodeAuditor-AI/installations/new?state=<userId>` or run `disconnectGithubApp`. When GitHub redirects back to `/api/github/callback?installation_id=...`, `saveInstallation()` fetches account details via Octokit and upserts `GithubInstallation`.
- **`/dashboard/repos`**: `RepoList` uses TanStack React Query (`useInfiniteQuery`) against `/api/github/repos` with visibility/search filters and `SyncRepoButton` to trigger full-repo indexing.
- **`/dashboard/pull-request` & `/dashboard/pull-request/[id]`**: Lists PRs belonging to the user's installation and renders the stored `reviewComment` markdown via `AiReviewMarkdown`.
- **`/dashboard/settings`**: Displays profile info, current month review usage (`FREE_MONTHLY_LIMIT = 5` for Free users), and Razorpay upgrade/cancellation controls (`UpgradeButton`, `CancelSubscriptionButton`).

### 3. Automated Pull Request Review Flow
1. GitHub sends a `pull_request` webhook to `POST /api/github/webhook` → `handelGithubWebhook()` (`features/github/server/webhook-handler.ts`).
2. `isSignatureValid()` verifies `x-hub-signature-256` via `getGithubApp().webhooks.verify()`.
3. Filters for `REVIEWABLE_ACTIONS` (`opened`, `synchronize`, `reopened`).
4. `savePullRequest()` upserts the `PullRequest` row with `status: "pending"`.
5. `canUserReview()` checks if the installation owner is on an active Pro plan or within the `5` free monthly reviews; if exceeded, marks the PR `rate_limited` and stops.
6. Otherwise, sends `"github/pr.received"` to Inngest, triggering `reviewPullRequest` (`features/reviews/server/review-pr-function.ts`):
   - Marks PR `processing`.
   - Fetches modified file patches (`getPullRequestFiles`) and splits them into chunks (`chunkPrFiles`).
   - Upserts PR diff chunks into an isolated Pinecone namespace (`saveChunksToPinecone`) and waits 10s for indexing.
   - Queries PR chunks and—if the repository has a `synced` `RepoSync` record—queries the repo-wide Pinecone namespace for extra codebase context.
   - Generates a markdown review with OpenRouter (`generateReview`, retrying up to 3 times if empty).
   - Posts the review as a PR comment on GitHub (`postPrComment`) and saves `status: "reviewed"`, `reviewComment`, and `reviewedAt`.

### 4. Repository Codebase Sync Flow
1. Clicking **Sync** in `/dashboard/repos` runs `syncRepoCodebase` (`features/repo-sync/actions/repo-sync.ts`), which triggers the `"repo/sync.requested"` Inngest event.
2. `syncRepoCodebaseFunction` (`features/repo-sync/server/repo-sync-function.ts`) marks `RepoSync` as `syncing`, fetches and chunks repository files, clears any previous repo namespace vectors if re-syncing, upserts chunks to Pinecone, and marks `synced` with the final `chunkCount`.

### 5. Billing & Razorpay Webhooks
- `startProSubscription` (`lib/billing.ts`) creates a Razorpay subscription with `notes: { userId }` and sets `subscriptionStatus: "pending"`.
- `POST /api/razorpay/webhook` verifies `x-razorpay-signature` with HMAC-SHA256 (`timingSafeEqual`) and updates `plan`, `subscriptionStatus`, and `subscriptionRenewsAt` across `subscription.activated`, `subscription.charged`, `subscription.cancelled`, `subscription.halted`, and `subscription.completed`.

---

## Local Setup

### 1. Prerequisites
- Node.js 20+
- PostgreSQL database (e.g., [Neon](https://neon.tech))
- A GitHub App (with `App ID`, Private Key `.pem`, Webhook Secret, and OAuth `Client ID` / `Client Secret`)
- [OpenRouter](https://openrouter.ai) API key
- [Pinecone](https://www.pinecone.io) API key and index
- [Razorpay](https://razorpay.com) test keys, subscription plan ID, and webhook secret
- [ngrok](https://ngrok.com) (for receiving local GitHub & Razorpay webhooks)

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```
- Make sure `GITHUB_APP_PRIVATE_KEY` is stored as a single-line double-quoted string with `\n` replacing newlines.
- Set `INNGEST_DEV=1` when using the local Inngest Dev Server.
- If using ngrok, set `BETTER_AUTH_URL` to your ngrok `https://...` URL and add its hostname to `allowedDevOrigins` in `next.config.ts`.

### 4. Initialize Prisma & Database
```bash
npx prisma generate --config prisma7.config.ts
npx prisma db push --config prisma7.config.ts
```

### 5. Run Local Services
Open three terminals for full local end-to-end development:

1. **Next.js Dev Server:**
   ```bash
   npm run dev
   ```
2. **ngrok Tunnel (for webhooks & OAuth callbacks):**
   ```bash
   ngrok http 3000 --url https://your-static-domain.ngrok-free.dev
   ```
3. **Inngest Dev Server (for PR review & repo sync jobs):**
   ```bash
   npx inngest-cli@latest dev
   ```
   Open `http://127.0.0.1:8288` to inspect and test Inngest functions locally.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
