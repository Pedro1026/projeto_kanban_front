import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { Mail } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { useAuth } from "@/hooks/useAuth";
import { isAppError } from "@/types/appError";
import { compactErrors, validateEmail, validatePassword } from "@/lib/validation";
import { AuthInput } from "./AuthInput";
import { SocialButtons } from "./SocialButtons";
import { authFormClass, submitButtonClass } from "./styles";

type LoginErrors = Partial<Record<"email" | "password", string>>;

/** Formulário "Entrar" (equivale a <form class="signin"> do test_login). */
export function LoginForm({ active }: { active: boolean }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const nextErrors = compactErrors({
      email: validateEmail(email),
      password: validatePassword(password),
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      // Login simulado: a senha só tem o formato validado.
      // Depois do sucesso, o PublicOnlyRoute redireciona para o dashboard.
      await login(email);
    } catch (error) {
      setFormError(isAppError(error) ? error.message : "Não foi possível entrar.");
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate inert={!active} className={authFormClass(active)}>
      <p className="mb-3 text-center text-xs text-brand-600">
        Não tem uma conta?{" "}
        <Link to="/cadastro" className="font-medium text-brand-800 hover:underline">
          Cadastre-se
        </Link>
      </p>

      {formError && <Alert>{formError}</Alert>}

      <AuthInput
        label="E-mail"
        type="email"
        placeholder="seuemail@gmail.com"
        autoComplete="email"
        icon={<Mail />}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
      />
      <AuthInput
        label="Senha"
        type="password"
        placeholder="••••••••••••"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
      />

      <div className="mt-1 mb-3 flex justify-end text-xs">
        <span
          className="cursor-not-allowed font-medium text-brand-800/60"
          title="Indisponível: a API não tem esse recurso"
          aria-disabled="true"
        >
          Esqueceu a senha?
        </span>
      </div>

      <button type="submit" disabled={isSubmitting} className={submitButtonClass}>
        {isSubmitting ? "Entrando..." : "Entrar"}
      </button>

      <SocialButtons />
    </form>
  );
}
