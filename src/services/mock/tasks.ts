import type { Task } from "@/types/task";
import type { TasksService } from "../tasksService";
import { delay } from "./delay";
import { getMockGroups, saveMockGroups, type MockTaskGroup } from "./taskGroups";
import { getSessionUser } from "../session";

// As tarefas falsas ficam dentro das colunas falsas, como na resposta da API.

function findTask(groups: MockTaskGroup[], id: string): Task {
  const task = groups.flatMap((g) => g.tasks).find((t) => t.id === id);
  if (!task) throw { status: 404, message: "Card não encontrado" };
  return task;
}

// Aplica uma mudança só no card indicado.
function patchTask(id: string, patch: Partial<Task>) {
  const groups = getMockGroups();
  findTask(groups, id);
  saveMockGroups(
    groups.map((g) => ({ ...g, tasks: g.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
  );
}

export const mockTasksService: TasksService = {
  async create(taskGroupId, input, position) {
    await delay();
    const task: Task = {
      ...input,
      id: crypto.randomUUID(),
      taskGroupId,
      creatorId: getSessionUser()?.id ?? "",
      position,
      isArchived: false,
    };
    saveMockGroups(getMockGroups().map((g) => (g.id === taskGroupId ? { ...g, tasks: [...g.tasks, task] } : g)));
  },

  async update(id, input) {
    await delay();
    // Igual à API: campo null não altera o valor salvo.
    const patch = Object.fromEntries(Object.entries(input).filter(([, value]) => value !== null));
    patchTask(id, patch);
  },

  async move(id, taskGroupId, newPosition) {
    await delay(150);
    // Igual à API: tira o card da coluna de origem, encaixa no destino e renumera as duas.
    const groups = getMockGroups();
    const task = findTask(groups, id);
    const renumber = (tasks: Task[]) => tasks.map((t, i) => ({ ...t, position: i }));
    const byPosition = (a: Task, b: Task) => a.position - b.position;

    saveMockGroups(
      groups.map((g) => {
        if (g.id !== task.taskGroupId && g.id !== taskGroupId) return g;
        const active = g.tasks.filter((t) => t.id !== id && !t.isArchived).sort(byPosition);
        const archived = g.tasks.filter((t) => t.id !== id && t.isArchived);
        if (g.id === taskGroupId) active.splice(newPosition, 0, { ...task, taskGroupId });
        return { ...g, tasks: [...renumber(active), ...archived] };
      }),
    );
  },

  async archive(id) {
    await delay();
    patchTask(id, { isArchived: true });
  },

  async listArchived(taskGroupIds) {
    await delay();
    return getMockGroups()
      .filter((g) => taskGroupIds.includes(g.id))
      .flatMap((g) => g.tasks)
      .filter((t) => t.isArchived);
  },

  async restore(id) {
    await delay();
    patchTask(id, { isArchived: false });
  },
};
