import { Button } from "@sharenv/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@sharenv/ui/components/dropdown-menu";
import { convexQuery } from "@convex-dev/react-query";
import { api } from "@sharenv/backend/convex/_generated/api";
import { useQuery } from "@tanstack/react-query";
import { LogOut, UserRound } from "lucide-react";

import { authClient } from "../lib/auth-client";

export function UserMenu() {
  const { data: user } = useQuery(convexQuery(api.auth.getCurrentUser, {}));

  const handleSignOut = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          location.reload();
        },
      },
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="rounded-full active:scale-[0.98]"
            aria-label="Account menu"
          >
            <UserRound className="size-4" />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <p className="text-sm font-medium">{user?.name ?? "Account"}</p>
          {user?.email ? (
            <p className="text-muted-foreground truncate text-xs">{user.email}</p>
          ) : null}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut className="size-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
