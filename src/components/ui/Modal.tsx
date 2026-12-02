import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type ModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  size?: "md" | "lg";
};

// Modal simples: fundo escuro + caixa branca no meio da tela. Fecha com Esc ou clicando fora.
export function Modal({ title, onClose, children, size = "md" }: ModalProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 duration-200 animate-in fade-in motion-reduce:animate-none"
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
          "max-h-[90vh] w-full overflow-y-auto rounded-xl bg-card p-6 shadow-xl duration-200 animate-in fade-in zoom-in-95 motion-reduce:animate-none",
          size === "md" ? "max-w-md" : "max-w-xl",
        )}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Fechar" className="rounded p-1 hover:bg-muted">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
