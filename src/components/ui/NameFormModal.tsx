import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { getErrorMessage } from "@/types/appError";

type NameFormModalProps = {
  title: string;
  label: string;
  initialName?: string;
  validate: (value: string) => string | undefined;
  onSave: (name: string) => Promise<void>;
  onClose: () => void;
};

// Formulário com um campo de nome. Usado para criar/renomear projeto, quadro e coluna.
export function NameFormModal({ title, label, initialName = "", validate, onSave, onClose }: NameFormModalProps) {
  const [name, setName] = useState(initialName);
  const [nameError, setNameError] = useState<string | undefined>();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const validation = validate(name);
    setNameError(validation);
    if (validation) return;

    setSaving(true);
    setError("");
    try {
      await onSave(name.trim());
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {error && <Alert>{error}</Alert>}
        <Input label={label} value={name} onChange={(e) => setName(e.target.value)} error={nameError} autoFocus />
        <div className="mt-1 flex justify-end gap-2.5 border-t border-border pt-4">
          <Button type="button" variant="outline" className="h-10 px-4" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" className="h-10 px-5 font-semibold" disabled={saving}>
            {saving ? "Salvando..." : "Salvar"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
