import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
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

  const boardExists = boards.some((b) => b.id === boardId);

  // Título + seletor de quadro. Vai para dentro do Board, que põe o "Nova Coluna" na mesma linha.
  const header = (
    <div className="flex min-w-0 flex-wrap items-center gap-3">
      <Link to={`/projetos/${projectId}?aba=quadros`} aria-label="Voltar para o projeto" className="rounded p-1 hover:bg-muted">
        <ArrowLeft className="size-5" />
      </Link>
      <h1 className="truncate text-2xl font-bold">{project.name}</h1>

      <label className="sr-only" htmlFor="board-select">
        Quadro
      </label>
      <Select
        compact
        id="board-select"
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

      {boardExists ? (
        // key: ao trocar de quadro, o componente começa do zero (com "Carregando...").
        <Board
          key={boardId}
          boardId={boardId}
          canEdit={canEdit(project.role)}
          canEditTasks={canEditTasks(project.role)}
          members={members}
          header={header}
        />
      ) : (
        <>
          {header}
          <Alert>Este quadro não existe ou foi excluído.</Alert>
        </>
      )}
    </section>
  );
}
