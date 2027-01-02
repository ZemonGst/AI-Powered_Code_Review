"use client";

import { Streamdown } from "streamdown";

type AiReviewMarkdownProps = {
    reviewComment: string;
};

/**
 * Renders the AI-generated review comment as static Markdown using Streamdown.
 * Default rehype plugins include raw HTML support plus sanitization, so
 * collapsible `<details>`/`<summary>` sections work safely.
 */
export function AiReviewMarkdown({ reviewComment }: AiReviewMarkdownProps) {
    if (!reviewComment.trim()) {
        return (
            <p className="type-body text-muted-foreground">
                No review comment content was saved for this pull request.
            </p>
        );
    }

    return (
        <Streamdown
            mode="static"
            className="type-body text-foreground [&_details]:my-4 [&_details]:rounded-xl [&_details]:border [&_details]:border-border [&_details]:bg-muted/30 [&_details]:px-4 [&_details]:py-2 [&_summary]:cursor-pointer [&_summary]:type-caption [&_summary]:font-medium [&_summary]:text-foreground [&_summary]:marker:text-muted-foreground"
        >
            {reviewComment}
        </Streamdown>
    );
}
