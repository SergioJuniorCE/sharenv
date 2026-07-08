import { Button } from "@sharenv/ui/components/button";
import { Link } from "@tanstack/react-router";
import { Authenticated, Unauthenticated } from "convex/react";
import { KeyRound } from "lucide-react";

import { UserMenu } from "./user-menu";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <Link to="/" className="group flex items-center gap-2.5 font-medium tracking-tight">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary/15 text-primary transition-colors group-hover:bg-primary/25">
            <KeyRound className="size-3.5" strokeWidth={2} />
          </span>
          <span>sharenv</span>
        </Link>

        <nav className="flex items-center gap-2">
          <Authenticated>
            <Link
              to="/dashboard"
              className="text-muted-foreground hover:text-foreground hidden px-3 py-1.5 text-sm transition-colors sm:inline-block"
              activeProps={{ className: "text-foreground" }}
            >
              Vault
            </Link>
            <UserMenu />
          </Authenticated>
          <Unauthenticated>
            <Button
              render={<Link to="/sign-in/$" />}
              variant="ghost"
              size="sm"
              className="active:scale-[0.98]"
            >
              Sign in
            </Button>
            <Button render={<Link to="/sign-up/$" />} size="sm" className="active:scale-[0.98]">
              Sign up
            </Button>
          </Unauthenticated>
        </nav>
      </div>
    </header>
  );
}
