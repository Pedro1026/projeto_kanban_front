import { useState, type ReactNode } from "react";
import { Archive, ArrowLeft, Plus } from "lucide-react";
import { Link } from "react-router";
import { ActionsMenu } from "@/components/ui/ActionsMenu";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/button";
import { NameFormModal } from "@/components/ui/NameFormModal";
import { Skeleton } from "@/components/ui/Skeleton";
import { useBoard } from "@/hooks/useBoard";
import { validateColumnName } from "@/lib/validation";
import { dataSource } from "@/services/config";
import { taskGroupsService } from "@/services/taskGroupsService";
import type { ProjectMember } from "@/types/project";
import type { Task } from "@/types/task";
import type { TaskGroup } from "@/types/taskGroup";
import { ArchivedTasksModal } from "./ArchivedTasksModal";
import { Column } from "./Column";
import { TaskModal } from "./TaskModal";

type BoardProps = {
  boardId: string;
  boardName: string;
  projectId: string;
  projectName: string;
  canEdit: boolean; // colunas: OWNER e ADMIN
  canEditTasks: boolean; // cards: todos menos VIEWER
  members: ProjectMember[];
  boardSelector?: ReactNode;
};

// Qual modal de card está aberto: criar numa coluna ou abrir um card existente.
type TaskModalState = { mode: "create"; column: TaskGroup } | { mode: "edit"; task: Task } | null;

const usesMock = dataSource.taskGroups === "mock" || dataSource.tasks === "mock";

// Quadro Kanban: colunas com seus cards, ações das colunas e dos cards.
export function Board({
  boardId,
  boardName,
  projectId,
  projectName,
  canEdit,
  canEditTasks,
  members,
  boardSelector,
}: BoardProps) {
  const board = useBoard(boardId);
  const { columns, loading, error, success } = board;
  const [showCreate, setShowCreate] = useState(false);
  const [renaming, setRenaming] = useState<TaskGroup | null>(null);
  const [taskModal, setTaskModal] = useState<TaskModalState>(null);
  const [showArchived, setShowArchived] = useState(false);

  async function handleCreateColumn(name: string) {
    board.clearMessages();
    // A API não reposiciona ao criar: a nova coluna vai depois da última.
    const lastPosition = columns.length > 0 ? Math.max(...columns.map((c) => c.position)) : -1;
    await taskGroupsService.create(boardId, name, lastPosition + 1);
    setShowCreate(false);
    board.setSuccess("Coluna criada.");
    board.reload();
  }

  async function handleRenameColumn(name: string) {
    if (!renaming) return;
    board.clearMessages();
    await taskGroupsService.rename(renaming.id, name);
    setRenaming(null);
    board.setSuccess("Coluna renomeada.");
    board.reload();
  }

  // Para mover, mandamos a posição da coluna vizinha: a API empurra as outras.
  function handleMoveColumn(index: number, direction: -1 | 1) {
    const column = columns[index];
    const neighbor = columns[index + direction];
    board.runAction(() => taskGroupsService.move(column.id, boardId, neighbor.position), "Coluna movida.");
  }

  function handleArchiveColumn(column: TaskGroup) {
    if (!confirm(`Arquivar a coluna "${column.name}"?`)) return;
    board.runAction(() => taskGroupsService.archive(column.id), "Coluna arquivada.");
  }

  function handleDeleteColumn(column: TaskGroup) {
    if (!confirm(`Excluir a coluna "${column.name}" e todas as tarefas dela? Não dá para desfazer.`)) return;
    board.runAction(() => taskGroupsService.remove(column.id), "Coluna excluída.");
  }

  // Coluna em que o card do modal está (ou vai ser criado).
  const modalColumn =
    taskModal?.mode === "create" ? taskModal.column : columns.find((c) => c.id === taskModal?.task.taskGroupId);

  const totalTasks = columns.reduce((acc, col) => acc + col.tasks.length, 0);
  const taskCountLabel =
    totalTasks === 1 ? "1 tarefa neste quadro" : `${totalTasks} tarefas neste quadro`;

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3.5">
          <Link
            to={`/projetos/${projectId}?aba=quadros`}
            aria-label="Voltar para o projeto"
            className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted"
          >
            <ArrowLeft className="size-4.5" />
          </Link>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{projectName}</h1>
            {!loading && <p className="mt-0.5 text-sm text-muted-foreground">{taskCountLabel}</p>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canEdit && (
            <Button className="h-10 px-4 font-semibold" onClick={() => setShowCreate(true)}>
              <Plus /> Nova coluna
            </Button>
          )}
          {/* Quem pode arquivar card (todos menos VIEWER) também pode restaurar pelo menu do quadro. */}
          {canEditTasks && columns.length > 0 && (
            <ActionsMenu
              boxed
              label={`Ações do quadro ${boardName}`}
              actions={[
                {
                  label: "Cards arquivados",
                  icon: <Archive />,
                  onSelect: () => setShowArchived(true),
                },
              ]}
            />
          )}
        </div>
      </div>

      {boardSelector}

      {usesMock && <p className="text-xs text-muted-foreground">Quadro com dados simulados.</p>}
      {success && <Alert variant="info">{success}</Alert>}
      {error && <Alert>{error}</Alert>}

      {loading && (
        <div className="flex gap-4 overflow-hidden" aria-label="Carregando quadro">
          <Skeleton className="h-80 w-80 shrink-0" />
          <Skeleton className="h-64 w-80 shrink-0" />
          <Skeleton className="h-52 w-80 shrink-0" />
        </div>
      )}

      {!loading && columns.length === 0 && !error && (
        <p className="text-sm text-muted-foreground">
          Este quadro ainda não tem colunas.{canEdit && " Clique em “Nova coluna” para criar a primeira."}
        </p>
      )}

      {/* Só esta área rola na horizontal; a página continua do tamanho da tela. */}
      {columns.length > 0 && (
        <div className="flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto pb-4 sm:snap-none">
          {columns.map((column, index) => (
            <Column
              key={column.id}
              column={column}
              columnIndex={index}
              canEdit={canEdit}
              canEditTasks={canEditTasks}
              members={members}
              progress={board.progress}
              isFirst={index === 0}
              isLast={index === columns.length - 1}
              onRename={() => setRenaming(column)}
              onMoveLeft={() => handleMoveColumn(index, -1)}
              onMoveRight={() => handleMoveColumn(index, 1)}
              onArchive={() => handleArchiveColumn(column)}
              onDelete={() => handleDeleteColumn(column)}
              onAddTask={() => setTaskModal({ mode: "create", column })}
              onOpenTask={(task) => setTaskModal({ mode: "edit", task })}
              onMoveTask={(taskId, toIndex) => board.moveTask(taskId, column.id, toIndex)}
            />
          ))}
        </div>
      )}

      {showCreate && (
        <NameFormModal
          title="Nova coluna"
          label="Nome da coluna"
          validate={validateColumnName}
          onSave={handleCreateColumn}
          onClose={() => setShowCreate(false)}
        />
      )}
      {renaming && (
        <NameFormModal
          title="Renomear coluna"
          label="Nome da coluna"
          initialName={renaming.name}
          validate={validateColumnName}
          onSave={handleRenameColumn}
          onClose={() => setRenaming(null)}
        />
      )}

      {showArchived && (
        <ArchivedTasksModal columns={columns} onRestore={board.restoreTask} onClose={() => setShowArchived(false)} />
      )}

      {taskModal && modalColumn && (
        <TaskModal
          task={taskModal.mode === "edit" ? taskModal.task : null}
          boardName={boardName}
          columnName={modalColumn.name}
          columns={columns}
          members={members}
          readOnly={!canEditTasks}
          onSave={(input) =>
            taskModal.mode === "edit"
              ? board.updateTask(taskModal.task.id, input)
              : board.createTask(modalColumn, input)
          }
          onArchive={() => (taskModal.mode === "edit" ? board.archiveTask(taskModal.task.id) : Promise.resolve())}
          onMove={(columnId) => taskModal.mode === "edit" && board.moveTask(taskModal.task.id, columnId)}
          onChecklistChange={() => taskModal.mode === "edit" && board.refreshProgress(taskModal.task.id)}
          onClose={() => setTaskModal(null)}
        />
      )}
    </div>
  );
}
