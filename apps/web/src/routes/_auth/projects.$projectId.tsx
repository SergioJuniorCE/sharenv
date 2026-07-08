import { api } from "@sharenv/backend/convex/_generated/api";
import type { Doc, Id } from "@sharenv/backend/convex/_generated/dataModel";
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
import { Textarea } from "@sharenv/ui/components/textarea";
import { cn } from "@sharenv/ui/lib/utils";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery } from "convex/react";
import {
  ArrowLeft,
  ClipboardCopy,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_auth/projects/$projectId")({
  component: ProjectPage,
  validateSearch: (search: Record<string, unknown>) => ({
    env: typeof search.env === "string" ? search.env : undefined,
  }),
});

function ProjectPage() {
  const { projectId } = Route.useParams();
  const { env: envSlug } = Route.useSearch();

  const project = useQuery(api.projects.get, { projectId: projectId as Id<"projects"> });
  const environments = useQuery(api.environments.listByProject, {
    projectId: projectId as Id<"projects">,
  }) as Doc<"environments">[] | undefined;

  const activeEnvironment = useMemo(() => {
    if (!environments?.length) return undefined;
    if (envSlug) {
      return environments.find((environment) => environment.slug === envSlug) ?? environments[0];
    }
    return environments[0];
  }, [environments, envSlug]);

  const secrets = useQuery(
    api.secrets.listByEnvironment,
    activeEnvironment ? { environmentId: activeEnvironment._id } : "skip",
  ) as
    | Array<{
        _id: Id<"secrets">;
        key: string;
        value: string;
        createdAt: number;
        updatedAt: number;
      }>
    | undefined;
  const envExport = useQuery(
    api.secrets.exportEnv,
    activeEnvironment ? { environmentId: activeEnvironment._id } : "skip",
  );

  const upsertSecret = useMutation(api.secrets.upsert);
  const removeSecret = useMutation(api.secrets.remove);
  const importEnv = useMutation(api.secrets.importEnv);
  const createEnvironment = useMutation(api.environments.create);

  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");
  const [importContent, setImportContent] = useState("");
  const [showImport, setShowImport] = useState(false);
  const [showValues, setShowValues] = useState(false);
  const [newEnvName, setNewEnvName] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const canWrite = project?.access === "write" || project?.access === "admin";

  async function handleAddSecret(event: React.FormEvent) {
    event.preventDefault();
    if (!activeEnvironment || !newKey.trim()) return;

    setIsAdding(true);
    try {
      await upsertSecret({
        environmentId: activeEnvironment._id,
        key: newKey.trim(),
        value: newValue,
      });
      setNewKey("");
      setNewValue("");
      toast.success("Secret saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save secret");
    } finally {
      setIsAdding(false);
    }
  }

  async function handleDeleteSecret(secretId: Id<"secrets">) {
    try {
      await removeSecret({ secretId });
      toast.success("Secret removed");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to remove secret");
    }
  }

  async function handleImport(mode: "merge" | "replace") {
    if (!activeEnvironment || !importContent.trim()) return;

    try {
      const result = await importEnv({
        environmentId: activeEnvironment._id,
        content: importContent,
        mode,
      });
      setImportContent("");
      setShowImport(false);
      toast.success(`Imported ${result.imported} variables`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to import .env");
    }
  }

  async function handleCopyEnv() {
    if (!envExport) return;
    await navigator.clipboard.writeText(envExport);
    toast.success("Copied .env to clipboard");
  }

  async function handleDownloadEnv() {
    if (!envExport || !activeEnvironment || !project) return;

    const blob = new Blob([envExport], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${project.name}.${activeEnvironment.slug}.env`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded .env file");
  }

  async function handleCreateEnvironment(event: React.FormEvent) {
    event.preventDefault();
    if (!newEnvName.trim()) return;

    try {
      await createEnvironment({
        projectId: projectId as Id<"projects">,
        name: newEnvName.trim(),
      });
      setNewEnvName("");
      toast.success("Environment created");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create environment");
    }
  }

  if (project === undefined || environments === undefined) {
    return <div className="container mx-auto max-w-5xl px-4 py-8">Loading...</div>;
  }

  if (project === null) {
    return <div className="container mx-auto max-w-5xl px-4 py-8">Project not found</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 lg:py-12">
      <div className="mb-8 flex items-center gap-3 border-b border-border/60 pb-6">
        <Button
          variant="ghost"
          size="icon-sm"
          render={
            project.scope === "team" && project.teamId ? (
              <Link to="/teams/$teamId" params={{ teamId: project.teamId }} />
            ) : (
              <Link to="/dashboard" />
            )
          }
          aria-label="Go back"
        >
          <ArrowLeft />
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold tracking-tight">{project.name}</h1>
          <p className="text-muted-foreground text-sm">
            {project.scope === "personal" ? "Personal vault" : "Team project"} · {project.access}{" "}
            access
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="sm" onClick={() => setShowValues((value) => !value)}>
            {showValues ? <EyeOff data-icon="inline-start" /> : <Eye data-icon="inline-start" />}
            {showValues ? "Hide" : "Reveal"}
          </Button>
          <Button variant="outline" size="sm" onClick={handleCopyEnv} disabled={!envExport}>
            <ClipboardCopy data-icon="inline-start" />
            Copy .env
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownloadEnv} disabled={!envExport}>
            <Download data-icon="inline-start" />
            Download
          </Button>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {environments.map((environment) => (
          <Button
            key={environment._id}
            variant={activeEnvironment?._id === environment._id ? "default" : "outline"}
            size="sm"
            render={
              <Link
                to="/projects/$projectId"
                params={{ projectId }}
                search={{ env: environment.slug }}
              />
            }
          >
            {environment.name}
          </Button>
        ))}
      </div>

      {canWrite ? (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Add variable</CardTitle>
            <CardDescription>Store a single KEY=VALUE pair in this environment.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddSecret} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <div className="grid gap-1.5">
                <Label htmlFor="secret-key">Key</Label>
                <Input
                  id="secret-key"
                  placeholder="DATABASE_URL"
                  value={newKey}
                  onChange={(event) => setNewKey(event.target.value)}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="secret-value">Value</Label>
                <Input
                  id="secret-value"
                  placeholder="postgres://..."
                  type={showValues ? "text" : "password"}
                  value={newValue}
                  onChange={(event) => setNewValue(event.target.value)}
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" disabled={isAdding || !newKey.trim()}>
                  <Plus data-icon="inline-start" />
                  Add
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {canWrite ? (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Import .env</CardTitle>
            <CardDescription>Paste a .env file to bulk-import variables.</CardDescription>
            <Button variant="outline" size="sm" onClick={() => setShowImport((value) => !value)}>
              <Upload data-icon="inline-start" />
              {showImport ? "Close" : "Paste .env"}
            </Button>
          </CardHeader>
          {showImport ? (
            <CardContent className="grid gap-3">
              <Textarea
                placeholder={"DATABASE_URL=postgres://...\nAPI_KEY=sk_live_..."}
                value={importContent}
                onChange={(event) => setImportContent(event.target.value)}
                className="min-h-32 font-mono"
              />
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => handleImport("merge")} disabled={!importContent.trim()}>
                  Merge
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => handleImport("replace")}
                  disabled={!importContent.trim()}
                >
                  Replace all
                </Button>
              </div>
            </CardContent>
          ) : null}
        </Card>
      ) : null}

      {secrets === undefined ? (
        <div className="h-40 animate-pulse rounded-none bg-muted/40" />
      ) : secrets.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <KeyRound />
            </EmptyMedia>
            <EmptyTitle>No variables in {activeEnvironment?.name ?? "this environment"}</EmptyTitle>
            <EmptyDescription>
              {canWrite
                ? "Add variables one at a time or paste a full .env file."
                : "An editor can add environment variables for this project."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Variables</CardTitle>
            <CardDescription>
              {secrets.length} {secrets.length === 1 ? "entry" : "entries"} in{" "}
              {activeEnvironment?.name}
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border p-0">
            {secrets.map((secret) => (
              <SecretRow
                key={secret._id}
                secret={secret}
                showValues={showValues}
                canWrite={canWrite}
                onDelete={() => handleDeleteSecret(secret._id)}
                onSave={async (key, value) => {
                  if (!activeEnvironment) return;
                  await upsertSecret({
                    environmentId: activeEnvironment._id,
                    key,
                    value,
                  });
                  toast.success("Secret updated");
                }}
              />
            ))}
          </CardContent>
        </Card>
      )}

      {canWrite ? (
        <form
          onSubmit={handleCreateEnvironment}
          className="mt-6 flex flex-col gap-3 rounded-none border border-dashed p-4 sm:flex-row sm:items-end"
        >
          <div className="grid flex-1 gap-1.5">
            <Label htmlFor="new-env">Custom environment</Label>
            <Input
              id="new-env"
              placeholder="preview, qa, local..."
              value={newEnvName}
              onChange={(event) => setNewEnvName(event.target.value)}
            />
          </div>
          <Button type="submit" disabled={!newEnvName.trim()}>
            <Plus data-icon="inline-start" />
            Add environment
          </Button>
        </form>
      ) : null}
    </div>
  );
}

type SecretRowProps = {
  secret: {
    _id: Id<"secrets">;
    key: string;
    value: string;
  };
  showValues: boolean;
  canWrite: boolean;
  onDelete: () => void;
  onSave: (key: string, value: string) => Promise<void>;
};

function SecretRow({ secret, showValues, canWrite, onDelete, onSave }: SecretRowProps) {
  const [value, setValue] = useState(secret.value);
  const [isSaving, setIsSaving] = useState(false);
  const isDirty = value !== secret.value;

  async function handleSave() {
    setIsSaving(true);
    try {
      await onSave(secret.key, value);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="grid gap-3 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] sm:items-center">
      <code className="truncate font-mono text-xs text-primary">{secret.key}</code>
      <Input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        type={showValues ? "text" : "password"}
        readOnly={!canWrite}
        className={cn("font-mono", !canWrite && "opacity-80")}
      />
      <div className="flex items-center justify-end gap-1">
        {canWrite && isDirty ? (
          <Button size="sm" onClick={handleSave} disabled={isSaving}>
            Save
          </Button>
        ) : null}
        {canWrite ? (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onDelete}
            aria-label={`Delete ${secret.key}`}
          >
            <Trash2 className="size-3.5" />
          </Button>
        ) : null}
      </div>
    </div>
  );
}
