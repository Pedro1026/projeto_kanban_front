import { useEffect, useState } from "react";
import { Plus, Trash2, UserCog } from "lucide-react";
import { ActionsMenu } from "@/components/ui/ActionsMenu";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/button";
import { projectsService } from "@/services/projectsService";
import { usersService } from "@/services/usersService";
import { ROLE_TONE } from "@/lib/tones";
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

  const memberCountLabel =
    members.length === 1 ? "1 pessoa com acesso a este projeto." : `${members.length} pessoas com acesso a este projeto.`;

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground">Membros do projeto</h2>
          {!loading && <p className="mt-0.5 text-sm text-muted-foreground">{memberCountLabel}</p>}
        </div>
        {canEdit && (
          <Button className="h-10 px-4 font-semibold" onClick={() => setShowAdd(true)}>
            <Plus /> Adicionar membro
          </Button>
        )}
      </div>

      {success && <Alert variant="info">{success}</Alert>}
      {error && <Alert>{error}</Alert>}

      {loading && (
        <div className="flex flex-col gap-2" aria-label="Carregando membros">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      )}

      {!loading && !error && members.length === 0 && <p className="text-sm text-muted-foreground">Nenhum membro encontrado.</p>}

      {members.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(5,31,32,0.03)]">
          <div className="hidden grid-cols-[1fr_170px_72px] items-center border-b border-border bg-[#F7FAF8] px-6 py-3.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase sm:grid">
            <span>Pessoa</span>
            <span>Permissão</span>
            <span className="text-right">Ações</span>
          </div>

          <ul className="divide-y divide-border">
            {members.map((member) => (
              <li
                key={member.userId}
                className="grid grid-cols-[1fr_auto] items-center gap-3 px-6 py-4 sm:grid-cols-[1fr_170px_72px]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <Avatar name={member.username} shape="rounded" className="size-10 text-xs" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{member.username}</p>
                    <p className="truncate text-xs text-muted-foreground">{member.email}</p>
                  </div>
                </div>

                <div className="justify-self-end sm:justify-self-start">
                  <Badge tone={ROLE_TONE[member.role]}>{ROLE_LABEL[member.role]}</Badge>
                </div>

                {/* O dono não muda de papel nem sai do projeto (a API recusa). O espaço vazio mantém o alinhamento. */}
                <div className="col-span-2 flex justify-end sm:col-span-1">
                  {canEdit &&
                    (member.role === "OWNER" ? (
                      <span className="w-7" aria-hidden="true" />
                    ) : (
                      <ActionsMenu
                        label={`Ações do membro ${member.username}`}
                        actions={[
                          ...ASSIGNABLE_ROLES.filter((r) => r !== member.role).map((r) => ({
                            label: `Tornar ${ROLE_LABEL[r]}`,
                            icon: <UserCog />,
                            onSelect: () => handleChangeRole(member, r),
                          })),
                          { label: "Remover do projeto", icon: <Trash2 />, onSelect: () => handleRemove(member), danger: true },
                        ]}
                      />
                    ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {showAdd && <AddMemberModal onSave={handleAdd} onClose={() => setShowAdd(false)} />}
    </section>
  );
}
