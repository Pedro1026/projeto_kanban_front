import type { ProjectRole } from "@/types/project";
import type { Priority } from "@/types/task";

// Cor de cada etiqueta (Badge), para prioridade e papel terem a mesma cor em todo o app.
export type Tone = "red" | "amber" | "green" | "blue" | "violet" | "slate";

export const PRIORITY_TONE: Record<Priority, Tone> = { HIGH: "red", MEDIUM: "amber", LOW: "green" };

export const ROLE_TONE: Record<ProjectRole, Tone> = { OWNER: "green", ADMIN: "green", MEMBER: "slate", VIEWER: "slate" };
