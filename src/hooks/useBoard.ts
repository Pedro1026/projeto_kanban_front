import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { subtasksService } from "@/services/subtasksService";
import { taskGroupsService } from "@/services/taskGroupsService";
import { tasksService } from "@/services/tasksService";
import { getErrorMessage } from "@/types/appError";
import type { ChecklistProgress } from "@/types/subtask";
import type { TaskInput } from "@/types/task";
import type { TaskGroup } from "@/types/taskGroup";

type SetProgress = Dispatch<SetStateAction<Record<string, ChecklistProgress>>>;

// Indicador "2/5" de um card. A listagem de colunas não traz as subtarefas,
// então buscamos o checklist de cada card. Se falhar, o card só fica sem indicador.
// Fica fora do hook para o useEffect poder usar sem virar dependência.
async function loadProgress(taskId: string, setProgress: SetProgress) {
  try {
    const items = await subtasksService.listByTask(taskId);
    const done = items.filter((i) => i.done).length;
    setProgress((prev) => ({ ...prev, [taskId]: { done, total: items.length } }));
  } catch {
    // indicador é secundário: sem ele o quadro continua funcionando
  }
}

function loadAllProgress(columns: TaskGroup[], setProgress: SetProgress) {
  columns.flatMap((c) => c.tasks).forEach((t) => loadProgress(t.id, setProgress));
}

// Estado do quadro: colunas (cada uma com seus cards), carregamento e mensagens.
// Os cards não têm lista própria: vêm dentro das colunas, então há uma única fonte de verdade.
export function useBoard(boardId: string) {
  const [columns, setColumns] = useState<TaskGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [progress, setProgress] = useState<Record<string, ChecklistProgress>>({});

  useEffect(() => {
    taskGroupsService
      .listByBoard(boardId)
      .then((data) => {
        setColumns(data);
        loadAllProgress(data, setProgress);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [boardId]);

  async function reload() {
    try {
      const data = await taskGroupsService.listByBoard(boardId);
      setColumns(data);
      loadAllProgress(data, setProgress);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  function refreshProgress(taskId: string) {
    loadProgress(taskId, setProgress);
  }

  function clearMessages() {
    setError("");
    setSuccess("");
  }

  // Ação disparada direto no quadro (ex.: arquivar coluna): o erro aparece no aviso do quadro.
  async function runAction(action: () => Promise<void>, successMessage: string) {
    clearMessages();
    try {
      await action();
      setSuccess(successMessage);
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  // Ação disparada de um modal: o erro sobe para o modal mostrar sem fechar o formulário.
  async function saveFromModal(action: () => Promise<void>, successMessage: string) {
    clearMessages();
    await action();
    setSuccess(successMessage);
    reload();
  }

  function createTask(column: TaskGroup, input: TaskInput) {
    // Como nas colunas, a API não reposiciona ao criar: o card entra depois do último.
    const lastPosition = column.tasks.length > 0 ? Math.max(...column.tasks.map((t) => t.position)) : -1;
    return saveFromModal(() => tasksService.create(column.id, input, lastPosition + 1), "Card criado.");
  }

  function updateTask(taskId: string, input: TaskInput) {
    return saveFromModal(() => tasksService.update(taskId, input), "Alterações salvas.");
  }

  function archiveTask(taskId: string) {
    return saveFromModal(() => tasksService.archive(taskId), "Card arquivado.");
  }

  function restoreTask(taskId: string) {
    return saveFromModal(() => tasksService.restore(taskId), "Card restaurado.");
  }

  /**
   * Move o card para a coluna de destino, no lugar `toIndex` (sem índice: vai para o fim).
   * Atualização otimista: a tela muda na hora; se a API falhar, volta como estava.
   */
  async function moveTask(taskId: string, toColumnId: string, toIndex?: number) {
    const previous = columns;
    const from = previous.find((c) => c.tasks.some((t) => t.id === taskId));
    const to = previous.find((c) => c.id === toColumnId);
    const task = from?.tasks.find((t) => t.id === taskId);
    if (!from || !to || !task) return;

    const targetTasks = to.tasks.filter((t) => t.id !== taskId);
    const index = Math.max(0, Math.min(toIndex ?? targetTasks.length, targetTasks.length));
    if (from.id === to.id && from.tasks.indexOf(task) === index) return; // soltou no mesmo lugar

    targetTasks.splice(index, 0, { ...task, taskGroupId: to.id });
    setColumns(
      previous.map((c) => {
        if (c.id === to.id) return { ...c, tasks: targetTasks };
        if (c.id === from.id) return { ...c, tasks: c.tasks.filter((t) => t.id !== taskId) };
        return c;
      }),
    );

    clearMessages();
    try {
      await tasksService.move(taskId, to.id, index);
      reload(); // pega as posições renumeradas pela API
    } catch (err) {
      setColumns(previous);
      setError(`Não foi possível mover o card. ${getErrorMessage(err)}`);
    }
  }

  return {
    columns,
    progress,
    refreshProgress,
    loading,
    error,
    success,
    reload,
    clearMessages,
    setSuccess,
    runAction,
    createTask,
    updateTask,
    archiveTask,
    restoreTask,
    moveTask,
  };
}
