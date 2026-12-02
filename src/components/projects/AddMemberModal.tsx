import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { validateEmail } from "@/lib/validation";
import { getErrorMessage, isAppError } from "@/types/appError";
import { ASSIGNABLE_ROLES, ROLE_LABEL, type ProjectRole } from "@/types/project";

type AddMemberModalProps = {
  // Recebe o e-mail e o papel; quem chama busca o usuário e adiciona.
  onSave: (email: string, role: ProjectRole) => Promise<void>;
  onClose: () => void;
};

export function AddMemberModal({ onSave, onClose }: AddMemberModalProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<ProjectRole>("MEMBER");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const validation = validateEmail(email);
    setEmailError(validation);
    if (validation) return;

    setSaving(true);
    setError("");
    try {
      await onSave(email.trim(), role);
    } catch (err) {
      // 404 aqui = não existe usuário com esse e-mail (a busca vem antes de adicionar).
      setError(isAppError(err) && err.status === 404 ? "Nenhum usuário cadastrado com esse e-mail." : getErrorMessage(err));
      setSaving(false);
    }
  }

  return (
    <Modal title="Adicionar membro" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {error && <Alert>{error}</Alert>}
        <Input
          label="E-mail do usuário"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={emailError}
          autoFocus
          placeholder="nome@exemplo.com"
        />
        <Field label="Papel">
          {(id) => (
            <select
              id={id}
              value={role}
              onChange={(e) => setRole(e.target.value as ProjectRole)}
              className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
            >
              {ASSIGNABLE_ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABEL[r]}
                </option>
              ))}
            </select>
          )}
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" className="h-9 px-4" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" className="h-9 px-4" disabled={saving}>
            {saving ? "Adicionando..." : "Adicionar"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
