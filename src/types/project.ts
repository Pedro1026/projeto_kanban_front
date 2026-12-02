export const ROLE_LABEL: Record<ProjectRole, string> = {
  OWNER: "Dono",
  ADMIN: "Administrador",
  MEMBER: "Membro",
  VIEWER: "Visualizador",
};

// Papéis que dá para dar a um membro. OWNER fica de fora: só existe um dono por projeto.
export const ASSIGNABLE_ROLES: ProjectRole[] = ["ADMIN", "MEMBER", "VIEWER"];

export type ProjectRole = "OWNER" | "ADMIN" | "MEMBER" | "VIEWER";

export type Project = {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
};

export type ArchivedProject = {
  id: string;
  name: string;
  archivedAt: string;
};

export type ProjectDetails = {
  id: string;
  name: string;
  ownerId: string;
  role: ProjectRole;
  createdAt: string;
  archivedAt: string | null;
};

export type ProjectMember = {
  userId: string;
  username: string;
  email: string;
  role: ProjectRole;
  joinedAt: string;
};

export function canEdit(role: ProjectRole): boolean {
  return role === "OWNER" || role === "ADMIN";
}

export function canEditTasks(role: ProjectRole): boolean {
  return role !== "VIEWER";
}
