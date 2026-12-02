import { useState, type DragEvent, type KeyboardEvent } from "react";
import { CalendarDays, ListChecks, UserRound } from "lucide-react";
import { formatDate, todayISO } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { ChecklistProgress } from "@/types/subtask";
import { PRIORITY_LABEL, type Priority, type Task } from "@/types/task";

// Cor de cada prioridade (Alta = vermelho, Média = amarelo, Baixa = verde).
const priorityColor: Record<Priority, string> = {
  HIGH: "bg-red-100 text-red-700",
  MEDIUM: "bg-amber-100 text-amber-800",
  LOW: "bg-green-100 text-green-700",
};

type TaskCardProps = {
  task: Task;
  index: number; // lugar do card na coluna; a coluna usa no "soltar"
  assigneeName?: string;
  progress?: ChecklistProgress;
  draggable: boolean;
  onOpen: () => void;
};

export function TaskCard({ task, index, assigneeName, progress, draggable, onOpen }: TaskCardProps) {
  const [dragging, setDragging] = useState(false);
  // Comparar texto "AAAA-MM-DD" funciona porque a ordem alfabética é a ordem das datas.
  const overdue = task.dueDate !== null && task.dueDate.slice(0, 10) < todayISO();

  function handleDragStart(event: DragEvent<HTMLElement>) {
    event.dataTransfer.setData("text/plain", task.id);
    event.dataTransfer.effectAllowed = "move";
    setDragging(true);
  }

  // Teclado: Enter ou espaço abrem o card, como num botão.
  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onOpen();
    }
  }

  return (
    <article
      data-task-index={index}
      draggable={draggable}
      tabIndex={0}
      role="button"
      aria-label={`Abrir card ${task.title}`}
      onClick={onOpen}
      onKeyDown={handleKeyDown}
      onDragStart={handleDragStart}
      onDragEnd={() => setDragging(false)}
      className={cn(
        "flex flex-col gap-2 rounded-lg border bg-card p-3 text-left shadow-xs transition-shadow hover:shadow-md",
        "outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        draggable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
        dragging && "opacity-40",
      )}
    >
      <h4 className="text-sm font-medium break-words">{task.title}</h4>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {task.priority && (
          <span className={`rounded px-1.5 py-0.5 font-medium ${priorityColor[task.priority]}`}>
            {PRIORITY_LABEL[task.priority]}
          </span>
        )}
        {task.dueDate && (
          <span className={cn("flex items-center gap-1", overdue ? "font-medium text-destructive" : "text-muted-foreground")}>
            <CalendarDays className="size-3.5" aria-hidden="true" />
            {overdue && "Venceu em "}
            {formatDate(task.dueDate)}
          </span>
        )}
        {progress && progress.total > 0 && (
          <span
            className={cn("flex items-center gap-1", progress.done === progress.total ? "text-green-700" : "text-muted-foreground")}
            aria-label={`Checklist: ${progress.done} de ${progress.total} concluídos`}
          >
            <ListChecks className="size-3.5" aria-hidden="true" />
            {progress.done}/{progress.total}
          </span>
        )}
        {assigneeName && (
          <span className="ml-auto flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-blue-800">
            <UserRound className="size-3" aria-hidden="true" />
            {assigneeName}
          </span>
        )}
      </div>
    </article>
  );
}
