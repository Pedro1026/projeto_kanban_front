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
  columnIndex: number;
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

// Tons progressivos de verde das colunas na referência Forest Kanban.
const COLUMN_THEMES = [
  { bg: "bg-[#EAF0EC]", dot: "bg-[#5A7569]" },
  { bg: "bg-[#E4EFEA]", dot: "bg-[#2B6E59]" },
  { bg: "bg-[#E1F0E4]", dot: "bg-[#235347]" },
] as const;

export function Column({
  column,
  columnIndex,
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
  const theme = COLUMN_THEMES[columnIndex % COLUMN_THEMES.length];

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
        // snap-start: no celular, a rolagem horizontal "encaixa" uma coluna por vez.
        "flex min-h-[calc(100svh-19rem)] max-h-[calc(100svh-14rem)] w-[85vw] shrink-0 snap-start flex-col gap-3 rounded-xl border-2 border-transparent p-3.5 transition-colors sm:w-80 lg:min-w-76 lg:flex-1 lg:max-w-md",
        theme.bg,
        isOver && "border-brand-600/50 bg-brand-50",
      )}
    >
      <header className="flex items-center gap-2 px-0.5">
        <span className={cn("size-2 shrink-0 rounded-full", theme.dot)} aria-hidden="true" />
        <h3 className="truncate text-sm font-bold text-foreground" title={column.name}>
          {column.name}
        </h3>
        <span
          className="rounded-full bg-card px-2 py-0.5 text-xs font-semibold text-muted-foreground shadow-[0_1px_1px_rgba(5,31,32,0.05)]"
          aria-label={`${column.tasks.length} cards`}
        >
          {column.tasks.length}
        </span>
        <span className="flex-1" />

        {canEditTasks && (
          <button
            type="button"
            onClick={onAddTask}
            aria-label={`Adicionar card em ${column.name}`}
            title="Adicionar card"
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-card/70 hover:text-foreground"
          >
            <Plus className="size-4" />
          </button>
        )}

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

      {/* Coluna comprida rola por dentro; o quadro continua do tamanho da tela. */}
      <div className="-mx-1 flex min-h-12 flex-1 flex-col gap-3 overflow-y-auto px-1 pb-1">
        {column.tasks.length === 0 && (
          <p className="rounded-xl border border-dashed border-[#C2D6C8] bg-card/45 py-8 text-center text-xs text-muted-foreground">
            {canEditTasks ? "Arraste um card para cá ou clique em +" : "Nenhum card"}
          </p>
        )}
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
    </section>
  );
}
