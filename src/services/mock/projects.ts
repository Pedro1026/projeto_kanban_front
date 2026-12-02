import type { ArchivedProject, Project, ProjectMember } from "@/types/project";
import { getSessionUser } from "../session";
import type { ProjectsService } from "../projectsService";
import { delay } from "./delay";

// Projetos falsos salvos no localStorage.
const KEY = "ifp:mock:projects";

type MockProject = Project & { archivedAt: string | null };

function getProjects(): MockProject[] {
  return JSON.parse(localStorage.getItem(KEY) ?? "[]");
}

function saveProjects(projects: MockProject[]) {
  localStorage.setItem(KEY, JSON.stringify(projects));
}

// Membros falsos, por projeto. Sem nada salvo, o projeto tem só o usuário logado, como dono.
const membersKey = (projectId: string) => `ifp:mock:members:${projectId}`;

function getMembers(projectId: string): ProjectMember[] {
  const saved = localStorage.getItem(membersKey(projectId));
  if (saved) return JSON.parse(saved);
  const user = getSessionUser();
  if (!user) return [];
  return [{ userId: user.id, username: user.username, email: user.email, role: "OWNER", joinedAt: new Date().toISOString() }];
}

function saveMembers(projectId: string, members: ProjectMember[]) {
  localStorage.setItem(membersKey(projectId), JSON.stringify(members));
}

export const mockProjectsService: ProjectsService = {
  async list() {
    await delay();
    const userId = getSessionUser()?.id;
    return getProjects().filter((p) => p.ownerId === userId && p.archivedAt === null);
  },

  async getById(id) {
    await delay();
    const project = getProjects().find((p) => p.id === id);
    if (!project) throw { status: 404, message: "Projeto não encontrado" };
    // No mock só existe o dono, então o papel é sempre OWNER.
    return { ...project, role: "OWNER" };
  },

  async listArchived(userId) {
    await delay();
    return getProjects()
      .filter((p) => p.ownerId === userId && p.archivedAt !== null)
      .map((p): ArchivedProject => ({ id: p.id, name: p.name, archivedAt: p.archivedAt ?? "" }));
  },

  async create(name) {
    await delay();
    const project: MockProject = {
      id: crypto.randomUUID(),
      name,
      ownerId: getSessionUser()?.id ?? "",
      createdAt: new Date().toISOString(),
      archivedAt: null,
    };
    saveProjects([...getProjects(), project]);
  },

  async rename(id, name) {
    await delay();
    saveProjects(getProjects().map((p) => (p.id === id ? { ...p, name } : p)));
  },

  async archive(id) {
    await delay();
    const now = new Date().toISOString();
    saveProjects(getProjects().map((p) => (p.id === id ? { ...p, archivedAt: now } : p)));
  },

  async restore(id) {
    await delay();
    saveProjects(getProjects().map((p) => (p.id === id ? { ...p, archivedAt: null } : p)));
  },

  async remove(id) {
    await delay();
    saveProjects(getProjects().filter((p) => p.id !== id));
  },

  async listMember(projectId) {
    await delay();
    return getMembers(projectId);
  },

  async addMember(projectId, userId, role) {
    await delay();
    const members = getMembers(projectId);
    if (members.some((m) => m.userId === userId)) throw { status: 409, message: "Já é membro do projeto" };
    // O mock não tem os dados do outro usuário; mostra só o começo do id.
    const member: ProjectMember = { userId, username: userId.slice(0, 8), email: "", role, joinedAt: new Date().toISOString() };
    saveMembers(projectId, [...members, member]);
  },

  async changeMemberRole(projectId, userId, role) {
    await delay();
    saveMembers(projectId, getMembers(projectId).map((m) => (m.userId === userId ? { ...m, role } : m)));
  },

  async removeMember(projectId, userId) {
    await delay();
    const members = getMembers(projectId);
    // Igual à API: o dono não pode ser removido.
    if (members.find((m) => m.userId === userId)?.role === "OWNER") {
      throw { status: 422, message: "O dono não pode ser removido" };
    }
    saveMembers(projectId, members.filter((m) => m.userId !== userId));
  },
};
