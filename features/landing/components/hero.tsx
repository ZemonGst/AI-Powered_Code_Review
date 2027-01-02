import Link from "next/link";
import { ArrowDown, ArrowRight, Sparkle } from "@phosphor-icons/react/ssr";

import { Button } from "@/components/ui/button";
import { SIGN_IN_PATH } from "@/features/auth/utils";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { HeroPreview } from "@/features/landing/components/hero-preview";

type LandingHeroProps = {
  signedIn: boolean;
};

export function LandingHero({ signedIn }: LandingHeroProps) {
  const primaryHref = signedIn
    ? DASHBOARD_ROUTES.overview
    : `${SIGN_IN_PATH}?callbackUrl=${DASHBOARD_ROUTES.overview}`;

  return (
    <section className="relative isolate overflow-hidden border-b border-border">
      <div
        aria-hidden="true"
        className="hero-glow pointer-events-none absolute inset-0 -z-10"
      />
      <div
        aria-hidden="true"
        className="hero-grid pointer-events-none absolute inset-0 -z-10"
      />

      <div className="page-container grid grid-cols-12 items-center gap-x-6 gap-y-12 py-16 md:py-24 lg:py-32">
        <div className="col-span-12 flex flex-col items-start gap-6 lg:col-span-6">
          <p className="type-caption inline-flex items-center gap-2 rounded-full border border-brand/25 bg-card px-4 py-2 font-medium text-brand">
            <Sparkle className="size-4" aria-hidden="true" />
            Automated GitHub pull request reviews
          </p>

          <h1 className="type-display">
            Catch code issues before they merge.
          </h1>

          <p className="type-body max-w-xl text-muted-foreground">
            CodeAuditor-AI installs as a GitHub App, reviews every new pull
            request using the diff and optional repository context, and posts
            structured feedback directly on the PR.
          </p>

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <Button asChild size="lg">
              <Link href={primaryHref}>
                {signedIn ? "Open dashboard" : "Sign in with GitHub"}
                <ArrowRight data-icon="inline-end" />
              </Link>
            </Button>
            <a
              href="#how-it-works"
              className="type-body inline-flex items-center gap-2 whitespace-nowrap px-2 text-muted-foreground transition-[transform,opacity] duration-200 ease-out hover:-translate-y-0.5 hover:opacity-80 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transform-none"
            >
              See how it works
              <ArrowDown className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-6">
          <HeroPreview />
        </div>
      </div>
    </section>
  );
}
