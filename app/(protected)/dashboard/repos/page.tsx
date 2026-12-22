import type { Metadata } from "next";
import Link from "next/link";
import {
    ArrowRightIcon,
    GithubLogoIcon,
} from "@phosphor-icons/react/ssr";

import { DashboardHeader } from "@/features/dashboard/components/dashboard-header";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { getInstallationStatus } from "@/features/github/server/installation";

import { Button } from "@/components/ui/button";
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from "@/components/ui/empty";
import { requireAuth } from "@/features/auth/actions";
import { RepoList } from "@/features/dashboard/components/repo-list";

export const metadata: Metadata = {
    title: "Repositories · Dashboard",
};

function ReposNotConnected() {
    return (
        <div className="flex flex-1 items-center justify-center p-6">
            <Empty className="max-w-md rounded-2xl border border-dashed border-border bg-card/40">
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <GithubLogoIcon weight="duotone" />
                    </EmptyMedia>
                    <EmptyTitle>Connection required</EmptyTitle>
                    <EmptyDescription>
                        Install the GitHub App to view the repositories available to
                        CodeAuditor-AI and start syncing codebases for review.
                    </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                    <Button asChild>
                        <Link href={DASHBOARD_ROUTES.github}>
                            <GithubLogoIcon />
                            Go to GitHub App
                            <ArrowRightIcon />
                        </Link>
                    </Button>
                </EmptyContent>
            </Empty>
        </div>
    );
}

export default async function DashboardReposPage() {
    const session = await requireAuth();
    const installation = await getInstallationStatus(session.user.id);

    const header = (
        <DashboardHeader
            title="Repositories"
            description="All public and private repositories available to the GitHub App."
        />
    );

    if (!installation.connected) {
        return (
            <>
                {header}
                <ReposNotConnected />
            </>
        );
    }

    return (
        <>
            {header}
            <RepoList />
        </>
    );
}
