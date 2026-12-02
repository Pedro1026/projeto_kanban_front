import { useState, type FormEvent } from "react";
import { Archive } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { toDateInput, todayISO } from "@/lib/date";
import { cn } from "@/lib/utils";
import { compactErrors, validateDueDate, validateTaskDescription, validateTaskTitle } from "@/lib/validation";
import { getErrorMessage } from "@/types/appError";
import type { ProjectMember } from "@/types/project";
import { PRIORITY_LABEL, type Priority, type Task, type TaskInput } from "@/types/task";
import type { TaskGroup } from "@/types/taskGroup";
import { Checklist } from "./Checklist";

type TaskModalProps = {
  task: Task | null; // null = criar card
  columnName: string;
  columns: TaskGroup[];
  members: ProjectMember[];
  readOnly: boolean; // VIEWER: só visualiza
  onSave: (input: TaskInput) => Promise<void>;
  onArchive: () => Promise<void>;
  onMove: (columnId: string) => void;
  onChecklistChange: () => void;
  onClose: () => void;
};

// Mesmo visual do componente Input, para select e textarea.
const fieldClass =
  "w-full rounded-lg border border-input bg-card px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 aria-invalid:border-destructive disabled:opacity-60";

const priorities = Object.keys(PRIORITY_LABEL) as Priority[];

// Um só formulário para criar, editar e visualizar o card.
export function TaskModal({ task, columnName, columns, members, readOnly, onSave, onArchive, onMove, onChecklistChange, onClose }: TaskModalProps) {
  const isNew = task === null;
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [priority, setPriority] = useState<Priority>(task?.priority ?? "MEDIUM");
  const [assigneeId, setAssigneeId] = useState(task?.assigneeId ?? "");
  const [dueDate, setDueDate] = useState(toDateInput(task?.dueDate ?? null));
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<"title" | "description" | "dueDate", string>>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const errors = compactErrors({
      title: validateTaskTitle(title),
      description: validateTaskDescription(description),
      dueDate: validateDueDate(dueDate, todayISO(), isNew),
    });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    setError("");
    try {
      await onSave({
        title: title.trim(),
        description: description.trim() || null,
        priority,
        assigneeId: assigneeId || null,
        dueDate: dueDate || null,
      });
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  }

  async function handleArchive() {
    setSaving(true);
    setError("");
    try {
      await onArchive();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  }

  const modalTitle = isNew ? "Criar card" : readOnly ? "Detalhes do card" : "Editar card";

  return (
    <Modal title={modalTitle} onClose={onClose} size="lg">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <p className="text-xs text-muted-foreground">Coluna: {columnName}</p>
        {error && <Alert>{error}</Alert>}

        <Input
          label="Título *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={fieldErrors.title}
          disabled={readOnly}
          autoFocus={!readOnly}
          placeholder="Título do card"
        />

        <Field label="Descrição" error={fieldErrors.description}>
          {(id) => (
            <textarea
              id={id}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              aria-invalid={fieldErrors.description ? true : undefined}
              disabled={readOnly}
              placeholder="Descrição do card..."
              className={cn(fieldClass, "py-2")}
            />
          )}
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Prioridade">
            {(id) => (
              <Select
                id={id}
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                disabled={readOnly}
              >
                {priorities.map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_LABEL[p]}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          <Field label="Responsável">
            {(id) => (
              <Select
                id={id}
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                disabled={readOnly}
              >
                <option value="">Sem responsável</option>
                {members.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.username}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          <Field label="Prazo" error={fieldErrors.dueDate}>
            {(id) => (
              <input
                id={id}
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                aria-invalid={fieldErrors.dueDate ? true : undefined}
                disabled={readOnly}
                className={cn(fieldClass, "h-10")}
              />
            )}
          </Field>
        </div>

        {/* O checklist precisa do id do card, então só aparece depois de criado. */}
        {!isNew && <Checklist taskId={task.id} readOnly={readOnly} onChange={onChecklistChange} />}

        {!isNew && !readOnly && (
          <p className="text-xs text-muted-foreground">
            Limitação da API: depois de preenchidos, descrição, responsável e prazo podem ser trocados, mas não apagados.
          </p>
        )}

        {/* Barra de ações, como no protótipo: arquivar e mover à esquerda, salvar à direita. */}
        <div className="-mx-6 -mb-6 flex flex-wrap items-center gap-2 border-t bg-muted/40 px-6 py-4">
          {!isNew && !readOnly && !confirmArchive && (
            <>
              <Button
                type="button"
                variant="ghost"
                aria-label="Arquivar card"
                title="Arquivar card"
                className="size-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => setConfirmArchive(true)}
                disabled={saving}
              >
                <Archive />
              </Button>

              {/* Alternativa ao arrastar, para quem usa teclado. */}
              <Select
                compact
                aria-label="Mover para outra coluna"
                className="w-40"
                value=""
                onChange={(e) => {
                  if (!e.target.value) return;
                  onMove(e.target.value);
                  onClose(); // o que não foi salvo no formulário é descartado
                }}
              >
                <option value="">Mover para...</option>
                {columns
                  .filter((c) => c.id !== task.taskGroupId)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </Select>
            </>
          )}
          {!isNew && !readOnly && confirmArchive && (
            <>
              <span className="text-sm font-medium">Arquivar este card?</span>
              <Button type="button" variant="destructive" className="h-9 px-3" onClick={handleArchive} disabled={saving}>
                Sim, arquivar
              </Button>
              <Button type="button" variant="ghost" className="h-9 px-3" onClick={() => setConfirmArchive(false)} disabled={saving}>
                Não
              </Button>
            </>
          )}

          <span className="flex-1" />

          {readOnly ? (
            <Button type="button" variant="outline" className="h-9 px-4" onClick={onClose}>
              Fechar
            </Button>
          ) : (
            <>
              <Button type="button" variant="outline" className="h-9 px-4" onClick={onClose} disabled={saving}>
                Cancelar
              </Button>
              <Button type="submit" className="h-9 px-4" disabled={saving}>
                {saving ? "Salvando..." : isNew ? "Criar card" : "Salvar alterações"}
              </Button>
            </>
          )}
        </div>
      </form>
    </Modal>
  );
}
