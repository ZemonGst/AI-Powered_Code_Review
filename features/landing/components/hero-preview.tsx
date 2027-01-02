"use client";

import { useRef } from "react";
import {
  CheckCircle,
  GitPullRequest,
  Sparkle,
} from "@phosphor-icons/react";
import { motion, useScroll, useTransform } from "motion/react";

import { statusBadge } from "@/features/dashboard/lib/status-style";
import { usePrefersReducedMotion } from "@/features/landing/lib/use-prefers-reduced-motion";

const FINDINGS = [
  {
    severity: "High",
    tone: "danger" as const,
    title: "Missing authentication check",
    description:
      "The handler reads the request body before verifying the session, so unauthenticated callers can reach parsing logic.",
  },
  {
    severity: "Medium",
    tone: "warning" as const,
    title: "Unbounded request body",
    description:
      "Validate the payload size before calling req.json() to avoid large allocations on every request.",
  },
];

/**
 * Illustrative sample review shown in the hero. Scroll parallax only touches
 * transform; reduced-motion users get the static card.
 */
export function HeroPreview() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [24, -24]);

  return (
    <figure
      ref={containerRef}
      className="relative mx-auto w-full max-w-xl"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 -z-10 rounded-[2rem] bg-brand/10 blur-3xl"
      />

      <motion.div
        style={{ y: reduceMotion ? 0 : y }}
        className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl ring-1 ring-foreground/5"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border p-4">
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-brand/20 bg-brand/10 text-brand">
              <GitPullRequest className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="type-caption truncate text-muted-foreground">
                your-org / your-repo
              </p>
              <p className="type-h3 truncate">
                PR #24 · Add rate limiting to API routes
              </p>
            </div>
          </div>
          <span className={statusBadge("success", "shrink-0 normal-case")}>
            Reviewed
          </span>
        </div>

        <div className="flex flex-col gap-4 p-4">
          <div className="overflow-hidden rounded-xl border border-border bg-muted/40">
            <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-2">
              <span className="type-caption text-muted-foreground">
                src/app/api/route.ts
              </span>
              <span className="type-caption text-muted-foreground">
                3 files changed
              </span>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-xs leading-6">
              <code>
                <span className="block text-muted-foreground">
                  {"  export async function POST(req: Request) {"}
                </span>
                <span className="block rounded bg-brand/10 px-2 text-foreground">
                  {"+   const session = await requireSession(req);"}
                </span>
                <span className="block px-2 text-muted-foreground">
                  {"    const body = await req.json();"}
                </span>
                <span className="block text-muted-foreground">{"  }"}</span>
              </code>
            </pre>
          </div>

          <div className="flex items-center gap-2">
            <Sparkle className="size-4 text-brand" aria-hidden="true" />
            <p className="type-caption font-medium uppercase tracking-[0.18em] text-brand">
              AI review · 2 findings
            </p>
          </div>

          <ul className="flex flex-col gap-4">
            {FINDINGS.map((finding) => (
              <li
                key={finding.title}
                className="rounded-xl border border-border p-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <p className="type-body font-medium">{finding.title}</p>
                  <span
                    className={statusBadge(finding.tone, "shrink-0 normal-case")}
                  >
                    {finding.severity}
                  </span>
                </div>
                <p className="type-caption mt-2 text-muted-foreground">
                  {finding.description}
                </p>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2 rounded-xl border border-brand/20 bg-brand/5 px-4 py-2">
            <CheckCircle className="size-4 shrink-0 text-brand" aria-hidden="true" />
            <p className="type-caption text-muted-foreground">
              Posted to the pull request as a review comment and saved in your
              dashboard.
            </p>
          </div>
        </div>
      </motion.div>

      <figcaption className="type-caption mt-4 text-center text-muted-foreground">
        Illustrative sample review
      </figcaption>
    </figure>
  );
}
