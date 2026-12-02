import axios, { AxiosError } from "axios";
import type { AppError } from "@/types/appError";
import { getSessionUser } from "./session";

export const api = axios.create();

api.interceptors.request.use((config) => {
  const user = getSessionUser();
  if (user) {
    config.headers["X-User-Id"] = user.id;
  }
  return config;
});

type ApiErrorBody = {
  message?: string;
  validationErrors?: Record<string, string>;
};

const messagesByStatus: Record<number, string> = {
  401: "Sua sessão expirou. Entre novamente.",
  403: "Você não tem permissão para fazer isso.",
  404: "Não encontrado. Ele pode ter sido excluído.",
  409: "Não foi possível: o registro já existe ou já está nesse estado.",
  422: "Essa operação não é permitida.",
  500: "Erro no servidor. Tente novamente.",
};

// Quando dá erro, transforma a resposta da API em um AppError simples.
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorBody>) => {
    // Sem resposta = backend desligado ou fora do ar.
    if (!error.response) {
      const appError: AppError = {
        message:
          "Não foi possível conectar ao servidor. O backend está rodando?",
      };
      return Promise.reject(appError);
    }

    const status = error.response.status;
    const data = error.response.data;
    const appError: AppError = {
      status,
      message:
        messagesByStatus[status] ??
        data?.message ??
        "Erro ao falar com o servidor.",
    };

    // Erro de validação: a API manda os campos em validationErrors.
    if (data?.validationErrors) {
      appError.message = "Verifique os campos do formulário.";
      appError.fieldErrors = data.validationErrors;
    }

    return Promise.reject(appError);
  },
);
