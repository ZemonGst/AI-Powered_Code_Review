import { prisma } from "@/lib/db";

export const RECENT_ACTIVITY_LIMIT = 5;

export type RecentReview = {
    id: string;
    title: string;
    repoFullName: string;
    prNumber: number;
    authorLogin: string | null;
    status: string;
    createdAt: string;
    updatedAt: string;
    reviewedAt: string | null;
};

export type RecentSync = {
    id: string;
    repoFullName: string;
    branch: string;
    status: string;
    chunkCount: number;
    createdAt: string;
    updatedAt: string;
    syncedAt: string | null;
};

function clampLimit(limit: number) {
    return Math.min(20, Math.max(1, Math.floor(limit)));
}

/**
 * Returns the most recently updated pull requests for one installation.
 */
export async function getRecentReviews(
    installationId: number,
    limit = RECENT_ACTIVITY_LIMIT
): Promise<RecentReview[]> {
    const records = await prisma.pullRequest.findMany({
        where: { installationId },
        orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
        take: clampLimit(limit),
        select: {
            id: true,
            title: true,
            repoFullName: true,
            prNumber: true,
            authorLogin: true,
            status: true,
            createdAt: true,
            updatedAt: true,
            reviewedAt: true,
        },
    });

    return records.map((record) => ({
        id: record.id,
        title: record.title,
        repoFullName: record.repoFullName,
        prNumber: record.prNumber,
        authorLogin: record.authorLogin,
        status: record.status,
        createdAt: record.createdAt.toISOString(),
        updatedAt: record.updatedAt.toISOString(),
        reviewedAt: record.reviewedAt?.toISOString() ?? null,
    }));
}

/**
 * Returns the most recently updated repository syncs for one installation.
 */
export async function getRecentSyncs(
    installationId: number,
    limit = RECENT_ACTIVITY_LIMIT
): Promise<RecentSync[]> {
    const records = await prisma.repoSync.findMany({
        where: { installationId },
        orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
        take: clampLimit(limit),
        select: {
            id: true,
            repoFullName: true,
            branch: true,
            status: true,
            chunkCount: true,
            createdAt: true,
            updatedAt: true,
            syncedAt: true,
        },
    });

    return records.map((record) => ({
        id: record.id,
        repoFullName: record.repoFullName,
        branch: record.branch,
        status: record.status,
        chunkCount: record.chunkCount,
        createdAt: record.createdAt.toISOString(),
        updatedAt: record.updatedAt.toISOString(),
        syncedAt: record.syncedAt?.toISOString() ?? null,
    }));
}
