/**
 * Top bar shown on every dashboard page.
 *
 * Contains the sidebar toggle (for mobile/collapsed mode) and the page
 * title + optional description passed by each route's `page.tsx`.
 */

"use client";

import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

type DashboardHeaderProps = {
  title: string;
  description?: string;
};

/**
 * Renders the sticky dashboard page header with sidebar trigger.
 *
 * @param title - Primary heading (e.g. "Repositories").
 * @param description - Optional subtitle shown below the title.
 * @returns A `<header>` element with sidebar toggle and title block.
 */
export function DashboardHeader({ title, description }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex min-h-16 shrink-0 items-center gap-2 border-b border-border bg-background/85 px-4 py-4 backdrop-blur supports-[backdrop-filter]:bg-background/75 md:px-6">
      {/* Opens/closes the sidebar on smaller screens or icon-collapsed mode */}
      <SidebarTrigger className="-ml-1 size-10" />
      <Separator orientation="vertical" className="mr-2 h-8" />
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="type-h2 truncate">{title}</h1>
        {description ? (
          <p className="type-caption truncate text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
    </header>
  );
}