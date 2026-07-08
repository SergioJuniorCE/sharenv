import { Button } from "@sharenv/ui/components/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@sharenv/ui/components/card";
import { Link } from "@tanstack/react-router";
import { FolderKey, Trash2 } from "lucide-react";

type ProjectCardProps = {
  projectId: string;
  name: string;
  description?: string;
  scope: "personal" | "team";
  canDelete?: boolean;
  onDelete?: () => void;
};

export function ProjectCard({
  projectId,
  name,
  description,
  scope,
  canDelete,
  onDelete,
}: ProjectCardProps) {
  return (
    <Card className="border-border/80 bg-card/60 transition-colors hover:border-primary/30">
      <CardHeader className="grid-cols-1 gap-3">
        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <FolderKey className="size-4" />
          </div>
          <div className="min-w-0 flex-1">
            <CardTitle className="truncate">{name}</CardTitle>
            <CardDescription>
              {description || (scope === "personal" ? "Personal vault" : "Team project")}
            </CardDescription>
          </div>
        </div>
        <div className="flex items-center justify-end gap-1">
          {canDelete && onDelete ? (
            <Button variant="ghost" size="icon-sm" onClick={onDelete} aria-label={`Delete ${name}`}>
              <Trash2 className="size-3.5" />
            </Button>
          ) : null}
          <Button
            render={
              <Link to="/projects/$projectId" params={{ projectId }} search={{ env: undefined }} />
            }
            size="sm"
          >
            Open
          </Button>
        </div>
      </CardHeader>
    </Card>
  );
}
