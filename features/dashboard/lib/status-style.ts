import { cn } from "@/lib/utils";

/** Background, border, and text colors for inline status badges. */
export const statusBadgeClass = {
  success:
    "border-green-500/40 bg-green-500/15 text-green-800 dark:text-green-400",
  warning:
    "border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-400",
  danger: "border-red-500/40 bg-red-500/15 text-red-700 dark:text-red-400",
  info: "border-blue-500/40 bg-blue-500/15 text-blue-700 dark:text-blue-400",
  neutral: "border-border bg-muted text-muted-foreground",
} as const;

/** Danger/warning button variants reserved for destructive or irreversible actions. */
export const statusButtonClass = {
  danger:
    "border-red-500/50 bg-red-500/10 text-red-700 hover:bg-red-500/20 dark:text-red-400 dark:hover:bg-red-500/20",
  warning:
    "border-amber-500/50 bg-amber-500/10 text-amber-800 hover:bg-amber-500/20 dark:text-amber-400",
} as const;

/**
 * Builds a complete className string for a small status badge pill.
 *
 * @param tone - Semantic color from `statusBadgeClass` keys.
 * @param className - Optional extra classes (e.g. `gap-1` when an icon is inside).
 * @returns A merged Tailwind class string ready for a `<span>`.
 */
export function statusBadge(
  tone: keyof typeof statusBadgeClass,
  className?: string
) {
  return cn(
    "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 type-caption font-medium capitalize",
    statusBadgeClass[tone],
    className
  );
}