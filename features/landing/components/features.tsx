import {
  ArrowsClockwise,
  BracketsCurly,
  ChatCircleDots,
  GithubLogo,
  GitPullRequest,
  Layout,
} from "@phosphor-icons/react/ssr";

const FEATURES = [
  {
    title: "GitHub App installation",
    description:
      "Install the app on your GitHub account or organization and choose which public and private repositories it can access.",
    icon: GithubLogo,
  },
  {
    title: "Automatic PR triggers",
    description:
      "Opened, synchronized, and reopened pull requests are picked up by a signed webhook and queued for review.",
    icon: GitPullRequest,
  },
  {
    title: "Context-aware analysis",
    description:
      "Reviews use the pull request diff together with vector context from a synced codebase when repository sync is available.",
    icon: BracketsCurly,
  },
  {
    title: "Structured review comments",
    description:
      "Feedback covers correctness, security, performance, reliability, readability, and maintainability, and is posted directly on the pull request.",
    icon: ChatCircleDots,
  },
  {
    title: "Repository codebase sync",
    description:
      "Sync connected repositories into an indexed codebase and track pending, syncing, synced, and failed runs from the dashboard.",
    icon: ArrowsClockwise,
  },
  {
    title: "Review history dashboard",
    description:
      "See GitHub App connection status, indexed chunks, and recent review activity, and open any saved review comment in one place.",
    icon: Layout,
  },
] as const;

export function Features() {
  return (
    <section
      id="features"
      className="scroll-mt-24 border-b border-border py-16 md:py-24"
    >
      <div className="page-container flex flex-col gap-12">
        <div className="grid grid-cols-12 gap-x-6 gap-y-4">
          <div className="col-span-12 flex flex-col gap-4 lg:col-span-8">
            <p className="type-caption font-medium uppercase tracking-[0.18em] text-brand">
              Features
            </p>
            <h2 className="type-h2">
              Everything the reviewer needs, wired into GitHub.
            </h2>
            <p className="type-body max-w-2xl text-muted-foreground">
              CodeAuditor-AI connects GitHub App webhooks, background review
              jobs, vector search, and a dashboard so every pull request gets a
              consistent first pass.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.title}
                className="col-span-12 flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 transition-[transform,opacity] duration-200 ease-out hover:-translate-y-0.5 hover:opacity-95 md:col-span-6 lg:col-span-4 motion-reduce:transform-none"
              >
                <span className="flex size-12 items-center justify-center rounded-xl border border-brand/20 bg-brand/10 text-brand">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="type-h3">{feature.title}</h3>
                <p className="type-body text-muted-foreground">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
