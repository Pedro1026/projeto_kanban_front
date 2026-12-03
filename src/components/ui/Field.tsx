import { useId, type ReactNode } from "react";

type FieldProps = {
  label: string;
  error?: string;
  children: (id: string) => ReactNode;
};

// Rótulo + campo + erro para select, textarea e date (o Input já faz isso sozinho).
// children recebe o id, que liga o <label> ao campo.
export function Field({ label, error, children }: FieldProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold text-foreground">
        {label}
      </label>
      {children(id)}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
