import { useEffect, useState, type KeyboardEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/button";
import { subtasksService } from "@/services/subtasksService";
import { getErrorMessage } from "@/types/appError";
import type { Subtask } from "@/types/subtask";

type ChecklistProps = {
  taskId: string;
  readOnly: boolean;
  onChange: () => void; // avisa o quadro para atualizar o indicador "2/5" do card
};

// Checklist (subtarefas) dentro do modal do card: marcar, adicionar e apagar itens.
export function Checklist({ taskId, readOnly, onChange }: ChecklistProps) {
  const [items, setItems] = useState<Subtask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newText, setNewText] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    subtasksService
      .listByTask(taskId)
      .then((data) => setItems(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [taskId]);

  // Roda a ação, recarrega a lista e avisa o quadro. Erro aparece aqui mesmo.
  async function runAction(action: () => Promise<void>) {
    setSaving(true);
    setError("");
    try {
      await action();
      setItems(await subtasksService.listByTask(taskId));
      onChange();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function handleAdd() {
    const text = newText.trim();
    if (!text) return;
    // Posição = fim da lista.
    runAction(async () => {
      await subtasksService.create(taskId, text, items.length);
      setNewText("");
    });
  }

  // Enter adiciona o item. preventDefault: o checklist fica dentro do formulário do card,
  // e sem isso o Enter enviaria o formulário inteiro.
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      handleAdd();
    }
  }

  const done = items.filter((i) => i.done).length;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Checklist</h3>
        {items.length > 0 && (
          <span className="text-xs text-muted-foreground">
            {done}/{items.length} concluídos
          </span>
        )}
      </div>

      {error && <Alert>{error}</Alert>}
      {loading && <p className="text-sm text-muted-foreground">Carregando checklist...</p>}
      {!loading && items.length === 0 && !error && <p className="text-sm text-muted-foreground">Nenhum item no checklist.</p>}

      {items.length > 0 && (
        <ul className="flex flex-col gap-1">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-muted">
              <input
                id={`subtask-${item.id}`}
                type="checkbox"
                checked={item.done}
                disabled={readOnly || saving}
                onChange={() => runAction(() => subtasksService.toggle(item.id))}
                className="size-4 accent-primary"
              />
              <label
                htmlFor={`subtask-${item.id}`}
                className={`flex-1 text-sm break-words ${item.done ? "text-muted-foreground line-through" : ""}`}
              >
                {item.text}
              </label>
              {!readOnly && (
                <button
                  type="button"
                  onClick={() => runAction(() => subtasksService.remove(item.id))}
                  disabled={saving}
                  aria-label={`Apagar item ${item.text}`}
                  className="rounded p-1 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {!readOnly && (
        <div className="flex gap-2">
          <label className="sr-only" htmlFor={`new-subtask-${taskId}`}>
            Novo item do checklist
          </label>
          <input
            id={`new-subtask-${taskId}`}
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Novo item..."
            className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
          />
          <Button type="button" variant="outline" className="h-9 px-3" onClick={handleAdd} disabled={saving || !newText.trim()}>
            <Plus /> Adicionar
          </Button>
        </div>
      )}
    </div>
  );
}
