import { useEffect, useRef, useState, type ReactNode } from "react";
import { Ellipsis } from "lucide-react";
import { cn } from "@/lib/utils";

export type MenuAction = {
  label: string;
  icon: ReactNode;
  onSelect: () => void;
  danger?: boolean;
  disabled?: boolean;
};

type ActionsMenuProps = {
  label: string; // lido pelo leitor de tela, ex.: "Ações do projeto X"
  actions: MenuAction[];
  boxed?: boolean; // versão em caixinha branca com borda (topo de Projeto/Quadro)
  className?: string;
};

// Botão ⋯ com um menu de ações. Fecha ao escolher, ao clicar fora ou com Esc.
export function ActionsMenu({ label, actions, boxed = false, className }: ActionsMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleMouseDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={cn(
          "flex items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
          boxed ? "size-10 rounded-lg border border-border bg-card" : "rounded-md p-1.5",
        )}
      >
        <Ellipsis className="size-4" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute top-full right-0 z-30 mt-1.5 w-52 rounded-xl border border-border bg-popover p-1.5 shadow-lg duration-150 animate-in fade-in zoom-in-95 motion-reduce:animate-none"
        >
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              role="menuitem"
              disabled={action.disabled}
              onClick={() => {
                setOpen(false);
                action.onSelect();
              }}
              className={cn(
                "flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4",
                action.danger && "text-destructive hover:bg-[#FFF3F1]",
              )}
            >
              {action.icon}
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
