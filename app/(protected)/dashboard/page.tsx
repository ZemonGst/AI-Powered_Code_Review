import type { Metadata } from "next";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import {
    ArrowsClockwise,
    ArrowRight,
    Clock,
    Code,
    GitBranch,
    GitPullRequest,
    GithubLogo,
    WarningCircle,
} from "@phosphor-icons/react/ssr";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Empty,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from "@/components/ui/empty";
import { requireAuth } from "@/features/auth/actions";
import { DashboardHeader } from "@/features/dashboard/components/dashboard-header";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { statusBadge, statusButtonClass } from "@/features/dashboard/lib/status-style";
import { getPullRequestStatusMeta } from "@/features/pull-requests/lib/status";
import { getSyncStatusMeta } from "@/features/overview/lib/status";
import { getOverview } from "@/features/overview/server/get-overview";
import type {
    RecentReview,
    RecentSync,
} from "@/features/overview/server/activity";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
    title: "Overview · Dashboard",
};

// Max items shown in the combined review+sync activity feed.
const RECENT_ACTIVITY_DISPLAY_LIMIT = 8;

type ActivityItem = {
    id: string;
    kind: "review" | "sync";
    title: string;
    description: string;
    timestamp: string;
    statusLabel: string;
    tone: Parameters<typeof statusBadge>[0];
    href: string;
};

function buildActivityItems(
    recentReviews: RecentReview[],
    recentSyncs: RecentSync[]
): ActivityItem[] {
    const reviewItems: ActivityItem[] = recentReviews.map((review) => {
        const status = getPullRequestStatusMeta(review.status);

        return {
            id: `review-${review.id}`,
            kind: "review",
            title: review.title,
            description: `${review.repoFullName} #${review.prNumber}${
                review.authorLogin ? ` · @${review.authorLogin}` : ""
            }`,
            timestamp: review.reviewedAt ?? review.updatedAt,
            statusLabel: status.label,
            tone: status.tone,
            href: `${DASHBOARD_ROUTES.pullRequest}/${review.id}`,
        };
    });

    const syncItems: ActivityItem[] = recentSyncs.map((sync) => {
        const status = getSyncStatusMeta(sync.status);

        return {
            id: `sync-${sync.id}`,
            kind: "sync",
            title: sync.repoFullName,
            description: `${sync.branch} · ${sync.chunkCount} chunk${
                sync.chunkCount === 1 ? "" : "s"
            }`,
            timestamp: sync.syncedAt ?? sync.updatedAt,
            statusLabel: status.label,
            tone: status.tone,
            href: DASHBOARD_ROUTES.repos,
        };
    });

    return [...reviewItems, ...syncItems]
        .sort(
            (a, b) =>
                new Date(b.timestamp).getTime() -
                new Date(a.timestamp).getTime()
        )
        .slice(0, RECENT_ACTIVITY_DISPLAY_LIMIT);
}

export default async function DashboardPage() {
    const session = await requireAuth();

    let overview: Awaited<ReturnType<typeof getOverview>>;
    try {
        overview = await getOverview(session.user.id);
    } catch (error) {
        console.error("Failed to load dashboard overview:", error);

        return (
            <>
                <DashboardHeader
                    title="Overview"
                    description="Monitor your GitHub App connection, indexed repositories, and recent AI review activity."
                />
                <div className="flex flex-1 flex-col gap-6 p-6">
                    <Card className="max-w-2xl border-red-500/30">
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <span className="flex size-10 items-center justify-center rounded-none border border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-400">
                                    <WarningCircle className="size-5" />
                                </span>
                                <div>
                                    <CardTitle>Could not load overview</CardTitle>
                                    <CardDescription>
                                        Something went wrong while loading your
                                        dashboard data. Please refresh the page.
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                    </Card>
                </div>
            </>
        );
    }

    const { installation, repoSummary, recentReviews, recentSyncs } = overview;
    const activityItems = buildActivityItems(recentReviews, recentSyncs);

    const repoStatusItems = [
        { label: "Synced", count: repoSummary.synced, tone: "success" as const },
        {
            label: "In progress",
            count: repoSummary.inProgress,
            tone: "info" as const,
        },
        { label: "Failed", count: repoSummary.failed, tone: "danger" as const },
    ];

    return (
        <>
            <DashboardHeader
                title="Overview"
                description="Monitor your GitHub App connection, indexed repositories, and recent AI review activity."
            />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="grid gap-4 md:grid-cols-3">
                    <Card
                        className={cn(
                            "transition-colors",
                            installation.connected
                                ? "border-green-500/30"
                                : "border-border"
                        )}
                    >
                        <CardHeader>
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <span
                                        className={cn(
                                            "flex size-10 items-center justify-center rounded-none border",
                                            installation.connected
                                                ? "border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-400"
                                                : "border-border bg-muted text-muted-foreground"
                                        )}
                                    >
                                        <GithubLogo className="size-5" />
                                    </span>
                                    <div>
                                        <CardTitle>GitHub App</CardTitle>
                                        <CardDescription>
                                            Installation status
                                        </CardDescription>
                                    </div>
                                </div>
                                <span
                                    className={statusBadge(
                                        installation.connected
                                            ? "success"
                                            : "warning"
                                    )}
                                >
                                    {installation.connected
                                        ? "Connected"
                                        : "Not connected"}
                                </span>
                            </div>
                        </CardHeader>
                        <CardContent className="text-sm text-muted-foreground">
                            {installation.connected ? (
                                <p>
                                    Installed for{" "}
                                    <span className="font-medium text-green-700 dark:text-green-400">
                                        @{installation.accountLogin}
                                    </span>
                                    {installation.installedAt ? (
                                        <>
                                            {" "}
                                            ·{" "}
                                            {formatDistanceToNow(
                                                new Date(
                                                    installation.installedAt
                                                ),
                                                { addSuffix: true }
                                            )}
                                        </>
                                    ) : null}
                                    .
                                </p>
                            ) : (
                                <p>
                                    Connect GitHub to start receiving AI
                                    reviews on your pull requests.
                                </p>
                            )}
                        </CardContent>
                        <CardFooter>
                            <Button
                                asChild
                                variant={
                                    installation.connected
                                        ? "outline"
                                        : "default"
                                }
                                className={
                                    installation.connected
                                        ? undefined
                                        : statusButtonClass.success
                                }
                            >
                                <Link href={DASHBOARD_ROUTES.github}>
                                    {installation.connected
                                        ? "Manage GitHub App"
                                        : "Connect GitHub"}
                                    <ArrowRight />
                                </Link>
                            </Button>
                        </CardFooter>
                    </Card>

                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <span className="flex size-10 items-center justify-center rounded-none border border-border bg-muted text-muted-foreground">
                                    <GitBranch className="size-5" />
                                </span>
                                <div>
                                    <CardTitle>Repositories</CardTitle>
                                    <CardDescription>
                                        Repositories tracked for syncing
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div>
                                <p className="text-3xl font-semibold">
                                    {repoSummary.total}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    total repositories
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {repoStatusItems.map((item) => (
                                    <span
                                        key={item.label}
                                        className={statusBadge(item.tone)}
                                    >
                                        {item.count} {item.label}
                                    </span>
                                ))}
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button asChild variant="ghost" size="sm">
                                <Link href={DASHBOARD_ROUTES.repos}>
                                    View repositories
                                    <ArrowRight />
                                </Link>
                            </Button>
                        </CardFooter>
                    </Card>

                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <span className="flex size-10 items-center justify-center rounded-none border border-border bg-muted text-muted-foreground">
                                    <Code className="size-5" />
                                </span>
                                <div>
                                    <CardTitle>Codebase Index</CardTitle>
                                    <CardDescription>
                                        Context available to AI reviews
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div>
                                <p className="text-3xl font-semibold">
                                    {repoSummary.totalChunks}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    indexed chunks
                                </p>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {repoSummary.synced} of {repoSummary.total}{" "}
                                repositories synced
                            </p>
                        </CardContent>
                        <CardFooter>
                            <Button asChild variant="ghost" size="sm">
                                <Link href={DASHBOARD_ROUTES.repos}>
                                    Sync repositories
                                    <ArrowRight />
                                </Link>
                            </Button>
                        </CardFooter>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-none border border-border bg-muted text-muted-foreground">
                                <Clock className="size-5" />
                            </span>
                            <div>
                                <CardTitle>Recent activity</CardTitle>
                                <CardDescription>
                                    Latest pull request reviews and repository
                                    syncs.
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {activityItems.length === 0 ? (
                            <Empty className="border border-dashed border-border bg-muted/20 p-8">
                                <EmptyHeader>
                                    <EmptyMedia variant="icon">
                                        <Clock weight="duotone" />
                                    </EmptyMedia>
                                    <EmptyTitle>No activity yet</EmptyTitle>
                                    <EmptyDescription>
                                        {installation.connected
                                            ? "Open a pull request or sync a repository to see activity here."
                                            : "Connect GitHub and sync a repository to see review and sync activity here."}
                                    </EmptyDescription>
                                </EmptyHeader>
                            </Empty>
                        ) : (
                            <ul className="divide-y divide-border">
                                {activityItems.map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                                    >
                                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-none border border-border bg-muted text-muted-foreground">
                                            {item.kind === "review" ? (
                                                <GitPullRequest className="size-4" />
                                            ) : (
                                                <ArrowsClockwise className="size-4" />
                                            )}
                                        </span>
                                        <div className="min-w-0 flex-1 space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Link
                                                    href={item.href}
                                                    className="truncate text-sm font-medium hover:underline"
                                                >
                                                    {item.title}
                                                </Link>
                                                <span
                                                    className={statusBadge(
                                                        item.tone,
                                                        "normal-case"
                                                    )}
                                                >
                                                    {item.statusLabel}
                                                </span>
                                            </div>
                                            <p className="truncate text-xs text-muted-foreground">
                                                {item.description}
                                            </p>
                                        </div>
                                        <time
                                            dateTime={item.timestamp}
                                            className="shrink-0 text-xs text-muted-foreground"
                                        >
                                            {formatDistanceToNow(
                                                new Date(item.timestamp),
                                                { addSuffix: true }
                                            )}
                                        </time>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
