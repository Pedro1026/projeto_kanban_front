import type { Subtask } from "@/types/subtask";
import { api } from "../api";
import type { SubtasksService } from "../subtasksService";

// Formato da API (campos em português). status = marcado ou não.
type ApiSubtask = { id: string; taskId: string; texto: string; posicao: number; status: boolean; data: string };

export const httpSubtasksService: SubtasksService = {
  async listByTask(taskId) {
    const response = await api.get<ApiSubtask[]>(`/api/v1/subtasks/task/${taskId}`);
    return response.data
      .map((s) => ({ id: s.id, taskId: s.taskId, text: s.texto, position: s.posicao, done: s.status }))
      .sort((a: Subtask, b: Subtask) => a.position - b.position);
  },

  async create(taskId, text, position) {
    await api.post("/api/v1/subtasks", { taskId, texto: text, posicao: position });
  },

  async toggle(id) {
    await api.patch(`/api/v1/subtasks/${id}/toggle`);
  },

  async remove(id) {
    await api.delete(`/api/v1/subtasks/${id}`);
  },
};
