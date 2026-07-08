import { api } from "@sharenv/backend/convex/_generated/api";
import type { Doc, Id } from "@sharenv/backend/convex/_generated/dataModel";
import { Button } from "@sharenv/ui/components/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@sharenv/ui/components/empty";
import { Input } from "@sharenv/ui/components/input";
import { Label } from "@sharenv/ui/components/label";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery } from "convex/react";
import { ArrowLeft, FolderKey, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ProjectCard } from "../../components/project-card";

export const Route = createFileRoute("/_auth/teams/$teamId")({
  component: TeamPage,
});

function TeamPage() {
  const { teamId } = Route.useParams();
  const team = useQuery(api.teams.get, { teamId: teamId as Id<"teams"> });
  const projects = useQuery(api.projects.listByTeam, {
    teamId: teamId as Id<"teams">,
  }) as Doc<"projects">[] | undefined;
  const createProject = useMutation(api.projects.createForTeam);
  const removeProject = useMutation(api.projects.remove);

  const [projectName, setProjectName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const canWrite = team?.role === "owner" || team?.role === "editor";
  const canDelete = team?.role === "owner";

  async function handleCreateProject(event: React.FormEvent) {
    event.preventDefault();
    if (!projectName.trim()) return;

    setIsCreating(true);
    try {
      await createProject({
        teamId: teamId as Id<"teams">,
        name: projectName.trim(),
      });
      setProjectName("");
      toast.success("Project created");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create project");
    } finally {
      setIsCreating(false);
    }
  }

  async function handleDeleteProject(projectId: Id<"projects">) {
    if (!confirm("Delete this project and all its secrets?")) return;

    try {
      await removeProject({ projectId });
      toast.success("Project deleted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete project");
    }
  }

  if (team === undefined || projects === undefined) {
    return <div className="container mx-auto max-w-5xl px-4 py-8">Loading...</div>;
  }

  if (team === null) {
    return <div className="container mx-auto max-w-5xl px-4 py-8">Team not found</div>;
  }

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <div className="mb-8 flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          render={<Link to="/dashboard" />}
          aria-label="Back to dashboard"
        >
          <ArrowLeft />
        </Button>
        <div>
          <h1 className="text-lg font-semibold tracking-tight">{team.name}</h1>
          <p className="text-muted-foreground text-sm capitalize">{team.role} access</p>
        </div>
      </div>

      {canWrite ? (
        <form
          onSubmit={handleCreateProject}
          className="mb-6 flex flex-col gap-3 rounded-none border border-dashed p-4 sm:flex-row sm:items-end"
        >
          <div className="grid flex-1 gap-1.5">
            <Label htmlFor="team-project-name">New team project</Label>
            <Input
              id="team-project-name"
              placeholder="shared-api, infra..."
              value={projectName}
              onChange={(event) => setProjectName(event.target.value)}
            />
          </div>
          <Button type="submit" disabled={isCreating || !projectName.trim()}>
            <Plus data-icon="inline-start" />
            Create project
          </Button>
        </form>
      ) : null}

      {projects.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FolderKey />
            </EmptyMedia>
            <EmptyTitle>No team projects yet</EmptyTitle>
            <EmptyDescription>
              {canWrite
                ? "Create a project to start sharing environment variables with your team."
                : "An editor or owner can create projects for this team."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard
              key={project._id}
              projectId={project._id}
              name={project.name}
              description={project.description}
              scope="team"
              canDelete={canDelete}
              onDelete={canDelete ? () => handleDeleteProject(project._id) : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
