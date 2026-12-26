import { getUserInstallationId } from "@/features/github/server/installation";
import { prisma } from "@/lib/db";
import type {
    PullRequestDetails,
    PullRequestListResult,
    PullRequestSummary,
} from "@/features/pull-requests/types";

export const PULL_REQUESTS_PAGE_SIZE = 10;

const summarySelect = {
    id: true,
    repoFullName: true,
    prNumber: true,
    title: true,
    authorLogin: true,
    status: true,
    createdAt: true,
    updatedAt: true,
    reviewedAt: true,
} as const;

type SummaryRecord = {
    id: string;
    repoFullName: string;
    prNumber: number;
    title: string;
    authorLogin: string | null;
    status: string;
    createdAt: Date;
    updatedAt: Date;
    reviewedAt: Date | null;
};

function toSummary(record: SummaryRecord): PullRequestSummary {
    return {
        id: record.id,
        repoFullName: record.repoFullName,
        prNumber: record.prNumber,
        title: record.title,
        authorLogin: record.authorLogin,
        status: record.status,
        createdAt: record.createdAt.toISOString(),
        updatedAt: record.updatedAt.toISOString(),
        reviewedAt: record.reviewedAt?.toISOString() ?? null,
    };
}

function emptyPage(page: number, pageSize: number): PullRequestListResult {
    return {
        pullRequests: [],
        totalCount: 0,
        page,
        pageSize,
        totalPages: 0,
        hasPreviousPage: false,
        hasNextPage: false,
    };
}

type GetPullRequestsOptions = {
    page?: number;
    pageSize?: number;
};

function normalizePositiveInteger(value: number | undefined, fallback: number) {
    if (value === undefined || !Number.isFinite(value)) {
        return fallback;
    }

    return Math.max(1, Math.floor(value));
}

/**
 * Returns a paginated list of pull requests for the given user's GitHub
 * installation, newest first. Returns an empty page when the user has not
 * connected the GitHub App.
 */
export async function getPullRequests(
    userId: string,
    options: GetPullRequestsOptions | number = {}
): Promise<PullRequestListResult> {
    const pageOption = typeof options === "number" ? options : options.page;
    const pageSizeOption =
        typeof options === "number" ? undefined : options.pageSize;
    const page = normalizePositiveInteger(pageOption, 1);
    const pageSize = Math.min(
        100,
        normalizePositiveInteger(pageSizeOption, PULL_REQUESTS_PAGE_SIZE)
    );

    const installationId = await getUserInstallationId(userId);

    if (installationId === null) {
        return emptyPage(page, pageSize);
    }

    const where = { installationId };

    const [records, totalCount] = await Promise.all([
        prisma.pullRequest.findMany({
            where,
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            skip: (page - 1) * pageSize,
            take: pageSize,
            select: summarySelect,
        }),
        prisma.pullRequest.count({ where }),
    ]);

    const totalPages = Math.ceil(totalCount / pageSize);

    return {
        pullRequests: records.map(toSummary),
        totalCount,
        page,
        pageSize,
        totalPages,
        hasPreviousPage: page > 1,
        hasNextPage: page < totalPages,
    };
}

/**
 * Fetches one pull request by id scoped to the user's GitHub installation.
 * Returns null when the pull request does not exist or belongs to another user.
 */
export async function getPullRequestById(
    userId: string,
    id: string
): Promise<PullRequestDetails | null> {
    const installationId = await getUserInstallationId(userId);

    if (installationId === null) {
        return null;
    }

    const record = await prisma.pullRequest.findFirst({
        where: { id, installationId },
        select: {
            ...summarySelect,
            installationId: true,
            headSha: true,
            baseBranch: true,
            reviewComment: true,
        },
    });

    if (!record) {
        return null;
    }

    return {
        ...toSummary(record),
        installationId: record.installationId,
        headSha: record.headSha,
        baseBranch: record.baseBranch,
        reviewComment: record.reviewComment,
    };
}
