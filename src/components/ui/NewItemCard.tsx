import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

type NewItemCardProps = { label: string; onClick: () => void; className?: string };

// Card tracejado "+ Novo ..." no fim de uma grade, como no protótipo.
export function NewItemCard({ label, onClick, className }: NewItemCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 p-4 text-sm font-medium text-muted-foreground transition-colors",
        "hover:border-primary/50 hover:bg-primary/5 hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        className,
      )}
    >
      <Plus className="size-5" aria-hidden="true" />
      {label}
    </button>
  );
}
