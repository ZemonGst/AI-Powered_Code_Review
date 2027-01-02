import Image from "next/image";
import Link from "next/link";

import { SIGN_IN_PATH } from "@/features/auth/utils";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";

const FOOTER_LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#pricing", label: "Pricing" },
] as const;

type LandingFooterProps = {
  signedIn: boolean;
};

export function LandingFooter({ signedIn }: LandingFooterProps) {
  return (
    <footer className="border-t border-border">
      <div className="page-container flex flex-col gap-8 py-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <Image
            src="/logo2.svg"
            alt=""
            width={24}
            height={24}
            className="size-6"
          />
          <span className="type-caption font-medium">CodeAuditor-AI</span>
        </div>

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center gap-x-6 gap-y-2"
        >
          {FOOTER_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="type-caption text-muted-foreground transition-[transform,opacity] duration-200 ease-out hover:-translate-y-0.5 hover:opacity-80 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transform-none"
            >
              {link.label}
            </a>
          ))}
          <Link
            href={signedIn ? DASHBOARD_ROUTES.overview : SIGN_IN_PATH}
            className="type-caption text-muted-foreground transition-[transform,opacity] duration-200 ease-out hover:-translate-y-0.5 hover:opacity-80 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transform-none"
          >
            {signedIn ? "Dashboard" : "Sign in"}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
