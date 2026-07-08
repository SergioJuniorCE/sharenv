import { Button } from "@sharenv/ui/components/button";
import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import { Authenticated, AuthLoading, Unauthenticated } from "convex/react";
import { KeyRound } from "lucide-react";

export const Route = createFileRoute("/_auth")({
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <>
      <Authenticated>
        <Outlet />
      </Authenticated>
      <Unauthenticated>
        <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-5 px-4 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <KeyRound className="size-5" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Sign in to your vault</h1>
            <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
              Access personal and team .env projects after you authenticate.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              render={<Link to="/sign-in/$" />}
              variant="outline"
              className="active:scale-[0.98]"
            >
              Sign in
            </Button>
            <Button render={<Link to="/sign-up/$" />} className="active:scale-[0.98]">
              Sign up
            </Button>
          </div>
        </div>
      </Unauthenticated>
      <AuthLoading>
        <div className="text-muted-foreground mx-auto flex min-h-[40vh] items-center justify-center text-sm">
          Loading vault...
        </div>
      </AuthLoading>
    </>
  );
}
