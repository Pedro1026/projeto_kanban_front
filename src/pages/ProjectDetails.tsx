import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router";
import { BoardsSection } from "@/components/projects/BoardsSection";
import { MembersSection } from "@/components/projects/MembersSection";
import { ProjectSettings } from "@/components/projects/ProjectSettings";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDate } from "@/lib/date";
import { cn } from "@/lib/utils";
import { projectsService } from "@/services/projectsService";
import { getErrorMessage } from "@/types/appError";
import { canEdit, ROLE_LABEL, type ProjectDetails as Details } from "@/types/project";

// Abas da tela. A aba aberta fica na URL (?aba=quadros), assim dá para compartilhar o link.
const tabs = [
  { id: "visao-geral", label: "Visão geral" },
  { id: "membros", label: "Membros" },
  { id: "quadros", label: "Quadros" },
  { id: "configuracoes", label: "Configurações" },
];

export function ProjectDetails() {
  const { projectId = "" } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("aba") ?? "visao-geral";

  const [project, setProject] = useState<Details | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    projectsService
      .getById(projectId)
      .then((data) => setProject(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [projectId]);

  if (loading) {
    return (
      <section className="flex flex-col gap-6" aria-label="Carregando projeto">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-6 w-96 max-w-full" />
        <Skeleton className="h-24" />
      </section>
    );
  }

  if (error || !project) {
    return (
      <section className="flex flex-col gap-4">
        <Alert>{error || "Projeto não encontrado."}</Alert>
        <Link to="/dashboard" className="text-sm text-primary hover:underline">
          Voltar para o Dashboard
        </Link>
      </section>
    );
  }

  const editable = canEdit(project.role);
  // Configurações só aparece para quem pode editar (OWNER e ADMIN).
  const visibleTabs = editable ? tabs : tabs.filter((t) => t.id !== "configuracoes");

  return (
    <section className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Link to="/dashboard" aria-label="Voltar para o Dashboard" className="rounded p-1 hover:bg-muted">
          <ArrowLeft className="size-5" />
        </Link>
        <h1 className="truncate text-2xl font-bold">{project.name}</h1>
      </div>

      {/* overflow-y-hidden: só overflow-x-auto ligava também a rolagem vertical (aparecia uma barra "⇕"
          por causa do -mb-px das abas, que passa 1px da borda). */}
      <nav className="flex gap-6 overflow-x-auto overflow-y-hidden border-b" aria-label="Abas do projeto">
        {visibleTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSearchParams({ aba: t.id })}
            aria-current={tab === t.id ? "page" : undefined}
            className={cn(
              "-mb-px shrink-0 border-b-2 pb-2 text-sm font-medium",
              tab === t.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {tab === "visao-geral" && (
        <>
          <dl className="grid grid-cols-1 gap-4 rounded-xl border bg-card p-6 sm:grid-cols-3">
            <div>
              <dt className="text-sm text-muted-foreground">Criado em</dt>
              <dd className="font-medium">{formatDate(project.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Status</dt>
              <dd>
                {project.archivedAt ? <Badge tone="slate">Arquivado</Badge> : <Badge tone="green">Ativo</Badge>}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Seu papel</dt>
              <dd className="font-medium">{ROLE_LABEL[project.role]}</dd>
            </div>
          </dl>
          <BoardsSection projectId={project.id} canEdit={editable} />
        </>
      )}

      {tab === "quadros" && <BoardsSection projectId={project.id} canEdit={editable} />}

      {tab === "membros" && <MembersSection projectId={project.id} canEdit={editable} />}

      {tab === "configuracoes" && editable && (
        <ProjectSettings project={project} onRenamed={(name) => setProject({ ...project, name })} />
      )}
    </section>
  );
}
