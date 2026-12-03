import { isAppError, type AppError } from "@/types/appError";
import type { Task } from "@/types/task";
import { api } from "../api";
import { getSessionUser } from "../session";
import type { TasksService } from "../tasksService";
import { addArchivedTaskId, getArchivedTaskIds, removeArchivedTaskIds } from "./archivedTaskIds";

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
    addArchivedTaskId(id);
  },

  async listArchived(taskGroupIds) {
    // Sem rota de listagem: buscamos cada card anotado com GET /task/{id} (a resposta traz isArchived).
    const ids = getArchivedTaskIds();
    const found = await Promise.all(
      ids.map((id) =>
        api
          .get<Task>(`/task/${id}`)
          .then((response) => response.data)
          .catch((err: unknown) => {
            if (isAppError(err) && err.status === 404) return null; // card excluído
            throw err;
          }),
      ),
    );

    // Tira da anotação o que não precisa mais: card excluído ou já restaurado por outra pessoa.
    removeArchivedTaskIds(ids.filter((_, i) => !found[i]?.isArchived));

    // Cards de outros quadros ou de colunas arquivadas ficam anotados, mas não aparecem aqui.
    return found.filter((t): t is Task => t !== null && t.isArchived && taskGroupIds.includes(t.taskGroupId));
  },

  async restore(id) {
    // A API devolve o card para a coluna e a posição de antes (arquivar não renumera).
    await api.patch(`/task/${id}/activate`);
    removeArchivedTaskIds([id]);
  },
};
