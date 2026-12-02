import { useEffect, useState } from "react";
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
        <h1 className="text-2xl font-bold">Projetos arquivados</h1>
        <p className="text-sm text-muted-foreground">Os projetos ativos ficam no Dashboard.</p>
      </div>

      {success && <Alert variant="info">{success}</Alert>}
      {error && <Alert>{error}</Alert>}

      {loading && <Skeleton className="h-32" />}

      {!loading && projects.length === 0 && !error && (
        <p className="text-muted-foreground">Nenhum projeto arquivado.</p>
      )}

      {projects.length > 0 && (
        <ul className="divide-y rounded-xl border bg-card">
          {projects.map((project) => (
            <li key={project.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-medium">{project.name}</p>
                <p className="text-xs text-muted-foreground">
                  Arquivado em {formatDate(project.archivedAt)}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="h-9 px-3" onClick={() => handleRestore(project)}>
                  Restaurar
                </Button>
                <Button variant="destructive" className="h-9 px-3" onClick={() => handleDelete(project)}>
                  Excluir
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
