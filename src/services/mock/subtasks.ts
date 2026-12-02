import type { Subtask } from "@/types/subtask";
import type { SubtasksService } from "../subtasksService";
import { delay } from "./delay";

// Itens de checklist falsos salvos no localStorage.
const KEY = "ifp:mock:subtasks";

function getSubtasks(): Subtask[] {
  return JSON.parse(localStorage.getItem(KEY) ?? "[]");
}

function saveSubtasks(subtasks: Subtask[]) {
  localStorage.setItem(KEY, JSON.stringify(subtasks));
}

export const mockSubtasksService: SubtasksService = {
  async listByTask(taskId) {
    await delay(150);
    return getSubtasks()
      .filter((s) => s.taskId === taskId)
      .sort((a, b) => a.position - b.position);
  },

  async create(taskId, text, position) {
    await delay(150);
    saveSubtasks([...getSubtasks(), { id: crypto.randomUUID(), taskId, text, position, done: false }]);
  },

  async toggle(id) {
    await delay(150);
    saveSubtasks(getSubtasks().map((s) => (s.id === id ? { ...s, done: !s.done } : s)));
  },

  async remove(id) {
    await delay(150);
    saveSubtasks(getSubtasks().filter((s) => s.id !== id));
  },
};
