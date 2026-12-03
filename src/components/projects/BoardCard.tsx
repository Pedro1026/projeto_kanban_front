import { Columns3, Copy, Trash2 } from "lucide-react";
import { Link } from "react-router";
import { ActionsMenu } from "@/components/ui/ActionsMenu";
import type { Board } from "@/types/board";

type BoardCardProps = {
  board: Board;
  projectId: string;
  canEdit: boolean;
  onDuplicate: () => void;
  onDelete: () => void;
};

// Cor que a API dá a todo quadro novo. Como o front ainda não deixa escolher a cor,
// tratamos ela como "sem cor" e usamos o tom menta padrão do Forest Kanban.
const DEFAULT_API_COLOR = "#ebecf0";

export function BoardCard({ board, projectId, canEdit, onDuplicate, onDelete }: BoardCardProps) {
  const hasOwnColor = Boolean(board.colorHex) && board.colorHex.toLowerCase() !== DEFAULT_API_COLOR;

  return (
    <div className="group relative flex min-h-34 flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(5,31,32,0.03)] transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md motion-reduce:transform-none">
      <div className="flex items-start justify-between">
        <span
          aria-hidden="true"
          className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${hasOwnColor ? "text-white" : "bg-brand-50 text-brand-600"}`}
          style={hasOwnColor ? { backgroundColor: board.colorHex } : undefined}
        >
          <Columns3 className="size-4.5" />
        </span>
        {canEdit && (
          <ActionsMenu
            label={`Ações do quadro ${board.name}`}
            className="relative z-10"
            actions={[
              { label: "Duplicar", icon: <Copy />, onSelect: onDuplicate },
              { label: "Excluir", icon: <Trash2 />, onSelect: onDelete, danger: true },
            ]}
          />
        )}
      </div>

      <div className="min-w-0">
        <h3 className="truncate text-[15px] font-bold text-foreground">
          <Link
            to={`/projetos/${projectId}/quadros/${board.id}`}
            className="rounded outline-none after:absolute after:inset-0 after:rounded-xl group-hover:text-brand-700 focus-visible:after:ring-3 focus-visible:after:ring-ring/40"
          >
            {board.name}
          </Link>
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">Quadro Kanban</p>
      </div>
    </div>
  );
}
