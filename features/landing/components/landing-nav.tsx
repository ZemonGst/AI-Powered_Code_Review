import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { SIGN_IN_PATH } from "@/features/auth/utils";
import { UserMenuWithSession } from "@/features/auth/components/user-menu";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";

const NAV_LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#pricing", label: "Pricing" },
] as const;

type LandingNavProps = {
  signedIn: boolean;
};

export function LandingNav({ signedIn }: LandingNavProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <nav
        aria-label="Primary"
        className="page-container flex flex-wrap items-center gap-x-8 gap-y-2 py-4"
      >
        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <Image
            src="/logo2.svg"
            alt=""
            width={32}
            height={32}
            priority
            className="size-8"
          />
          <span className="type-h3">CodeAuditor-AI</span>
        </Link>

        <div className="order-last flex w-full items-center gap-8 md:order-none md:w-auto">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="type-caption text-muted-foreground transition-[transform,opacity] duration-200 ease-out hover:-translate-y-0.5 hover:opacity-80 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transform-none"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          {signedIn ? (
            <>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="hidden sm:inline-flex"
              >
                <Link href={DASHBOARD_ROUTES.overview}>Dashboard</Link>
              </Button>
              <UserMenuWithSession variant="compact" />
            </>
          ) : (
            <Button asChild variant="ghost" size="sm">
              <Link href={SIGN_IN_PATH}>Sign in</Link>
            </Button>
          )}
        </div>
      </nav>
    </header>
  );
}
