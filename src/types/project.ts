export type ProjectRole = "OWNER" | "ADMIN" | "MEMBER" | "VIEWER";

// Projeto como vem de GET /api/v1/projects
export type Project = {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
};

// Projeto arquivado, como vem de GET /api/v1/projects/archived
export type ArchivedProject = {
  id: string;
  name: string;
  archivedAt: string;
};

// Detalhe de um projeto (GET /api/v1/projects/{id}), com o papel do usuário logado.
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
}

// Só OWNER e ADMIN podem editar o projeto, os quadros e as colunas.
export function canEdit(role: ProjectRole): boolean {
  return role === "OWNER" || role === "ADMIN";
}


// Cards: qualquer membro trabalha neles; VIEWER só visualiza.
export function canEditTasks(role: ProjectRole): boolean {
  return role !== "VIEWER";
}
