import { useEffect, useState } from "react";
import { ArchiveRestore } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { PRIORITY_TONE } from "@/lib/tones";
import { dataSource } from "@/services/config";
import { tasksService } from "@/services/tasksService";
import { getErrorMessage } from "@/types/appError";
import { PRIORITY_LABEL, type Task } from "@/types/task";
import type { TaskGroup } from "@/types/taskGroup";

type ArchivedTasksModalProps = {
  columns: TaskGroup[]; // colunas ativas do quadro: o card volta para uma delas
  onRestore: (taskId: string) => Promise<void>;
  onClose: () => void;
};

// Lista os cards arquivados do quadro e deixa restaurar cada um.
export function ArchivedTasksModal({ columns, onRestore, onClose }: ArchivedTasksModalProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [restoringId, setRestoringId] = useState<string | null>(null);

  // Só os ids entram na dependência: o quadro recarrega as colunas depois de restaurar,
  // e isso não deve disparar a busca de novo (a lista já foi atualizada aqui).
  const columnIds = columns.map((c) => c.id).join(",");
  useEffect(() => {
    tasksService
      .listArchived(columnIds ? columnIds.split(",") : [])
      .then((data) => setTasks(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [columnIds]);

  async function handleRestore(task: Task) {
    setError("");
    setRestoringId(task.id);
    try {
      await onRestore(task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setRestoringId(null);
    }
  }

  const columnName = (task: Task) => columns.find((c) => c.id === task.taskGroupId)?.name ?? "";

  return (
    <Modal title="Cards arquivados" onClose={onClose} size="lg">
      <div className="flex flex-col gap-3">
        {error && <Alert>{error}</Alert>}

        {loading && (
          <div className="flex flex-col gap-2" aria-label="Carregando cards arquivados">
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
          </div>
        )}

        {!loading && tasks.length === 0 && !error && (
          <p className="text-sm text-muted-foreground">Nenhum card arquivado neste quadro.</p>
        )}

        {tasks.length > 0 && (
          <ul className="flex flex-col gap-2">
            {tasks.map((task) => (
              <li key={task.id} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-sm font-medium break-words">{task.title}</span>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span>Coluna: {columnName(task)}</span>
                    {task.priority && (
                      <Badge tone={PRIORITY_TONE[task.priority]}>{PRIORITY_LABEL[task.priority]}</Badge>
                    )}
                  </div>
                </div>
                <Button
                  variant="outline"
                  disabled={restoringId !== null}
                  onClick={() => handleRestore(task)}
                >
                  <ArchiveRestore /> {restoringId === task.id ? "Restaurando..." : "Restaurar"}
                </Button>
              </li>
            ))}
          </ul>
        )}

        {/* A API não lista cards arquivados: o front lembra os que foram arquivados neste navegador. */}
        {dataSource.tasks === "http" && (
          <p className="text-xs text-muted-foreground">
            Aparecem os cards arquivados neste navegador. Cards de colunas arquivadas não podem voltar.
          </p>
        )}
      </div>
    </Modal>
  );
}
