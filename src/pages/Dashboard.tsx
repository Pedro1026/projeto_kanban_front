import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { NameFormModal } from "@/components/ui/NameFormModal";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/Input";
import { NewItemCard } from "@/components/ui/NewItemCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/hooks/useAuth";
import { validateProjectName } from "@/lib/validation";
import { projectsService } from "@/services/projectsService";
import { getErrorMessage } from "@/types/appError";
import type { Project } from "@/types/project";

export function Dashboard() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [renaming, setRenaming] = useState<Project | null>(null);

  // Carrega os projetos quando a tela abre.
  useEffect(() => {
    projectsService
      .list()
      .then((data) => setProjects(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Recarrega a lista depois de criar, renomear, arquivar ou excluir.
  async function reload() {
    try {
      setProjects(await projectsService.list());
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  // Limpa as mensagens antigas antes de cada ação.
  function clearMessages() {
    setError("");
    setSuccess("");
  }

  async function handleCreate(name: string) {
    clearMessages();
    await projectsService.create(name);
    setShowCreate(false);
    setSuccess("Projeto criado.");
    reload();
  }

  async function handleRename(name: string) {
    if (!renaming) return;
    clearMessages();
    await projectsService.rename(renaming.id, name);
    setRenaming(null);
    setSuccess("Projeto renomeado.");
    reload();
  }

  async function handleArchive(project: Project) {
    if (!confirm(`Arquivar o projeto "${project.name}"?`)) return;
    clearMessages();
    try {
      await projectsService.archive(project.id);
      setSuccess("Projeto arquivado.");
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete(project: Project) {
    if (!confirm(`Excluir o projeto "${project.name}"? Não dá para desfazer.`)) return;
    clearMessages();
    try {
      await projectsService.remove(project.id);
      setSuccess("Projeto excluído.");
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  // A busca é feita aqui no front, a API não tem filtro por nome.
  const filtered = projects.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Bem-vindo, {user?.username}!</h1>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
        <div className="sm:w-72">
          <Input
            placeholder="Buscar projetos..."
            icon={<Search />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button className="h-10 px-4" onClick={() => setShowCreate(true)}>
          <Plus /> Novo Projeto
        </Button>
      </div>

      {success && <Alert variant="info">{success}</Alert>}
      {error && <Alert>{error}</Alert>}

      <h2 className="text-lg font-semibold">Meus Projetos</h2>

      {loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Carregando projetos">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      )}

      {!loading && projects.length === 0 && !error && (
        <p className="text-muted-foreground">Você ainda não tem projetos. Crie o primeiro abaixo.</p>
      )}

      {!loading && projects.length > 0 && filtered.length === 0 && (
        <p className="text-muted-foreground">Nenhum projeto encontrado.</p>
      )}

      {!loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              isOwner={project.ownerId === user?.id}
              onRename={() => setRenaming(project)}
              onArchive={() => handleArchive(project)}
              onDelete={() => handleDelete(project)}
            />
          ))}
          {/* Sem busca ativa, a grade termina com o atalho para criar. */}
          {!search && <NewItemCard label="Novo Projeto" onClick={() => setShowCreate(true)} className="min-h-28" />}
        </div>
      )}

      {showCreate && (
        <NameFormModal
          title="Novo projeto"
          label="Nome do projeto"
          validate={validateProjectName}
          onSave={handleCreate}
          onClose={() => setShowCreate(false)}
        />
      )}
      {renaming && (
        <NameFormModal
          title="Renomear projeto"
          label="Nome do projeto"
          validate={validateProjectName}
          initialName={renaming.name}
          onSave={handleRename}
          onClose={() => setRenaming(null)}
        />
      )}
    </section>
  );
}
