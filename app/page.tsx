import type { Metadata } from "next";

import { getServerSession } from "@/features/auth/actions";
import { Features } from "@/features/landing/components/features";
import { FinalCta } from "@/features/landing/components/final-cta";
import { LandingFooter } from "@/features/landing/components/landing-footer";
import { LandingHero } from "@/features/landing/components/hero";
import { LandingNav } from "@/features/landing/components/landing-nav";
import { HowItWorks } from "@/features/landing/components/how-it-works";
import { Pricing } from "@/features/landing/components/pricing";

export const metadata: Metadata = {
  title: "CodeAuditor-AI — AI-powered pull request reviews",
  description:
    "Install the CodeAuditor-AI GitHub App to automatically review pull requests with codebase context and post structured feedback on GitHub.",
};

export default async function Home() {
  const session = await getServerSession();
  const signedIn = Boolean(session?.user);

  return (
    <div className="flex min-h-svh flex-1 flex-col bg-background">
      <LandingNav signedIn={signedIn} />
      <main className="flex-1">
        <LandingHero signedIn={signedIn} />
        <HowItWorks />
        <Features />
        <Pricing signedIn={signedIn} />
        <FinalCta signedIn={signedIn} />
      </main>
      <LandingFooter signedIn={signedIn} />
    </div>
  );
}
