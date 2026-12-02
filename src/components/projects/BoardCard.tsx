import { Copy, Trash2 } from "lucide-react";
import { Link } from "react-router";
import { ActionsMenu } from "@/components/ui/ActionsMenu";
import { projectColor } from "@/lib/colors";
import type { Board } from "@/types/board";

type BoardCardProps = {
  board: Board;
  projectId: string;
  canEdit: boolean;
  onDuplicate: () => void;
  onDelete: () => void;
};

// Cor que a API dá a todo quadro novo. Como o front ainda não deixa escolher a cor,
// tratamos ela como "sem cor" e usamos a cor fixa pelo id, como nos projetos.
const DEFAULT_API_COLOR = "#ebecf0";

export function BoardCard({ board, projectId, canEdit, onDuplicate, onDelete }: BoardCardProps) {
  const hasOwnColor = Boolean(board.colorHex) && board.colorHex.toLowerCase() !== DEFAULT_API_COLOR;

  return (
    <div className="group relative flex items-center gap-3 rounded-xl border bg-card p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md motion-reduce:transform-none">
      <span
        aria-hidden="true"
        className={`size-10 shrink-0 rounded-lg ${hasOwnColor ? "" : projectColor(board.id)}`}
        style={hasOwnColor ? { backgroundColor: board.colorHex } : undefined}
      />
      <Link
        to={`/projetos/${projectId}/quadros/${board.id}`}
        className="min-w-0 flex-1 truncate font-medium outline-none after:absolute after:inset-0 after:rounded-xl group-hover:text-primary focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
      >
        {board.name}
      </Link>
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
  );
}
