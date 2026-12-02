import type { AppError } from "@/types/appError";
import { api } from "../api";
import { getSessionUser } from "../session";
import type { TasksService } from "../tasksService";

// O formulário usa "2026-12-10"; a API espera data e hora sem fuso. Usamos o fim do dia.
function toApiDate(date: string | null): string | null {
  return date ? `${date}T23:59:00` : null;
}

export const httpTasksService: TasksService = {
  async create(taskGroupId, input, position) {
    const user = getSessionUser();
    if (!user) throw { status: 401, message: "Sua sessão expirou. Entre novamente." } satisfies AppError;
    // A API não reposiciona ao criar: quem chama manda a próxima posição livre.
    await api.post("/task", { ...input, dueDate: toApiDate(input.dueDate), taskGroupId, creatorId: user.id, position });
  },

  async update(id, input) {
    // Limitação da API: campo null = "não mexer". Não dá para apagar prazo, responsável ou descrição.
    await api.put(`/task/${id}`, { ...input, dueDate: toApiDate(input.dueDate) });
  },

  async move(id, taskGroupId, newPosition) {
    // newPosition = lugar na lista da coluna de destino. A API renumera as duas colunas (conferido com curl).
    await api.patch(`/task/${id}/move`, { taskGroupId, newPosition });
  },

  async archive(id) {
    await api.patch(`/task/${id}/archived`);
  },
};
