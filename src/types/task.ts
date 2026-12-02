// Prioridade como a API guarda. Na tela: Baixa, Média e Alta.
export type Priority = "LOW" | "MEDIUM" | "HIGH";

// Tarefa (card), como vem dentro de cada coluna em GET /api/v1/task_group/board/{id}
export type Task = {
  id: string;
  taskGroupId: string;
  creatorId: string;
  assigneeId: string | null;
  title: string;
  description: string | null;
  priority: Priority | null;
  position: number;
  dueDate: string | null;
  isArchived: boolean;
};

// Campos que o formulário do card edita. dueDate aqui é só a data ("2026-12-10");
// o service http converte para o formato da API.
export type TaskInput = {
  title: string;
  description: string | null;
  priority: Priority;
  assigneeId: string | null;
  dueDate: string | null;
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  LOW: "Baixa",
  MEDIUM: "Média",
  HIGH: "Alta",
};
