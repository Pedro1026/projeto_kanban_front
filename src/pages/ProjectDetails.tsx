import { useEffect, useState } from "react";
import { ArrowLeft, Pencil, Settings } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router";
import { useBreadcrumb, type BreadcrumbItem } from "@/components/layout/breadcrumb";
import { BoardsSection } from "@/components/projects/BoardsSection";
import { MembersSection } from "@/components/projects/MembersSection";
import { ProjectSettings } from "@/components/projects/ProjectSettings";
import { ActionsMenu } from "@/components/ui/ActionsMenu";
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

  const activeTabLabel = tabs.find((t) => t.id === tab)?.label;
  const breadcrumbItems: BreadcrumbItem[] = project
    ? [
        { label: "Projetos", to: "/dashboard" },
        {
          label: project.name,
          to: tab !== "visao-geral" ? `/projetos/${project.id}` : undefined,
        },
        ...(tab !== "visao-geral" && activeTabLabel ? [{ label: activeTabLabel }] : []),
      ]
    : [{ label: "Projetos", to: "/dashboard" }];

  useBreadcrumb(breadcrumbItems);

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
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3.5">
          <Link
            to="/dashboard"
            aria-label="Voltar para o Dashboard"
            className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted"
          >
            <ArrowLeft className="size-4.5" />
          </Link>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{project.name}</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">Gerencie o projeto, a equipe e os quadros.</p>
          </div>
        </div>

        {editable && (
          <ActionsMenu
            boxed
            label={`Ações do projeto ${project.name}`}
            actions={[
              {
                label: "Configurações do projeto",
                icon: <Settings />,
                onSelect: () => setSearchParams({ aba: "configuracoes" }),
              },
            ]}
          />
        )}
      </div>

      {/* overflow-y-hidden: só overflow-x-auto ligava também a rolagem vertical (aparecia uma barra "⇕"
          por causa do -mb-px das abas, que passa 1px da borda). */}
      <nav className="flex gap-7 overflow-x-auto overflow-y-hidden border-b border-border" aria-label="Abas do projeto">
        {visibleTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSearchParams({ aba: t.id })}
            aria-current={tab === t.id ? "page" : undefined}
            className={cn(
              "-mb-px shrink-0 border-b-2 pb-3 text-sm transition-colors",
              tab === t.id
                ? "border-brand-700 font-semibold text-foreground"
                : "border-transparent font-medium text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {tab === "visao-geral" && (
        <>
          <div className="rounded-xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(5,31,32,0.03)]">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <h2 className="text-base font-bold text-foreground">Sobre o projeto</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Resumo geral, status atual e sua permissão neste projeto.
                </p>
              </div>
              {editable && (
                <button
                  type="button"
                  onClick={() => setSearchParams({ aba: "configuracoes" })}
                  aria-label="Editar informações do projeto"
                  title="Editar projeto"
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#F3F7F5] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Pencil className="size-4" />
                </button>
              )}
            </div>

            <dl className="mt-5 flex flex-wrap gap-x-12 gap-y-4">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">Criado em</dt>
                <dd className="mt-1 text-sm font-bold text-foreground">{formatDate(project.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">Status</dt>
                <dd className="mt-1">
                  {project.archivedAt ? <Badge tone="slate">Arquivado</Badge> : <Badge tone="green">Ativo</Badge>}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">Seu papel</dt>
                <dd className="mt-1 text-sm font-bold text-foreground">{ROLE_LABEL[project.role]}</dd>
              </div>
            </dl>
          </div>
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
