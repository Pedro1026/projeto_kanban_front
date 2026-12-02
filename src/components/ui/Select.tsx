import type { ComponentProps } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

// compact: versão mais baixa (h-9), para linhas de lista. ("size" já é um atributo nativo do <select>.)
type SelectProps = ComponentProps<"select"> & { compact?: boolean };

// <select> nativo (acessível e simples) com o visual do Input: sem a seta padrão do navegador.
export function Select({ compact = false, className, children, ...props }: SelectProps) {
  return (
    <div className={cn("relative", className)}>
      <select
        className={cn(
          "w-full appearance-none rounded-lg border border-input bg-card pr-8 pl-3 text-sm outline-none transition-colors",
          "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60",
          "aria-invalid:border-destructive",
          compact ? "h-9" : "h-10",
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
    </div>
  );
}
