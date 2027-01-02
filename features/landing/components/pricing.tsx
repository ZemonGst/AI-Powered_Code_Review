import Link from "next/link";
import { Check } from "@phosphor-icons/react/ssr";

import { Button } from "@/components/ui/button";
import { SIGN_IN_PATH } from "@/features/auth/utils";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import type { SubscriptionPlan } from "@/features/dashboard/lib/types";
import { PLAN_DETAILS } from "@/features/settings/lib/plan-details";

const PLAN_ORDER: SubscriptionPlan[] = ["free", "pro"];

const PLAN_COPY: Record<
  SubscriptionPlan,
  { summary: string; signedOutCta: string; signedInCta: string }
> = {
  free: {
    summary: "Start with automated AI reviews on your connected repositories.",
    signedOutCta: "Start with Free",
    signedInCta: "Open dashboard",
  },
  pro: {
    summary: "Unlimited AI reviews for repositories with frequent pull requests.",
    signedOutCta: "Get started with Pro",
    signedInCta: "Manage plan",
  },
};

type PricingProps = {
  signedIn: boolean;
};

export function Pricing({ signedIn }: PricingProps) {
  return (
    <section
      id="pricing"
      className="scroll-mt-24 border-b border-border py-16 md:py-24"
    >
      <div className="page-container flex flex-col gap-12">
        <div className="grid grid-cols-12 gap-x-6 gap-y-4">
          <div className="col-span-12 flex flex-col gap-4 lg:col-span-8">
            <p className="type-caption font-medium uppercase tracking-[0.18em] text-brand">
              Pricing
            </p>
            <h2 className="type-h2">
              Start free, upgrade when your pull requests outgrow the limit.
            </h2>
            <p className="type-body max-w-2xl text-muted-foreground">
              Every plan includes the GitHub App integration and dashboard. Pro
              subscriptions are billed through Razorpay and can be managed from
              Settings.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4">
          {PLAN_ORDER.map((plan) => {
            const details = PLAN_DETAILS[plan];
            const copy = PLAN_COPY[plan];
            const isPro = plan === "pro";
            const href = signedIn
              ? isPro
                ? DASHBOARD_ROUTES.settings
                : DASHBOARD_ROUTES.overview
              : `${SIGN_IN_PATH}?callbackUrl=${
                  isPro ? DASHBOARD_ROUTES.settings : DASHBOARD_ROUTES.overview
                }`;

            return (
              <article
                key={plan}
                className={`col-span-12 flex flex-col gap-6 rounded-2xl border bg-card p-6 md:col-span-6 md:p-8 ${
                  isPro
                    ? "border-brand/40 ring-1 ring-brand/20"
                    : "border-border"
                }`}
              >
                <div className="flex flex-col gap-2">
                  <h3 className="type-h3">{details.label}</h3>
                  <p className="type-body text-muted-foreground">
                    {copy.summary}
                  </p>
                </div>

                <ul className="flex flex-1 flex-col gap-4">
                  {details.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check
                        className="mt-1 size-4 shrink-0 text-brand"
                        weight="bold"
                        aria-hidden="true"
                      />
                      <span className="type-body">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  asChild
                  variant={isPro ? "default" : "outline"}
                  size="lg"
                  className="w-full"
                >
                  <Link href={href}>
                    {signedIn ? copy.signedInCta : copy.signedOutCta}
                  </Link>
                </Button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
