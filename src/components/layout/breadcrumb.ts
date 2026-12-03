import { createContext, useContext, useEffect } from "react";

export type BreadcrumbItem = {
  label: string;
  to?: string;
};

type BreadcrumbContextValue = {
  setItems: (items: BreadcrumbItem[] | null) => void;
};

// Separado do AppLayout.tsx para manter o Fast Refresh funcionando.
export const BreadcrumbContext = createContext<BreadcrumbContextValue | null>(null);

/** Permite que cada tela defina a trilha exibida no cabeçalho superior (ex.: Projetos > Projeto Web > Sprint 1). */
export function useBreadcrumb(items: BreadcrumbItem[] | null) {
  const ctx = useContext(BreadcrumbContext);
  const key = items ? JSON.stringify(items) : "";

  useEffect(() => {
    if (!ctx) return;
    ctx.setItems(items);
    return () => ctx.setItems(null);
    // key representa o conteúdo estrutural de items, evitando re-execuções por nova referência de array.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx, key]);
}
