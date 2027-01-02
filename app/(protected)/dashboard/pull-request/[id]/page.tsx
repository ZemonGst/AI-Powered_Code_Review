import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { format, formatDistanceToNow } from "date-fns";
import {
    ArrowLeft,
    CheckCircle,
    Clock,
    Spinner,
    WarningCircle,
} from "@phosphor-icons/react/ssr";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { requireAuth } from "@/features/auth/actions";
import { DashboardHeader } from "@/features/dashboard/components/dashboard-header";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { statusBadge } from "@/features/dashboard/lib/status-style";
import { GithubConnectPrompt } from "@/features/github/components/github-connect-prompt";
import { getInstallationStatus } from "@/features/github/server/installation";
import { AiReviewMarkdown } from "@/features/pull-requests/components/ai-review-markdown";
import { getPullRequestStatusMeta } from "@/features/pull-requests/lib/status";
import { getPullRequestById } from "@/features/pull-requests/server/get-pull-requests";

export const metadata: Metadata = {
    title: "Pull Request · Dashboard",
};

type PullRequestDetailPageProps = {
    params: Promise<{ id: string }>;
};

type ReviewNoticeProps = {
    icon: ReactNode;
    title: string;
    description: string;
    tone?: "neutral" | "warning" | "danger" | "info";
};

function ReviewNotice({
    icon,
    title,
    description,
    tone = "neutral",
}: ReviewNoticeProps) {
    const toneClass = {
        neutral: "border-border bg-muted/30 text-muted-foreground",
        warning:
            "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
        danger:
            "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400",
        info: "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-400",
    }[tone];

    return (
        <div
            className={`flex items-start gap-4 rounded-xl border px-4 py-4 ${toneClass}`}
        >
            <span className="mt-0.5 shrink-0 [&_svg]:size-5">{icon}</span>
            <div className="min-w-0 space-y-1">
                <p className="type-body font-medium text-foreground">{title}</p>
                <p className="type-caption text-muted-foreground">{description}</p>
            </div>
        </div>
    );
}

function formatDate(value: string | null) {
    if (!value) {
        return "—";
    }

    return format(new Date(value), "MMM d, yyyy 'at' h:mm a");
}

export default async function PullRequestDetailPage({
    params,
}: PullRequestDetailPageProps) {
    const { id } = await params;
    const session = await requireAuth();
    const installation = await getInstallationStatus(session.user.id);

    if (!installation.connected) {
        return (
            <>
                <DashboardHeader
                    title="Pull Request"
                    description="AI review details for this pull request."
                />
                <GithubConnectPrompt />
            </>
        );
    }

    const pullRequest = await getPullRequestById(session.user.id, id);

    // Do not disclose pull requests that belong to another user's installation.
    if (!pullRequest) {
        notFound();
    }

    const status = getPullRequestStatusMeta(pullRequest.status);
    const hasReviewComment = Boolean(pullRequest.reviewComment?.trim());

    let reviewContent: ReactNode;

    if (pullRequest.status === "pending") {
        reviewContent = (
            <ReviewNotice
                icon={<Clock />}
                title="Review pending"
                description={status.description}
                tone="warning"
            />
        );
    } else if (pullRequest.status === "processing") {
        reviewContent = (
            <ReviewNotice
                icon={<Spinner />}
                title="Review in progress"
                description={status.description}
                tone="info"
            />
        );
    } else if (pullRequest.status === "rate_limited") {
        reviewContent = (
            <ReviewNotice
                icon={<WarningCircle />}
                title="Review rate limited"
                description={status.description}
                tone="danger"
            />
        );
    } else if (pullRequest.status === "reviewed" && !hasReviewComment) {
        reviewContent = (
            <ReviewNotice
                icon={<WarningCircle />}
                title="Review comment unavailable"
                description="The review finished, but no review comment was saved for this pull request. A new push or reopened pull request can trigger another review."
                tone="warning"
            />
        );
    } else if (hasReviewComment && pullRequest.reviewComment) {
        reviewContent = (
            <AiReviewMarkdown reviewComment={pullRequest.reviewComment} />
        );
    } else if (pullRequest.status === "reviewed") {
        reviewContent = (
            <ReviewNotice
                icon={<CheckCircle />}
                title="Review completed"
                description="The review is complete, but no review comment was saved."
                tone="neutral"
            />
        );
    } else {
        reviewContent = (
            <ReviewNotice
                icon={<WarningCircle />}
                title={status.label}
                description={status.description}
                tone="neutral"
            />
        );
    }

    const metadata = [
        { label: "Repository", value: pullRequest.repoFullName },
        { label: "Pull request", value: `#${pullRequest.prNumber}` },
        {
            label: "Author",
            value: pullRequest.authorLogin
                ? `@${pullRequest.authorLogin}`
                : "—",
        },
        { label: "Base branch", value: pullRequest.baseBranch },
        {
            label: "Head commit",
            value: pullRequest.headSha.slice(0, 7),
            mono: true,
        },
        {
            label: "Opened",
            value: formatDistanceToNow(new Date(pullRequest.createdAt), {
                addSuffix: true,
            }),
            title: formatDate(pullRequest.createdAt),
        },
        {
            label: "Reviewed",
            value: pullRequest.reviewedAt
                ? formatDistanceToNow(new Date(pullRequest.reviewedAt), {
                      addSuffix: true,
                  })
                : "—",
            title: formatDate(pullRequest.reviewedAt),
        },
    ];

    return (
        <>
            <DashboardHeader
                title={`Pull Request #${pullRequest.prNumber}`}
                description={pullRequest.title}
            />
            <div className="flex flex-1 flex-col gap-6 p-6">
                <div>
                    <Button asChild variant="ghost" size="sm">
                        <Link href={DASHBOARD_ROUTES.pullRequest}>
                            <ArrowLeft />
                            Back to pull requests
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="min-w-0 space-y-1">
                                <CardTitle>
                                    {pullRequest.title}
                                </CardTitle>
                                <CardDescription>
                                    {pullRequest.repoFullName} · PR #
                                    {pullRequest.prNumber}
                                </CardDescription>
                            </div>
                            <span
                                className={statusBadge(
                                    status.tone,
                                    "normal-case"
                                )}
                            >
                                {status.label}
                            </span>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {metadata.map((item) => (
                                <div key={item.label} className="space-y-1">
                                    <dt className="type-caption text-muted-foreground">
                                        {item.label}
                                    </dt>
                                    <dd
                                        className={`truncate type-body font-medium ${
                                            item.mono ? "font-mono" : ""
                                        }`}
                                        title={item.title ?? item.value}
                                    >
                                        {item.value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>AI Review</CardTitle>
                        <CardDescription>
                            {pullRequest.reviewedAt
                                ? `Generated review · ${formatDate(
                                      pullRequest.reviewedAt
                                  )}`
                                : status.description}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="min-w-0">
                        {reviewContent}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
