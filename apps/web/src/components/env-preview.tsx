const lines = [
  {
    key: "DATABASE_URL",
    value: "postgres://user:***@db.internal:5432/app",
    tone: "value" as const,
  },
  { key: "STRIPE_SECRET_KEY", value: "sk_live_51Kx***", tone: "secret" as const },
  { key: "NEXT_PUBLIC_API_URL", value: "https://api.acme.dev", tone: "value" as const },
  { key: "CONVEX_DEPLOYMENT", value: "prod:swift-falcon-12", tone: "value" as const },
  { key: "DATABASE_URL", value: "postgres://***", tone: "secret" as const },
];

export function EnvPreview() {
  return (
    <div className="relative">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-8 rounded-3xl bg-primary/10 blur-3xl"
      />
      <div className="relative overflow-hidden rounded-xl border border-border/80 bg-card/90 shadow-[0_24px_80px_oklch(0_0_0_/_28%)] backdrop-blur-sm">
        <div className="flex items-center gap-2 border-b border-border/60 px-4 py-3">
          <div className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-red-500/70" />
            <span className="size-2.5 rounded-full bg-amber-500/70" />
            <span className="size-2.5 rounded-full bg-emerald-500/70" />
          </div>
          <span className="text-muted-foreground ml-2 font-mono text-[11px]">
            api.production.env
          </span>
        </div>
        <div className="space-y-1 p-4 font-mono text-[13px] leading-relaxed">
          {lines.map((line) => (
            <div key={line.key} className="flex flex-wrap gap-x-1">
              <span className="text-primary">{line.key}</span>
              <span className="text-muted-foreground">=</span>
              <span className={line.tone === "secret" ? "text-amber-400/90" : "text-foreground/80"}>
                {line.value}
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-border/60 bg-muted/30 px-4 py-2.5">
          <span className="text-muted-foreground font-mono text-[11px]">5 variables</span>
          <span className="text-primary font-mono text-[11px]">encrypted at rest</span>
        </div>
      </div>
    </div>
  );
}
