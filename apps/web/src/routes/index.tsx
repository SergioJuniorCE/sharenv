import { Button } from "@sharenv/ui/components/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Authenticated, Unauthenticated } from "convex/react";
import { ClipboardCopy, FolderKey, Lock, Shield, Users } from "lucide-react";

import { EnvPreview } from "../components/env-preview";

export const Route = createFileRoute("/")({
  component: HomePage,
});

const stackLogos = [
  { name: "GitHub", slug: "github" },
  { name: "Vercel", slug: "vercel" },
  { name: "Docker", slug: "docker" },
  { name: "Stripe", slug: "stripe" },
  { name: "Node.js", slug: "nodedotjs" },
] as const;

function HomePage() {
  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden
        className="glow-emerald pointer-events-none absolute inset-x-0 top-0 h-[520px]"
      />

      <section className="mx-auto grid min-h-[100dvh] max-w-7xl items-center gap-12 px-4 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
        <div className="max-w-xl">
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl lg:text-[3.25rem] lg:leading-[1.05]">
            Your team&apos;s .env files, in one vault
          </h1>
          <p className="text-muted-foreground mt-5 max-w-[52ch] text-base leading-relaxed">
            Store dev, staging, and production variables per project. Share with your team, copy to
            clipboard, or download a .env in seconds.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Unauthenticated>
              <Button render={<Link to="/sign-up/$" />} size="lg" className="active:scale-[0.98]">
                Get started
              </Button>
              <Button
                render={<Link to="/sign-in/$" />}
                variant="outline"
                size="lg"
                className="active:scale-[0.98]"
              >
                Sign in
              </Button>
            </Unauthenticated>
            <Authenticated>
              <Button render={<Link to="/dashboard" />} size="lg" className="active:scale-[0.98]">
                Open vault
              </Button>
            </Authenticated>
          </div>
        </div>

        <div className="lg:justify-self-end lg:pt-4">
          <EnvPreview />
        </div>
      </section>

      <section className="border-y border-border/60 bg-card/30">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center">
          <p className="text-muted-foreground text-sm">Works with the tools you already ship</p>
          <div className="flex flex-wrap items-center gap-8">
            {stackLogos.map((logo) => (
              <img
                key={logo.slug}
                src={`https://cdn.simpleicons.org/${logo.slug}/a1a1aa`}
                alt={logo.name}
                width={22}
                height={22}
                className="opacity-50 transition-opacity hover:opacity-80"
                loading="lazy"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 lg:py-24">
        <h2 className="max-w-lg text-2xl font-semibold tracking-tight md:text-3xl">
          Built for how engineers actually work
        </h2>

        <div className="mt-10 grid gap-4 md:grid-cols-6 md:grid-rows-2">
          <FeatureTile
            className="md:col-span-3 md:row-span-2"
            icon={<FolderKey className="size-5" />}
            title="Project-based vaults"
            description="One vault per repo or service. Spin up dev, staging, and production environments without juggling files in Slack."
            variant="accent"
          />
          <FeatureTile
            className="md:col-span-3"
            icon={<Users className="size-5" />}
            title="Role-based team access"
            description="Owners, editors, and viewers. Share only what each teammate needs."
          />
          <FeatureTile
            className="md:col-span-2"
            icon={<ClipboardCopy className="size-5" />}
            title=".env native"
            description="Paste, merge, copy, or download. No custom format to learn."
          />
          <FeatureTile
            className="md:col-span-1"
            icon={<Shield className="size-5" />}
            title="Encrypted"
            description="Values encrypted server-side before they hit the database."
            variant="muted"
          />
        </div>
      </section>

      <section className="border-t border-border/60">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-16 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-primary">
              <Lock className="size-4" />
              <span className="font-mono text-xs">AES-256 at rest</span>
            </div>
            <p className="max-w-md text-lg font-medium tracking-tight">
              Keys stay readable for quick scanning. Values stay protected.
            </p>
          </div>
          <Unauthenticated>
            <Button
              render={<Link to="/sign-up/$" />}
              size="lg"
              className="shrink-0 active:scale-[0.98]"
            >
              Get started
            </Button>
          </Unauthenticated>
          <Authenticated>
            <Button
              render={<Link to="/dashboard" />}
              size="lg"
              className="shrink-0 active:scale-[0.98]"
            >
              Go to vault
            </Button>
          </Authenticated>
        </div>
      </section>
    </div>
  );
}

function FeatureTile({
  icon,
  title,
  description,
  className = "",
  variant = "default",
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  className?: string;
  variant?: "default" | "accent" | "muted";
}) {
  const surface =
    variant === "accent"
      ? "border-primary/20 bg-accent/40"
      : variant === "muted"
        ? "border-border/60 bg-muted/30"
        : "border-border/80 bg-card/60";

  return (
    <article
      className={`flex flex-col justify-between rounded-xl border p-6 transition-colors hover:border-primary/30 ${surface} ${className}`}
    >
      <div className="text-primary mb-4 flex size-10 items-center justify-center rounded-lg bg-primary/10">
        {icon}
      </div>
      <div>
        <h3 className="text-lg font-medium tracking-tight">{title}</h3>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{description}</p>
      </div>
    </article>
  );
}
