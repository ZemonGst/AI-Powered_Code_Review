import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/ssr";

import { Button } from "@/components/ui/button";
import { SIGN_IN_PATH } from "@/features/auth/utils";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";

type FinalCtaProps = {
  signedIn: boolean;
};

export function FinalCta({ signedIn }: FinalCtaProps) {
  const primaryHref = signedIn
    ? DASHBOARD_ROUTES.overview
    : `${SIGN_IN_PATH}?callbackUrl=${DASHBOARD_ROUTES.overview}`;
  const secondaryHref = signedIn
    ? DASHBOARD_ROUTES.github
    : "#how-it-works";

  return (
    <section className="py-16 md:py-24">
      <div className="page-container">
        <div className="relative isolate overflow-hidden rounded-3xl border border-border bg-card px-6 py-12 md:px-12 md:py-16">
          <div
            aria-hidden="true"
            className="hero-glow pointer-events-none absolute inset-0 -z-10"
          />

          <div className="grid grid-cols-12 items-center gap-x-6 gap-y-8">
            <div className="col-span-12 flex flex-col gap-4 lg:col-span-7">
              <h2 className="type-h2">
                Put automated reviews on your next pull request.
              </h2>
              <p className="type-body max-w-2xl text-muted-foreground">
                Install the GitHub App, sync a repository, and let
                CodeAuditor-AI review new pull requests while you keep
                shipping.
              </p>
            </div>

            <div className="col-span-12 flex flex-col items-start gap-4 sm:flex-row sm:items-center lg:col-span-5 lg:justify-end">
              <Button asChild size="lg">
                <Link href={primaryHref}>
                  {signedIn ? "Open dashboard" : "Sign in with GitHub"}
                  <ArrowRight data-icon="inline-end" />
                </Link>
              </Button>
              <Link
                href={secondaryHref}
                className="type-body whitespace-nowrap text-muted-foreground transition-[transform,opacity] duration-200 ease-out hover:-translate-y-0.5 hover:opacity-80 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transform-none"
              >
                {signedIn ? "Install GitHub App" : "See how it works"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
