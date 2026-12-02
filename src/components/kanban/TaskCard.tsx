import { useState, type DragEvent, type KeyboardEvent } from "react";
import { CalendarDays, ListChecks } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { formatDate, todayISO } from "@/lib/date";
import { PRIORITY_TONE } from "@/lib/tones";
import { cn } from "@/lib/utils";
import type { ChecklistProgress } from "@/types/subtask";
import { PRIORITY_LABEL, type Task } from "@/types/task";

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
        "flex flex-col gap-2 rounded-lg border bg-card p-3 text-left shadow-xs transition-all hover:border-primary/40 hover:shadow-md",
        "outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        draggable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
        dragging && "opacity-40",
      )}
    >
      <h4 className="text-sm font-medium break-words">{task.title}</h4>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {task.priority && <Badge tone={PRIORITY_TONE[task.priority]}>{PRIORITY_LABEL[task.priority]}</Badge>}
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
          <span className="ml-auto" aria-label={`Responsável: ${assigneeName}`}>
            <Avatar name={assigneeName} size="sm" />
          </span>
        )}
      </div>
    </article>
  );
}
