import type { Task, TaskInput } from "@/types/task";
import { dataSource } from "./config";
import { httpTasksService } from "./http/tasks";
import { mockTasksService } from "./mock/tasks";

// Cards. Não há "listar": as tarefas já vêm dentro das colunas (taskGroupsService.listByBoard).
export type TasksService = {
  create(taskGroupId: string, input: TaskInput, position: number): Promise<void>;
  update(id: string, input: TaskInput): Promise<void>;
  move(id: string, taskGroupId: string, newPosition: number): Promise<void>;
  archive(id: string): Promise<void>;
  // Cards arquivados que pertencem a estas colunas (as colunas ativas do quadro).
  listArchived(taskGroupIds: string[]): Promise<Task[]>;
  restore(id: string): Promise<void>;
};

export const tasksService: TasksService =
  dataSource.tasks === "http" ? httpTasksService : mockTasksService;
