import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type ModalProps = {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  size?: "md" | "lg";
};

// Modal simples: fundo escuro + caixa branca no meio da tela. Fecha com Esc ou clicando fora.
export function Modal({ title, subtitle, onClose, children, size = "md" }: ModalProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#051F20]/45 px-4 backdrop-blur-[1px] duration-200 animate-in fade-in motion-reduce:animate-none"
      // Só fecha se o clique foi no fundo, não dentro da caixa.
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "max-h-[90vh] w-full overflow-y-auto rounded-2xl border border-border/70 bg-card p-6 shadow-2xl duration-200 animate-in fade-in zoom-in-95 motion-reduce:animate-none",
          size === "md" ? "max-w-md" : "max-w-2xl",
        )}
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-border pb-4">
          <div className="min-w-0">
            <h2 className="text-xl font-bold tracking-tight text-foreground">{title}</h2>
            {subtitle && <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
