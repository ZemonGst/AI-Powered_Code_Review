import type { statusBadgeClass } from "@/features/dashboard/lib/status-style";

type StatusTone = keyof typeof statusBadgeClass;

export type PullRequestStatusMeta = {
    label: string;
    tone: StatusTone;
    description: string;
};

const PULL_REQUEST_STATUS_META: Record<string, PullRequestStatusMeta> = {
    pending: {
        label: "Pending",
        tone: "warning",
        description:
            "This pull request is queued for review. The AI reviewer will start shortly.",
    },
    processing: {
        label: "Processing",
        tone: "info",
        description:
            "The AI reviewer is analyzing the pull request changes and preparing feedback.",
    },
    reviewed: {
        label: "Reviewed",
        tone: "success",
        description: "The AI review for this pull request is complete.",
    },
    rate_limited: {
        label: "Rate limited",
        tone: "danger",
        description:
            "The review could not finish because the AI provider rate limit was reached. A new push or reopened pull request can retry it.",
    },
};

function humanizeStatus(status: string) {
    return status
        .replace(/[_-]+/g, " ")
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function getPullRequestStatusMeta(
    status: string
): PullRequestStatusMeta {
    return (
        PULL_REQUEST_STATUS_META[status] ?? {
            label: humanizeStatus(status),
            tone: "neutral",
            description: "The review status for this pull request is unknown.",
        }
    );
}
