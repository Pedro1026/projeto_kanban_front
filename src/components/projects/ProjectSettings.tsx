import { useState, type FormEvent } from "react";
import { Archive } from "lucide-react";
import { useNavigate } from "react-router";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/Input";
import { validateProjectName } from "@/lib/validation";
import { projectsService } from "@/services/projectsService";
import { getErrorMessage } from "@/types/appError";
import type { ProjectDetails } from "@/types/project";

type ProjectSettingsProps = {
  project: ProjectDetails;
  onRenamed: (name: string) => void;
};

// Aba Configurações (tela 10): renomear e arquivar o projeto.
export function ProjectSettings({ project, onRenamed }: ProjectSettingsProps) {
  const navigate = useNavigate();
  const [name, setName] = useState(project.name);
  const [nameError, setNameError] = useState<string | undefined>();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    setError("");
    const validation = validateProjectName(name);
    setNameError(validation);
    if (validation) return;

    setSaving(true);
    try {
      await projectsService.rename(project.id, name.trim());
      onRenamed(name.trim());
      setMessage("Nome do projeto atualizado.");
    } catch (err) {
      setError(getErrorMessage(err));
    }
    setSaving(false);
  }

  async function handleArchive() {
    if (!confirm(`Arquivar o projeto "${project.name}"? Os quadros dele também serão arquivados.`)) return;
    setError("");
    try {
      await projectsService.archive(project.id);
      // Projeto arquivado sai do Dashboard; vamos para a lista de arquivados.
      navigate("/projetos");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
      <form
        onSubmit={handleSave}
        noValidate
        className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(5,31,32,0.03)] lg:col-span-2"
      >
        <div className="border-b border-border pb-4">
          <h2 className="text-base font-bold text-foreground">Informações do projeto</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Atualize o nome do projeto.</p>
        </div>

        {message && <Alert variant="info">{message}</Alert>}
        {error && <Alert>{error}</Alert>}

        <Input label="Nome do projeto" value={name} onChange={(e) => setName(e.target.value)} error={nameError} />
        {/* A API não tem descrição de projeto, por isso o campo do protótipo não aparece. */}
        <div className="pt-1">
          <Button type="submit" className="h-10 px-5 font-semibold" disabled={saving}>
            {saving ? "Salvando..." : "Salvar alterações"}
          </Button>
        </div>
      </form>

      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(5,31,32,0.03)]">
        <div className="border-b border-border pb-4">
          <h2 className="text-base font-bold text-foreground">Ações do projeto</h2>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Ao arquivar, o projeto será movido para a lista de projetos arquivados.
        </p>
        <div>
          <Button variant="destructive" className="h-10 px-4 font-semibold" onClick={handleArchive}>
            <Archive /> Arquivar projeto
          </Button>
        </div>
      </div>
    </div>
  );
}
