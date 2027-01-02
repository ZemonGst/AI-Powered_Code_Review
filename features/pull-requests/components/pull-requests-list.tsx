import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { GitPullRequestIcon } from "@phosphor-icons/react/ssr";

import {
    Empty,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from "@/components/ui/empty";
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { statusBadge } from "@/features/dashboard/lib/status-style";
import { getPullRequestStatusMeta } from "@/features/pull-requests/lib/status";
import type {
    PullRequestListResult,
    PullRequestSummary,
} from "@/features/pull-requests/types";

type PullRequestsListProps = {
    result: PullRequestListResult;
};

function pageHref(page: number) {
    if (page <= 1) {
        return DASHBOARD_ROUTES.pullRequest;
    }

    return `${DASHBOARD_ROUTES.pullRequest}?page=${page}`;
}

function PullRequestRow({ pullRequest }: { pullRequest: PullRequestSummary }) {
    const status = getPullRequestStatusMeta(pullRequest.status);
    const detailHref = `${DASHBOARD_ROUTES.pullRequest}/${pullRequest.id}`;

    return (
        <TableRow>
            <TableCell className="max-w-sm whitespace-normal">
                <Link
                    href={detailHref}
                    className="font-medium hover:underline"
                >
                    {pullRequest.title}
                </Link>
            </TableCell>
            <TableCell className="text-muted-foreground">
                {pullRequest.repoFullName}
            </TableCell>
            <TableCell className="text-muted-foreground">
                #{pullRequest.prNumber}
            </TableCell>
            <TableCell className="text-muted-foreground">
                {pullRequest.authorLogin
                    ? `@${pullRequest.authorLogin}`
                    : "—"}
            </TableCell>
            <TableCell>
                <span className={statusBadge(status.tone, "normal-case")}>
                    {status.label}
                </span>
            </TableCell>
            <TableCell className="text-right text-muted-foreground">
                <time dateTime={pullRequest.createdAt}>
                    {formatDistanceToNow(new Date(pullRequest.createdAt), {
                        addSuffix: true,
                    })}
                </time>
            </TableCell>
        </TableRow>
    );
}

export function PullRequestsList({ result }: PullRequestsListProps) {
    if (result.pullRequests.length === 0) {
        return (
            <div className="flex flex-1 items-center justify-center p-6">
                <Empty className="max-w-md rounded-2xl border border-dashed border-border bg-card/40">
                    <EmptyHeader>
                        <EmptyMedia variant="icon">
                            <GitPullRequestIcon weight="duotone" />
                        </EmptyMedia>
                        <EmptyTitle>No pull requests yet</EmptyTitle>
                        <EmptyDescription>
                            Open a pull request on a connected repository.
                            CodeAuditor-AI will review it and show the result
                            here.
                        </EmptyDescription>
                    </EmptyHeader>
                </Empty>
            </div>
        );
    }

    const start = (result.page - 1) * result.pageSize + 1;
    const end = Math.min(
        result.page * result.pageSize,
        result.totalCount
    );
    const totalPages = Math.max(result.totalPages, 1);

    return (
        <div className="flex flex-1 flex-col gap-4 p-6">
            <div className="flex items-center justify-between gap-4">
                <p className="type-caption text-muted-foreground">
                    {result.totalCount} pull request
                    {result.totalCount === 1 ? "" : "s"}
                </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Title</TableHead>
                            <TableHead>Repository</TableHead>
                            <TableHead>PR</TableHead>
                            <TableHead>Author</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Opened</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {result.pullRequests.map((pullRequest) => (
                            <PullRequestRow
                                key={pullRequest.id}
                                pullRequest={pullRequest}
                            />
                        ))}
                    </TableBody>
                </Table>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="type-caption text-muted-foreground">
                    Showing {start}–{end} of {result.totalCount}
                </p>
                <Pagination className="mx-0 w-auto justify-start sm:justify-end">
                    <PaginationContent>
                        {result.hasPreviousPage ? (
                            <PaginationItem>
                                <PaginationPrevious
                                    href={pageHref(result.page - 1)}
                                />
                            </PaginationItem>
                        ) : null}
                        <PaginationItem>
                            <span className="px-4 type-caption text-muted-foreground">
                                Page {result.page} of {totalPages}
                            </span>
                        </PaginationItem>
                        {result.hasNextPage ? (
                            <PaginationItem>
                                <PaginationNext
                                    href={pageHref(result.page + 1)}
                                />
                            </PaginationItem>
                        ) : null}
                    </PaginationContent>
                </Pagination>
            </div>
        </div>
    );
}
