import { api } from "@sharenv/backend/convex/_generated/api";
import type { Doc } from "@sharenv/backend/convex/_generated/dataModel";
import { Button } from "@sharenv/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@sharenv/ui/components/card";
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
import { FolderKey, Plus, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ProjectCard } from "../../components/project-card";

export const Route = createFileRoute("/_auth/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  const personalProjects = useQuery(api.projects.listPersonal) as Doc<"projects">[] | undefined;
  const teams = useQuery(api.teams.list) as
    | Array<Doc<"teams"> & { role: "owner" | "editor" | "viewer" }>
    | undefined;
  const createPersonalProject = useMutation(api.projects.createPersonal);
  const createTeam = useMutation(api.teams.create);
  const removeProject = useMutation(api.projects.remove);

  const [projectName, setProjectName] = useState("");
  const [teamName, setTeamName] = useState("");
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [isCreatingTeam, setIsCreatingTeam] = useState(false);

  async function handleCreateProject(event: React.FormEvent) {
    event.preventDefault();
    if (!projectName.trim()) return;

    setIsCreatingProject(true);
    try {
      await createPersonalProject({ name: projectName.trim() });
      setProjectName("");
      toast.success("Project created");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create project");
    } finally {
      setIsCreatingProject(false);
    }
  }

  async function handleCreateTeam(event: React.FormEvent) {
    event.preventDefault();
    if (!teamName.trim()) return;

    setIsCreatingTeam(true);
    try {
      await createTeam({ name: teamName.trim() });
      setTeamName("");
      toast.success("Team created");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create team");
    } finally {
      setIsCreatingTeam(false);
    }
  }

  async function handleDeleteProject(projectId: Parameters<typeof removeProject>[0]["projectId"]) {
    if (!confirm("Delete this project and all its secrets?")) return;

    try {
      await removeProject({ projectId });
      toast.success("Project deleted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete project");
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 lg:py-12">
      <div className="mb-10 border-b border-border/60 pb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Vault</h1>
        <p className="text-muted-foreground mt-2 max-w-lg text-sm leading-relaxed">
          Personal and team projects for dev, staging, and production variables.
        </p>
      </div>

      <div className="grid gap-12">
        <section className="grid gap-5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FolderKey className="size-4" />
            </span>
            <h2 className="text-lg font-medium tracking-tight">Personal projects</h2>
          </div>

          <form
            onSubmit={handleCreateProject}
            className="flex flex-col gap-3 rounded-xl border border-dashed border-border/80 bg-card/40 p-4 sm:flex-row sm:items-end"
          >
            <div className="grid flex-1 gap-1.5">
              <Label htmlFor="project-name">New project</Label>
              <Input
                id="project-name"
                placeholder="api, web, mobile..."
                value={projectName}
                onChange={(event) => setProjectName(event.target.value)}
              />
            </div>
            <Button type="submit" disabled={isCreatingProject || !projectName.trim()}>
              <Plus data-icon="inline-start" />
              Create project
            </Button>
          </form>

          {personalProjects === undefined ? (
            <ProjectsSkeleton />
          ) : personalProjects.length === 0 ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <FolderKey />
                </EmptyMedia>
                <EmptyTitle>No personal projects yet</EmptyTitle>
                <EmptyDescription>
                  Create a project to store development, staging, and production env vars.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {personalProjects.map((project) => (
                <ProjectCard
                  key={project._id}
                  projectId={project._id}
                  name={project.name}
                  description={project.description}
                  scope="personal"
                  canDelete
                  onDelete={() => handleDeleteProject(project._id)}
                />
              ))}
            </div>
          )}
        </section>

        <section className="grid gap-5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Users className="size-4" />
            </span>
            <h2 className="text-lg font-medium tracking-tight">Teams</h2>
          </div>

          <form
            onSubmit={handleCreateTeam}
            className="flex flex-col gap-3 rounded-xl border border-dashed border-border/80 bg-card/40 p-4 sm:flex-row sm:items-end"
          >
            <div className="grid flex-1 gap-1.5">
              <Label htmlFor="team-name">New team</Label>
              <Input
                id="team-name"
                placeholder="Acme Engineering"
                value={teamName}
                onChange={(event) => setTeamName(event.target.value)}
              />
            </div>
            <Button type="submit" disabled={isCreatingTeam || !teamName.trim()}>
              <Plus data-icon="inline-start" />
              Create team
            </Button>
          </form>

          {teams === undefined ? (
            <ProjectsSkeleton />
          ) : teams.length === 0 ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Users />
                </EmptyMedia>
                <EmptyTitle>No teams yet</EmptyTitle>
                <EmptyDescription>
                  Teams let you share .env files with collaborators using role-based access.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {teams.map((team) => (
                <Card
                  key={team._id}
                  className="border-border/80 bg-card/60 transition-colors hover:border-primary/30"
                >
                  <CardHeader className="grid-cols-1 gap-3">
                    <div className="flex items-start gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Users className="size-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <CardTitle className="truncate">{team.name}</CardTitle>
                        <CardDescription className="capitalize">{team.role} access</CardDescription>
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button
                        render={<Link to="/teams/$teamId" params={{ teamId: team._id }} />}
                        size="sm"
                      >
                        Open
                      </Button>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function ProjectsSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {[0, 1].map((index) => (
        <Card key={index}>
          <CardContent className="h-20 animate-pulse bg-muted/40" />
        </Card>
      ))}
    </div>
  );
}
