"use client";

import { useRef } from "react";
import {
  ChatCircleDots,
  GitPullRequest,
  MagnifyingGlass,
} from "@phosphor-icons/react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";

import { usePrefersReducedMotion } from "@/features/landing/lib/use-prefers-reduced-motion";

const STEPS = [
  {
    index: "01",
    title: "PR opened",
    description:
      "A pull request is opened, updated, or reopened on a repository with the GitHub App installed. A signed webhook queues the review.",
    icon: GitPullRequest,
  },
  {
    index: "02",
    title: "Analyzed",
    description:
      "The diff is split into chunks and searched alongside indexed repository context, then the reviewer drafts structured feedback across correctness, security, performance, and maintainability.",
    icon: MagnifyingGlass,
  },
  {
    index: "03",
    title: "Reviewed",
    description:
      "The review is posted as a comment on the pull request and saved in the dashboard with its status and full markdown output.",
    icon: ChatCircleDots,
  },
] as const;

type Step = (typeof STEPS)[number];

function StepCard({
  step,
  index,
  progress,
  reduceMotion,
}: {
  step: Step;
  index: number;
  progress: MotionValue<number>;
  reduceMotion: boolean;
}) {
  const start = 0.08 + index * 0.28;
  const end = start + 0.28;
  const opacity = useTransform(progress, [start, end], [0.55, 1]);
  const scale = useTransform(progress, [start, end], [0.9, 1]);
  const Icon = step.icon;

  return (
    <div className="flex h-full flex-col gap-4">
      <motion.span
        className="relative z-10 flex size-8 items-center justify-center rounded-full border-2 border-brand bg-background text-brand md:shadow-[0_0_0_8px_var(--background)]"
        style={{
          opacity: reduceMotion ? 1 : opacity,
          scale: reduceMotion ? 1 : scale,
        }}
      >
        <Icon className="size-4" aria-hidden="true" />
      </motion.span>

      <div className="flex flex-1 flex-col gap-2 rounded-2xl border border-border bg-card p-6">
        <p className="type-caption font-medium uppercase tracking-[0.18em] text-brand">
          {step.index}
        </p>
        <h3 className="type-h3">{step.title}</h3>
        <p className="type-body text-muted-foreground">{step.description}</p>
      </div>
    </div>
  );
}

/**
 * Scroll-linked "PR opened → Analyzed → Reviewed" progress line.
 * Progress is drawn with scaleX and node opacity/scale only.
 */
export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 75%", "end 65%"],
  });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0.02, 1]);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="scroll-mt-24 border-b border-border py-16 md:py-24"
    >
      <div className="page-container flex flex-col gap-12">
        <div className="grid grid-cols-12 gap-x-6 gap-y-4">
          <div className="col-span-12 flex flex-col gap-4 lg:col-span-8">
            <p className="type-caption font-medium uppercase tracking-[0.18em] text-brand">
              How it works
            </p>
            <h2 className="type-h2">
              From pull request to review comment, automatically.
            </h2>
            <p className="type-body max-w-2xl text-muted-foreground">
              Every review runs as a background job so your pull request stays
              responsive while the analysis happens.
            </p>
          </div>
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-4 hidden h-0.5 bg-border md:block"
          >
            <motion.div
              className="h-full w-full origin-left bg-brand"
              style={{ scaleX: reduceMotion ? 1 : lineScale }}
            />
          </div>

          <ol className="relative grid grid-cols-12 gap-x-6 gap-y-8">
            {STEPS.map((step, index) => (
              <li key={step.title} className="col-span-12 md:col-span-4">
                <StepCard
                  step={step}
                  index={index}
                  progress={scrollYProgress}
                  reduceMotion={Boolean(reduceMotion)}
                />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
