import type { TaskGroup } from "@/types/taskGroup";
import type { TaskGroupsService } from "../taskGroupsService";
import { delay } from "./delay";

// Colunas falsas salvas no localStorage. As tarefas ficam dentro delas (veja mock/tasks.ts).
const KEY = "ifp:mock:taskGroups";

export type MockTaskGroup = TaskGroup & { archived: boolean };

export function getMockGroups(): MockTaskGroup[] {
  return JSON.parse(localStorage.getItem(KEY) ?? "[]");
}

export function saveMockGroups(groups: MockTaskGroup[]) {
  localStorage.setItem(KEY, JSON.stringify(groups));
}

export const mockTaskGroupsService: TaskGroupsService = {
  async listByBoard(boardId) {
    await delay();
    return getMockGroups()
      .filter((g) => g.boardId === boardId && !g.archived)
      .sort((a, b) => a.position - b.position)
      // Igual à API: sem as tarefas arquivadas. A ordem dos cards é por position.
      .map((g) => ({
        ...g,
        tasks: g.tasks.filter((t) => !t.isArchived).sort((a, b) => a.position - b.position),
      }));
  },

  async create(boardId, name, position) {
    await delay();
    saveMockGroups([...getMockGroups(), { id: crypto.randomUUID(), name, position, boardId, tasks: [], archived: false }]);
  },

  async rename(id, name) {
    await delay();
    saveMockGroups(getMockGroups().map((g) => (g.id === id ? { ...g, name } : g)));
  },

  async move(id, _boardId, newPosition) {
    await delay();
    // Igual à API: troca de lugar com a coluna que estava na posição de destino.
    const groups = getMockGroups();
    const moving = groups.find((g) => g.id === id);
    if (!moving) return;
    const oldPosition = moving.position;
    saveMockGroups(
      groups.map((g) => {
        if (g.id === id) return { ...g, position: newPosition };
        if (g.boardId === moving.boardId && g.position === newPosition) return { ...g, position: oldPosition };
        return g;
      }),
    );
  },

  async archive(id) {
    await delay();
    saveMockGroups(getMockGroups().map((g) => (g.id === id ? { ...g, archived: true } : g)));
  },

  async remove(id) {
    await delay();
    saveMockGroups(getMockGroups().filter((g) => g.id !== id));
  },
};
