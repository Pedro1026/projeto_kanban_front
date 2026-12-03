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
        "flex flex-col gap-3 rounded-xl border border-border/90 bg-card p-4 text-left shadow-[0_1px_2px_rgba(5,31,32,0.04)] transition-all hover:border-brand-300 hover:shadow-md",
        "outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
        draggable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
        dragging && "opacity-40",
      )}
    >
      <h4 className="text-sm leading-snug font-semibold break-words text-foreground">{task.title}</h4>

      {(task.priority || (progress && progress.total > 0)) && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {task.priority && <Badge tone={PRIORITY_TONE[task.priority]}>{PRIORITY_LABEL[task.priority]}</Badge>}
          {progress && progress.total > 0 && (
            <span
              className={cn(
                "flex items-center gap-1 font-medium",
                progress.done === progress.total ? "text-brand-600" : "text-muted-foreground",
              )}
              aria-label={`Checklist: ${progress.done} de ${progress.total} concluídos`}
            >
              <ListChecks className="size-3.5" aria-hidden="true" />
              {progress.done}/{progress.total}
            </span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
        {task.dueDate ? (
          <span className={cn("flex items-center gap-1.5", overdue ? "font-medium text-destructive" : "text-muted-foreground")}>
            <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
            {overdue && "Venceu em "}
            {formatDate(task.dueDate)}
          </span>
        ) : (
          <span className="text-muted-foreground/80">— Sem prazo</span>
        )}

        {assigneeName && (
          <span aria-label={`Responsável: ${assigneeName}`}>
            <Avatar name={assigneeName} size="sm" />
          </span>
        )}
      </div>
    </article>
  );
}
