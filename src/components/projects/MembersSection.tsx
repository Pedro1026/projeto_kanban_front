import { useEffect, useState } from "react";
import { Trash2, UserPlus } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/Select";
import { projectsService } from "@/services/projectsService";
import { usersService } from "@/services/usersService";
import { getErrorMessage } from "@/types/appError";
import { ASSIGNABLE_ROLES, ROLE_LABEL, type ProjectMember, type ProjectRole } from "@/types/project";
import { AddMemberModal } from "./AddMemberModal";

type MembersSectionProps = {
  projectId: string;
  canEdit: boolean; // OWNER e ADMIN gerenciam membros
};

// Tela 6: membros do projeto. Listar, adicionar, trocar papel e remover.
export function MembersSection({ projectId, canEdit }: MembersSectionProps) {
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    projectsService
      .listMember(projectId)
      .then((data) => setMembers(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [projectId]);

  async function reload() {
    try {
      setMembers(await projectsService.listMember(projectId));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  // Roda uma ação, mostra a mensagem de sucesso (ou o erro) e recarrega a lista.
  async function runAction(action: () => Promise<void>, successMessage: string) {
    setError("");
    setSuccess("");
    try {
      await action();
      setSuccess(successMessage);
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  // A API adiciona por id; a pessoa digita o e-mail, então buscamos o usuário antes.
  async function handleAdd(email: string, role: ProjectRole) {
    setError("");
    setSuccess("");
    const user = await usersService.findByEmail(email);
    await projectsService.addMember(projectId, user.id, role);
    setShowAdd(false);
    setSuccess(`${user.username} foi adicionado ao projeto.`);
    reload();
  }

  function handleChangeRole(member: ProjectMember, role: ProjectRole) {
    runAction(() => projectsService.changeMemberRole(projectId, member.userId, role), "Papel atualizado.");
  }

  function handleRemove(member: ProjectMember) {
    if (!confirm(`Remover ${member.username} do projeto?`)) return;
    runAction(() => projectsService.removeMember(projectId, member.userId), "Membro removido.");
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Membros do projeto</h2>
        {canEdit && (
          <Button className="h-9 px-4" onClick={() => setShowAdd(true)}>
            <UserPlus /> Adicionar membro
          </Button>
        )}
      </div>

      {success && <Alert variant="info">{success}</Alert>}
      {error && <Alert>{error}</Alert>}

      {loading && <p className="text-muted-foreground">Carregando membros...</p>}

      {!loading && !error && members.length === 0 && <p className="text-muted-foreground">Nenhum membro encontrado.</p>}

      {members.length > 0 && (
        <ul className="divide-y rounded-xl border bg-card">
          {members.map((member) => (
            <li key={member.userId} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="font-medium">{member.username}</p>
                <p className="truncate text-sm text-muted-foreground">{member.email}</p>
              </div>

              {/* O dono não muda de papel nem sai do projeto (a API recusa). */}
              {canEdit && member.role !== "OWNER" ? (
                <div className="flex items-center gap-2">
                  <label className="sr-only" htmlFor={`role-${member.userId}`}>
                    Papel de {member.username}
                  </label>
                  <Select
                    compact
                    id={`role-${member.userId}`}
                    value={member.role}
                    onChange={(e) => handleChangeRole(member, e.target.value as ProjectRole)}
                  >
                    {ASSIGNABLE_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABEL[r]}
                      </option>
                    ))}
                  </Select>
                  <button
                    type="button"
                    onClick={() => handleRemove(member)}
                    aria-label={`Remover ${member.username}`}
                    className="rounded p-2 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ) : (
                <span className="text-sm">{ROLE_LABEL[member.role]}</span>
              )}
            </li>
          ))}
        </ul>
      )}

      {showAdd && <AddMemberModal onSave={handleAdd} onClose={() => setShowAdd(false)} />}
    </section>
  );
}
