// Cores "fixas por id": o mesmo projeto ou pessoa sempre recebe a mesma cor, sem salvar nada.
// As classes ficam escritas por extenso porque o Tailwind só gera o CSS das classes que encontra no código.

const PROJECT_COLORS = ["bg-blue-500", "bg-amber-400", "bg-violet-500", "bg-rose-500", "bg-emerald-500", "bg-cyan-500"];

const AVATAR_COLORS = [
  "bg-blue-100 text-blue-800",
  "bg-amber-100 text-amber-800",
  "bg-violet-100 text-violet-800",
  "bg-rose-100 text-rose-800",
  "bg-emerald-100 text-emerald-800",
  "bg-cyan-100 text-cyan-800",
];

// Soma simples dos caracteres: não precisa ser aleatória, só estável.
function hash(text: string): number {
  let total = 0;
  for (const char of text) total = (total * 31 + char.charCodeAt(0)) % 1_000_003;
  return total;
}

export function projectColor(id: string): string {
  return PROJECT_COLORS.at(hash(id) % PROJECT_COLORS.length) ?? "bg-blue-500";
}

export function avatarColor(name: string): string {
  return AVATAR_COLORS.at(hash(name) % AVATAR_COLORS.length) ?? "bg-slate-100 text-slate-800";
}
