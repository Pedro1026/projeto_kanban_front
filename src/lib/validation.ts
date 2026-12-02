// Mesmas regras de validação do backend (ver CLAUDE.md / docs/api.md).

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateUsername(value: string): string | undefined {
  const v = value.trim();
  if (!v) return 'Informe o nome de usuário.';
  if (v.length < 3 || v.length > 10) return 'O nome de usuário deve ter de 3 a 10 caracteres.';
  return undefined;
}

export function validateEmail(value: string): string | undefined {
  const v = value.trim();
  if (!v) return 'Informe o e-mail.';
  if (!EMAIL_REGEX.test(v)) return 'Informe um e-mail válido.';
  return undefined;
}

export function validatePassword(value: string): string | undefined {
  if (!value) return 'Informe a senha.';
  if (value.length < 4 || value.length > 8) return 'A senha deve ter de 4 a 8 caracteres.';
  return undefined;
}

export function validatePasswordConfirmation(password: string, confirmation: string): string | undefined {
  if (!confirmation) return 'Confirme a senha.';
  if (password !== confirmation) return 'As senhas não coincidem.';
  return undefined;
}

/** Remove as chaves sem erro; útil para saber se o formulário é válido. */
export function compactErrors<K extends string>(errors: Record<K, string | undefined>): Partial<Record<K, string>> {
  const result: Partial<Record<K, string>> = {};
  for (const key of Object.keys(errors) as K[]) {
    const message = errors[key];
    if (message) result[key] = message;
  }
  return result;
}

export function validateProjectName(value: string): string | undefined {
  const v = value.trim();
  if (!v) return 'Informe o nome do projeto.';
  if (v.length < 3 || v.length > 100) return 'O nome deve ter de 3 a 100 caracteres.';
  return undefined;
}

export function validateBoardName(value: string): string | undefined {
  const v = value.trim();
  if (!v) return 'Informe o nome do quadro.';
  if (v.length < 3 || v.length > 30) return 'O nome deve ter de 3 a 30 caracteres.';
  return undefined;
}

export function validateColumnName(value: string): string | undefined {
  const v = value.trim();
  if (!v) return 'Informe o nome da coluna.';
  if (v.length < 3 || v.length > 30) return 'O nome deve ter de 3 a 30 caracteres.';
  return undefined;
}

export function validateTaskTitle(value: string): string | undefined {
  const v = value.trim();
  if (!v) return 'Informe o título do card.';
  if (v.length < 3 || v.length > 100) return 'O título deve ter de 3 a 100 caracteres.';
  return undefined;
}

export function validateTaskDescription(value: string): string | undefined {
  if (value.trim().length > 500) return 'A descrição deve ter no máximo 500 caracteres.';
  return undefined;
}

/** Prazo no formato "2026-12-10". Ao criar, não aceita data passada. */
export function validateDueDate(value: string, today: string, isNew: boolean): string | undefined {
  if (value && isNew && value < today) return 'O prazo não pode ser anterior a hoje.';
  return undefined;
}
