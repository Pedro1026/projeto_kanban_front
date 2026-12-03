// Cores "fixas por id": o mesmo projeto ou pessoa sempre recebe a mesma cor, sem salvar nada.
// Tons botânicos pastéis da identidade Forest Kanban.
// As classes ficam escritas por extenso porque o Tailwind só gera o CSS das classes que encontra no código.

const PROJECT_COLORS = [
  "bg-[#DAF1DE] text-[#235347]",
  "bg-[#E6EBDD] text-[#3B5237]",
  "bg-[#DDEBE8] text-[#1F534A]",
  "bg-[#EDE9DA] text-[#665734]",
  "bg-[#E8EEDF] text-[#2D5238]",
  "bg-[#E2EDE8] text-[#235347]",
];

const AVATAR_COLORS = [
  "bg-[#DAF1DE] text-[#235347]",
  "bg-[#DDEBE8] text-[#163832]",
  "bg-[#E8EEDF] text-[#235347]",
  "bg-[#EDE9DA] text-[#5C4E2E]",
  "bg-[#E4EFEA] text-[#163832]",
  "bg-[#E6EBDD] text-[#354E33]",
];

// Soma simples dos caracteres: não precisa ser aleatória, só estável.
function hash(text: string): number {
  let total = 0;
  for (const char of text) total = (total * 31 + char.charCodeAt(0)) % 1_000_003;
  return total;
}

export function projectColor(id: string): string {
  return PROJECT_COLORS.at(hash(id) % PROJECT_COLORS.length) ?? "bg-[#DAF1DE] text-[#235347]";
}

export function avatarColor(name: string): string {
  return AVATAR_COLORS.at(hash(name) % AVATAR_COLORS.length) ?? "bg-[#DAF1DE] text-[#235347]";
}
