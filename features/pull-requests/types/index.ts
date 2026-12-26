/**
 * Pull request statuses persisted by the review pipeline.
 *
 * `PullRequest.status` is stored as a string so unknown/future values can still
 * be rendered safely by the UI.
 */
export type PullRequestStatus =
    | "pending"
    | "processing"
    | "reviewed"
    | "rate_limited";

/** A pull request row shown in the Pull Requests table. */
export type PullRequestSummary = {
    id: string;
    repoFullName: string;
    prNumber: number;
    title: string;
    authorLogin: string | null;
    status: string;
    createdAt: string;
    updatedAt: string;
    reviewedAt: string | null;
};

/** Full pull request details including the generated review markdown. */
export type PullRequestDetails = PullRequestSummary & {
    installationId: number;
    headSha: string;
    baseBranch: string;
    reviewComment: string | null;
};

/** One page of pull requests plus pagination metadata. */
export type PullRequestListResult = {
    pullRequests: PullRequestSummary[];
    totalCount: number;
    page: number;
    pageSize: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
};
