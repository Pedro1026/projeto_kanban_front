import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

type NewItemCardProps = { label: string; onClick: () => void; className?: string };

// Card tracejado "+ Novo ..." no fim de uma grade, seguindo o estilo Forest Kanban.
export function NewItemCard({ label, onClick, className }: NewItemCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group flex flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-[#C7DCCD] bg-[#EDF5EF] p-5 text-sm font-semibold text-brand-700 transition-colors",
        "hover:border-brand-300 hover:bg-[#E4F1E7] focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none",
        className,
      )}
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 transition-colors group-hover:bg-[#CBEAD0]">
        <Plus className="size-4.5" aria-hidden="true" />
      </span>
      {label}
    </button>
  );
}
