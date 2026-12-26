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
            <p className="text-sm text-muted-foreground">
                No review comment content was saved for this pull request.
            </p>
        );
    }

    return (
        <Streamdown
            mode="static"
            className="text-sm leading-relaxed text-foreground [&_details]:my-3 [&_details]:rounded-lg [&_details]:border [&_details]:border-border [&_details]:bg-muted/30 [&_details]:px-3 [&_details]:py-2 [&_summary]:cursor-pointer [&_summary]:text-sm [&_summary]:font-medium [&_summary]:text-foreground [&_summary]:marker:text-muted-foreground"
        >
            {reviewComment}
        </Streamdown>
    );
}
