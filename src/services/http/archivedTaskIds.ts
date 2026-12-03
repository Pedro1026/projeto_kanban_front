// A API não tem rota para listar cards arquivados (docs/api.md → "Lacunas", item 12).
// Então o front anota aqui o id de cada card que arquiva e depois busca um por um.
// Só ids: os dados do card continuam vindo da API.
const STORAGE_KEY = "ifp:archivedTaskIds";

export function getArchivedTaskIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function addArchivedTaskId(id: string): void {
  const ids = getArchivedTaskIds();
  if (!ids.includes(id)) localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids, id]));
}

export function removeArchivedTaskIds(toRemove: string[]): void {
  if (toRemove.length === 0) return;
  const ids = getArchivedTaskIds().filter((id) => !toRemove.includes(id));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}
