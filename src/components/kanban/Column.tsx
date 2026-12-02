import { useState, type DragEvent } from "react";
import { Archive, ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from "lucide-react";
import { ActionsMenu } from "@/components/ui/ActionsMenu";
import { cn } from "@/lib/utils";
import type { ProjectMember } from "@/types/project";
import type { ChecklistProgress } from "@/types/subtask";
import type { Task } from "@/types/task";
import type { TaskGroup } from "@/types/taskGroup";
import { TaskCard } from "./TaskCard";

type ColumnProps = {
  column: TaskGroup;
  canEdit: boolean;
  canEditTasks: boolean;
  members: ProjectMember[];
  progress: Record<string, ChecklistProgress>;
  isFirst: boolean;
  isLast: boolean;
  onRename: () => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onArchive: () => void;
  onDelete: () => void;
  onAddTask: () => void;
  onOpenTask: (task: Task) => void;
  onMoveTask: (taskId: string, index: number) => void;
};

export function Column({
  column,
  canEdit,
  canEditTasks,
  members,
  progress,
  isFirst,
  isLast,
  onRename,
  onMoveLeft,
  onMoveRight,
  onArchive,
  onDelete,
  onAddTask,
  onOpenTask,
  onMoveTask,
}: ColumnProps) {
  const [isOver, setIsOver] = useState(false);

  const nameOf = (userId: string | null) => members.find((m) => m.userId === userId)?.username;

  // Arrastar e soltar nativo do navegador. Sem preventDefault no dragover, o navegador não deixa soltar.
  function handleDragOver(event: DragEvent<HTMLElement>) {
    if (!canEditTasks) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    setIsOver(true);
  }

  function handleDragLeave(event: DragEvent<HTMLElement>) {
    // Passar por cima de um card filho também dispara "leave"; só apaga o destaque ao sair da coluna.
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsOver(false);
  }

  // Soltou sobre um card: ocupa o lugar dele. Soltou no espaço vazio: vai para o fim.
  function handleDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    setIsOver(false);
    const taskId = event.dataTransfer.getData("text/plain");
    if (!taskId) return;
    const card = (event.target as HTMLElement).closest<HTMLElement>("[data-task-index]");
    onMoveTask(taskId, card ? Number(card.dataset.taskIndex) : column.tasks.length);
  }

  return (
    <section
      aria-label={`Coluna ${column.name}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "flex w-72 shrink-0 flex-col gap-3 rounded-xl border-2 border-transparent bg-slate-100 p-3 transition-colors",
        isOver && "border-primary/60 bg-blue-50",
      )}
    >
      <header className="flex items-center justify-between gap-2">
        <h3 className="truncate font-semibold" title={column.name}>
          {column.name} <span className="font-normal text-muted-foreground">({column.tasks.length})</span>
        </h3>

        {canEdit && (
          <ActionsMenu
            label={`Ações da coluna ${column.name}`}
            actions={[
              { label: "Renomear", icon: <Pencil />, onSelect: onRename },
              { label: "Mover para a esquerda", icon: <ChevronLeft />, onSelect: onMoveLeft, disabled: isFirst },
              { label: "Mover para a direita", icon: <ChevronRight />, onSelect: onMoveRight, disabled: isLast },
              { label: "Arquivar", icon: <Archive />, onSelect: onArchive },
              { label: "Excluir", icon: <Trash2 />, onSelect: onDelete, danger: true },
            ]}
          />
        )}
      </header>

      <div className="flex min-h-12 flex-col gap-2">
        {column.tasks.length === 0 && <p className="py-4 text-center text-sm text-muted-foreground">Nenhum card</p>}
        {column.tasks.map((task, index) => (
          <TaskCard
            key={task.id}
            task={task}
            index={index}
            assigneeName={nameOf(task.assigneeId)}
            progress={progress[task.id]}
            draggable={canEditTasks}
            onOpen={() => onOpenTask(task)}
          />
        ))}
      </div>

      {canEditTasks && (
        <button
          type="button"
          onClick={onAddTask}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-muted-foreground hover:bg-slate-200 hover:text-foreground"
        >
          <Plus className="size-4" /> Adicionar card
        </button>
      )}
    </section>
  );
}
