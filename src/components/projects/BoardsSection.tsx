import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/button";
import { NameFormModal } from "@/components/ui/NameFormModal";
import { NewItemCard } from "@/components/ui/NewItemCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { validateBoardName } from "@/lib/validation";
import { boardsService } from "@/services/boardsService";
import { getErrorMessage } from "@/types/appError";
import type { Board } from "@/types/board";
import { BoardCard } from "./BoardCard";

type BoardsSectionProps = {
  projectId: string;
  canEdit: boolean;
};

// Lista de quadros do projeto, com criar, duplicar e excluir.
export function BoardsSection({ projectId, canEdit }: BoardsSectionProps) {
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [duplicating, setDuplicating] = useState<Board | null>(null);

  useEffect(() => {
    boardsService
      .listByProject(projectId)
      .then((data) => setBoards(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [projectId]);

  async function reload() {
    try {
      setBoards(await boardsService.listByProject(projectId));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  function clearMessages() {
    setError("");
    setSuccess("");
  }

  async function handleCreate(name: string) {
    clearMessages();
    await boardsService.create(projectId, name);
    setShowCreate(false);
    setSuccess("Quadro criado.");
    reload();
  }

  async function handleDuplicate(name: string) {
    if (!duplicating) return;
    clearMessages();
    await boardsService.duplicate(duplicating.id, name);
    setDuplicating(null);
    setSuccess("Quadro duplicado (as colunas foram copiadas, as tarefas não).");
    reload();
  }

  async function handleDelete(board: Board) {
    if (!confirm(`Excluir o quadro "${board.name}" com todas as colunas e tarefas? Não dá para desfazer.`)) return;
    clearMessages();
    try {
      await boardsService.remove(board.id);
      setSuccess("Quadro excluído.");
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground">Quadros do projeto</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Acesse os quadros para acompanhar as tarefas.</p>
        </div>
        {canEdit && (
          <Button className="h-10 px-4 font-semibold" onClick={() => setShowCreate(true)}>
            <Plus /> Novo quadro
          </Button>
        )}
      </div>

      {success && <Alert variant="info">{success}</Alert>}
      {error && <Alert>{error}</Alert>}

      {loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Carregando quadros">
          <Skeleton className="h-34" />
          <Skeleton className="h-34" />
        </div>
      )}

      {!loading && boards.length === 0 && !error && !canEdit && (
        <p className="text-sm text-muted-foreground">Nenhum quadro ainda.</p>
      )}

      {!loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {boards.map((board) => (
            <BoardCard
              key={board.id}
              board={board}
              projectId={projectId}
              canEdit={canEdit}
              onDuplicate={() => setDuplicating(board)}
              onDelete={() => handleDelete(board)}
            />
          ))}
          {canEdit && <NewItemCard label="Novo quadro" onClick={() => setShowCreate(true)} className="min-h-34" />}
        </div>
      )}

      {showCreate && (
        <NameFormModal
          title="Novo quadro"
          label="Nome do quadro"
          validate={validateBoardName}
          onSave={handleCreate}
          onClose={() => setShowCreate(false)}
        />
      )}
      {duplicating && (
        <NameFormModal
          title={`Duplicar "${duplicating.name}"`}
          label="Nome do novo quadro"
          initialName={`${duplicating.name} (cópia)`.slice(0, 30)}
          validate={validateBoardName}
          onSave={handleDuplicate}
          onClose={() => setDuplicating(null)}
        />
      )}
    </div>
  );
}
