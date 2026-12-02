import type { TaskGroup } from "@/types/taskGroup";
import { api } from "../api";
import type { TaskGroupsService } from "../taskGroupsService";

export const httpTaskGroupsService: TaskGroupsService = {
  async listByBoard(boardId) {
    // Vem com as tarefas de cada coluna, sem as arquivadas.
    const response = await api.get<TaskGroup[]>(`/api/v1/task_group/board/${boardId}`);
    // Ordenamos colunas e cards aqui para não depender da ordem que a API devolve.
    return [...response.data]
      .sort((a, b) => a.position - b.position)
      .map((g) => ({ ...g, tasks: [...g.tasks].sort((a, b) => a.position - b.position) }));
  },

  async create(boardId, name, position) {
    await api.post("/api/v1/task_group", { name, position, boardId });
  },

  async rename(id, name) {
    await api.patch(`/api/v1/task_group/${id}/rename`, { name });
  },

  async move(id, boardId, newPosition) {
    // A API reposiciona as outras colunas sozinha.
    await api.patch(`/api/v1/task_group/${id}/move`, { newPosition, boardId });
  },

  async archive(id) {
    await api.patch(`/api/v1/task_group/${id}/archive`);
  },

  async remove(id) {
    // Apaga a coluna e as tarefas dela.
    await api.delete(`/api/v1/task_group/${id}`);
  },
};
