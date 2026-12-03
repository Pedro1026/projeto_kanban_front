import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { useBreadcrumb, type BreadcrumbItem } from "@/components/layout/breadcrumb";
import { Board } from "@/components/kanban/Board";
import { Alert } from "@/components/ui/Alert";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { boardsService } from "@/services/boardsService";
import { projectsService } from "@/services/projectsService";
import { getErrorMessage } from "@/types/appError";
import type { Board as BoardType } from "@/types/board";
import { canEdit, canEditTasks, type ProjectDetails, type ProjectMember } from "@/types/project";

// Tela 7: quadro Kanban, com o seletor para trocar de quadro.
export function BoardPage() {
  const { projectId = "", boardId = "" } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<ProjectDetails | null>(null);
  const [boards, setBoards] = useState<BoardType[]>([]);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const currentBoard = boards.find((b) => b.id === boardId);

  const breadcrumbItems: BreadcrumbItem[] = project
    ? [
        { label: "Projetos", to: "/dashboard" },
        { label: project.name, to: `/projetos/${projectId}` },
        ...(currentBoard ? [{ label: currentBoard.name }] : []),
      ]
    : [{ label: "Projetos", to: "/dashboard" }];

  useBreadcrumb(breadcrumbItems);

  // Carrega o projeto (nome e papel) e a lista de quadros para o seletor.
  useEffect(() => {
    Promise.all([projectsService.getById(projectId), boardsService.listByProject(projectId)])
      .then(([projectData, boardsData]) => {
        setProject(projectData);
        setBoards(boardsData);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [projectId]);

  // Membros só servem para escolher o responsável do card. Se falhar, o quadro continua
  // funcionando e o campo mostra apenas "Sem responsável".
  useEffect(() => {
    projectsService
      .listMember(projectId)
      .then((data) => setMembers(data))
      .catch(() => setMembers([]));
  }, [projectId]);

  if (loading) return <Skeleton className="h-10 w-80 max-w-full" />;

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

  const boardExists = Boolean(currentBoard);

  const boardSelector = (
    <div className="flex items-center gap-3">
      <label className="text-sm font-medium text-muted-foreground" htmlFor="board-select">
        Quadro
      </label>
      <Select
        surface="card"
        id="board-select"
        className="min-w-36"
        value={boardId}
        onChange={(e) => navigate(`/projetos/${projectId}/quadros/${e.target.value}`)}
      >
        {!boardExists && <option value={boardId}>Quadro não encontrado</option>}
        {boards.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </Select>
    </div>
  );

  return (
    <section className="flex min-w-0 flex-col gap-6">
      {boardExists && currentBoard ? (
        // key: ao trocar de quadro, o componente começa do zero (com "Carregando...").
        <Board
          key={boardId}
          boardId={boardId}
          boardName={currentBoard.name}
          projectId={projectId}
          projectName={project.name}
          canEdit={canEdit(project.role)}
          canEditTasks={canEditTasks(project.role)}
          members={members}
          boardSelector={boardSelector}
        />
      ) : (
        <>
          <div className="flex min-w-0 items-center gap-3.5">
            <Link
              to={`/projetos/${projectId}?aba=quadros`}
              aria-label="Voltar para o projeto"
              className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted"
            >
              <ArrowLeft className="size-4.5" />
            </Link>
            <h1 className="truncate text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{project.name}</h1>
          </div>
          {boardSelector}
          <Alert>Este quadro não existe ou foi excluído.</Alert>
        </>
      )}
    </section>
  );
}
