import Link from "next/link";
import {
    ArrowRightIcon,
    GithubLogoIcon,
} from "@phosphor-icons/react/ssr";

import { Button } from "@/components/ui/button";
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from "@/components/ui/empty";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { cn } from "@/lib/utils";

type GithubConnectPromptProps = {
    title?: string;
    description?: string;
    className?: string;
};

/**
 * Shared disconnected state for dashboard pages that require a GitHub App
 * installation. Links the user to the GitHub App connection page.
 */
export function GithubConnectPrompt({
    title = "Connect GitHub",
    description = "Install the CodeAuditor-AI GitHub App to sync repositories and receive AI pull request reviews.",
    className,
}: GithubConnectPromptProps) {
    return (
        <div
            className={cn(
                "flex flex-1 items-center justify-center p-6",
                className
            )}
        >
            <Empty className="max-w-md rounded-2xl border border-dashed border-border bg-card/40">
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <GithubLogoIcon weight="duotone" />
                    </EmptyMedia>
                    <EmptyTitle>{title}</EmptyTitle>
                    <EmptyDescription>{description}</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                    <Button asChild>
                        <Link href={DASHBOARD_ROUTES.github}>
                            <GithubLogoIcon />
                            Connect GitHub
                            <ArrowRightIcon />
                        </Link>
                    </Button>
                </EmptyContent>
            </Empty>
        </div>
    );
}
