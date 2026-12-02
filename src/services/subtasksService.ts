import type { Subtask } from "@/types/subtask";
import { dataSource } from "./config";
import { httpSubtasksService } from "./http/subtasks";
import { mockSubtasksService } from "./mock/subtasks";

// Checklist (subtarefas) de um card.
export type SubtasksService = {
  listByTask(taskId: string): Promise<Subtask[]>;
  create(taskId: string, text: string, position: number): Promise<void>;
  toggle(id: string): Promise<void>;
  remove(id: string): Promise<void>;
};

export const subtasksService: SubtasksService =
  dataSource.subtasks === "http" ? httpSubtasksService : mockSubtasksService;
