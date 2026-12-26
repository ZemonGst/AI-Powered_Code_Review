import { prisma } from "@/lib/db";

export type RepoSummary = {
    total: number;
    synced: number;
    pending: number;
    syncing: number;
    failed: number;
    inProgress: number;
    totalChunks: number;
};

export const EMPTY_REPO_SUMMARY: RepoSummary = {
    total: 0,
    synced: 0,
    pending: 0,
    syncing: 0,
    failed: 0,
    inProgress: 0,
    totalChunks: 0,
};

/**
 * Counts repository sync records scoped to one GitHub installation.
 */
export async function getRepoSummary(
    installationId: number
): Promise<RepoSummary> {
    const groups = await prisma.repoSync.groupBy({
        by: ["status"],
        where: { installationId },
        _count: { _all: true },
        _sum: { chunkCount: true },
    });

    const summary: RepoSummary = { ...EMPTY_REPO_SUMMARY };

    for (const group of groups) {
        const count = group._count._all;

        summary.total += count;
        summary.totalChunks += group._sum.chunkCount ?? 0;

        if (group.status === "synced") {
            summary.synced = count;
        } else if (group.status === "pending") {
            summary.pending = count;
        } else if (group.status === "syncing") {
            summary.syncing = count;
        } else if (group.status === "failed") {
            summary.failed = count;
        }
    }

    summary.inProgress = summary.pending + summary.syncing;

    return summary;
}
