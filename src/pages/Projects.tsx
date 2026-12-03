import { useEffect, useState } from "react";
import { ArchiveRestore, Folder, Trash2 } from "lucide-react";
import { useBreadcrumb } from "@/components/layout/breadcrumb";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/hooks/useAuth";
import { projectsService } from "@/services/projectsService";
import { getErrorMessage } from "@/types/appError";
import type { ArchivedProject } from "@/types/project";
import { formatDate } from "@/lib/date";

// Tela de projetos arquivados: aqui o usuário restaura ou exclui de vez.
// Os projetos ativos ficam no Dashboard.
export function Projects() {
  useBreadcrumb([{ label: "Projetos" }]);
  const { user } = useAuth();
  const userId = user?.id ?? "";
  const [projects, setProjects] = useState<ArchivedProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    projectsService
      .listArchived(userId)
      .then((data) => setProjects(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [userId]);

  async function reload() {
    try {
      setProjects(await projectsService.listArchived(userId));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  // Limpa as mensagens antigas antes de cada ação.
  function clearMessages() {
    setError("");
    setSuccess("");
  }

  async function handleRestore(project: ArchivedProject) {
    clearMessages();
    try {
      await projectsService.restore(project.id);
      setSuccess(`Projeto "${project.name}" restaurado. Ele voltou para o Dashboard.`);
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete(project: ArchivedProject) {
    if (!confirm(`Excluir o projeto "${project.name}"? Não dá para desfazer.`)) return;
    clearMessages();
    try {
      await projectsService.remove(project.id);
      setSuccess("Projeto excluído.");
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Projetos arquivados</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Restaure projetos arquivados ou remova-os permanentemente. Os projetos ativos ficam no Dashboard.
        </p>
      </div>

      {success && <Alert variant="info">{success}</Alert>}
      {error && <Alert>{error}</Alert>}

      {loading && <Skeleton className="h-36" />}

      {!loading && projects.length === 0 && !error && (
        <div className="rounded-xl border border-dashed border-[#C7DCCD] bg-[#EDF5EF]/60 px-6 py-10 text-center text-sm text-muted-foreground">
          Nenhum projeto arquivado no momento.
        </div>
      )}

      {projects.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(5,31,32,0.03)]">
          <div className="hidden grid-cols-[1fr_auto] border-b border-border bg-[#F7FAF8] px-5 py-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase sm:grid">
            <span>Projeto</span>
            <span>Ações</span>
          </div>
          <ul className="divide-y divide-border">
            {projects.map((project) => (
              <li key={project.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div className="flex min-w-0 items-center gap-3.5">
                  <span
                    aria-hidden="true"
                    className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#EDF5EF] text-brand-600"
                  >
                    <Folder className="size-4.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{project.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Arquivado em {formatDate(project.archivedAt)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="h-9 px-3.5" onClick={() => handleRestore(project)}>
                    <ArchiveRestore /> Restaurar
                  </Button>
                  <Button variant="destructive" className="h-9 px-3.5" onClick={() => handleDelete(project)}>
                    <Trash2 /> Excluir
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
