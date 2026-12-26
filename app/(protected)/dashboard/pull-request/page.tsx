import type { Metadata } from "next";

import { requireAuth } from "@/features/auth/actions";
import { DashboardHeader } from "@/features/dashboard/components/dashboard-header";
import { GithubConnectPrompt } from "@/features/github/components/github-connect-prompt";
import { getInstallationStatus } from "@/features/github/server/installation";
import { PullRequestsList } from "@/features/pull-requests/components/pull-requests-list";
import { getPullRequests } from "@/features/pull-requests/server/get-pull-requests";

export const metadata: Metadata = {
    title: "Pull Requests · Dashboard",
};

type PullRequestsPageProps = {
    searchParams: Promise<{ page?: string | string[] }>;
};

function parsePageParam(value: string | string[] | undefined) {
    const raw = Array.isArray(value) ? value[0] : value;
    const parsed = Number.parseInt(raw ?? "1", 10);

    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export default async function DashboardPullRequestsPage({
    searchParams,
}: PullRequestsPageProps) {
    const session = await requireAuth();
    const installation = await getInstallationStatus(session.user.id);

    const header = (
        <DashboardHeader
            title="Pull Requests"
            description="Pull requests from connected repositories and their AI review status."
        />
    );

    if (!installation.connected) {
        return (
            <>
                {header}
                <GithubConnectPrompt />
            </>
        );
    }

    const params = await searchParams;
    const page = parsePageParam(params.page);
    const result = await getPullRequests(session.user.id, { page });

    return (
        <>
            {header}
            <PullRequestsList result={result} />
        </>
    );
}
