import type { ArchivedProject, 
  Project, 
  ProjectDetails,
  ProjectMember, 
} from "@/types/project";

import { api } from "../api";
import type { ProjectsService } from "../projectsService";

export const httpProjectsService: ProjectsService = {
  async list() {
    // A API pagina os resultados; pedimos 100 para vir tudo de uma vez.
    const response = await api.get<Project[]>("/api/v1/projects", {
      params: { page: 0, size: 100 },
    });
    return response.data;
  },

  async getById(id) {
    // A API chama o id de "projectId" aqui; trocamos para "id" como nos outros.
    const response = await api.get<Omit<ProjectDetails, "id"> & { projectId: string }>(
      `/api/v1/projects/${id}`,
    );
    const { projectId, ...rest } = response.data;
    return { id: projectId, ...rest };
  },

  async listArchived(userId) {
    const response = await api.get<ArchivedProject[]>("/api/v1/projects/archived", {
      params: { userId, page: 0, size: 100 },
    });
    return response.data;
  },

  async create(name) {
    await api.post("/api/v1/projects", { name });
  },

  async rename(id, name) {
    await api.put(`/api/v1/projects/${id}`, { name });
  },

  async archive(id) {
    await api.patch(`/api/v1/projects/${id}/archive`);
  },

  async restore(id) {
    await api.patch(`/api/v1/projects/${id}/restore`);
  },

  async remove(id) {
    await api.delete(`/api/v1/projects/${id}`);
  },

  async listMember(projectId) {
    const response = await api.get<ProjectMember[]>(
      `/api/v1/projects/${projectId}/members`,
      { params: { page: 0, size: 100 } },
    );

    return response.data;
  },

  async addMember(projectId, userId, role) {
    await api.post(`/api/v1/projects/${projectId}/members`, { userId, role });
  },

  async changeMemberRole(projectId, userId, role) {
    await api.patch(`/api/v1/projects/${projectId}/members/${userId}`, { role });
  },

  async removeMember(projectId, userId) {
    // A API recusa remover o dono (422).
    await api.delete(`/api/v1/projects/${projectId}/members/${userId}`);
  },
};
