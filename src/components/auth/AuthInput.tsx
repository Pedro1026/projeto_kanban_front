import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

type AuthInputProps = ComponentProps<"input"> & {
  label: string;
  icon?: ReactNode;
  error?: string;
};

/**
 * Campo da tela de login: label em cima, fundo cinza sem borda e ícone à direita.
 * Equivale a .input-group / .input-wrapper do test_login/styles.css.
 * Em campos de senha, o ícone vira um botão de mostrar/ocultar.
 */
export function AuthInput({ label, icon, error, type, id, className, ...props }: AuthInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const isPassword = type === "password";
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="flex flex-col gap-1.25">
      <label htmlFor={inputId} className="text-xs font-medium text-brand-600">
        {label}
      </label>

      <div className="relative flex items-center">
        <input
          id={inputId}
          type={isPassword && showPassword ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "h-11 w-full rounded-lg border-none bg-field pr-9 pl-3 text-base text-brand-950 outline-none transition-shadow md:h-10 md:text-[13px]",
            "placeholder:text-[#a3a7b7] focus:ring-2 focus:ring-brand-700",
            "aria-invalid:ring-2 aria-invalid:ring-destructive/60",
            className,
          )}
          {...props}
        />

        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            className="absolute right-3 text-brand-600 transition-opacity hover:opacity-70 [&_svg]:size-3.75"
          >
            {showPassword ? <Eye /> : <EyeOff />}
          </button>
        ) : (
          icon && (
            <span className="pointer-events-none absolute right-3 text-brand-600 [&_svg]:size-3.75">
              {icon}
            </span>
          )
        )}
      </div>

      {error && (
        <p id={errorId} className="text-[11px] leading-tight text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
