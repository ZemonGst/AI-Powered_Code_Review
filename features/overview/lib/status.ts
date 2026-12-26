import type { statusBadgeClass } from "@/features/dashboard/lib/status-style";

type StatusTone = keyof typeof statusBadgeClass;

export type SyncStatusMeta = {
    label: string;
    tone: StatusTone;
};

const SYNC_STATUS_META: Record<string, SyncStatusMeta> = {
    pending: { label: "Pending", tone: "warning" },
    syncing: { label: "Syncing", tone: "info" },
    synced: { label: "Synced", tone: "success" },
    failed: { label: "Failed", tone: "danger" },
};

function humanizeStatus(status: string) {
    return status
        .replace(/[_-]+/g, " ")
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function getSyncStatusMeta(status: string): SyncStatusMeta {
    return (
        SYNC_STATUS_META[status] ?? {
            label: humanizeStatus(status),
            tone: "neutral",
        }
    );
}
