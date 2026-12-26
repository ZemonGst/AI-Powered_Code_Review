import type { GithubInstallationStatus } from "@/features/dashboard/lib/types";
import {
    getInstallationStatus,
    getUserInstallationId,
} from "@/features/github/server/installation";
import {
    getRecentReviews,
    getRecentSyncs,
    type RecentReview,
    type RecentSync,
} from "@/features/overview/server/activity";
import {
    EMPTY_REPO_SUMMARY,
    getRepoSummary,
    type RepoSummary,
} from "@/features/overview/server/repo-summary";

export type OverviewData = {
    installation: GithubInstallationStatus;
    repoSummary: RepoSummary;
    recentReviews: RecentReview[];
    recentSyncs: RecentSync[];
};

/**
 * Loads all data needed by the dashboard overview page. Every data query is
 * scoped to the installation belonging to `userId`.
 */
export async function getOverview(userId: string): Promise<OverviewData> {
    const installation = await getInstallationStatus(userId);

    if (!installation.connected) {
        return {
            installation,
            repoSummary: { ...EMPTY_REPO_SUMMARY },
            recentReviews: [],
            recentSyncs: [],
        };
    }

    const installationId = await getUserInstallationId(userId);

    if (installationId === null) {
        // Keep the already-resolved installation status; if the installation row
        // is missing during a race, return an empty but consistent overview.
        return {
            installation,
            repoSummary: { ...EMPTY_REPO_SUMMARY },
            recentReviews: [],
            recentSyncs: [],
        };
    }

    const [repoSummary, recentReviews, recentSyncs] = await Promise.all([
        getRepoSummary(installationId),
        getRecentReviews(installationId),
        getRecentSyncs(installationId),
    ]);

    return {
        installation,
        repoSummary,
        recentReviews,
        recentSyncs,
    };
}
