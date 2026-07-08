import { createFileRoute, redirect } from "@tanstack/react-router";

import { AuthForm } from "../components/auth-form";

export const Route = createFileRoute("/sign-up/$")({
  component: Page,
  beforeLoad: ({ context }) => {
    if (context.isAuthenticated) {
      throw redirect({ to: "/dashboard" });
    }
  },
});

function Page() {
  return (
    <div className="flex min-h-full items-center justify-center px-4 py-12">
      <AuthForm mode="sign-up" />
    </div>
  );
}
