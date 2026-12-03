import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { Mail, User as UserIcon } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { useAuth } from "@/hooks/useAuth";
import { isAppError } from "@/types/appError";
import {
  compactErrors,
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
  validateUsername,
} from "@/lib/validation";
import { AuthInput } from "./AuthInput";
import { authFormClass, submitButtonClass } from "./styles";

type RegisterField = "username" | "email" | "password" | "confirmPassword";
type RegisterFormData = Record<RegisterField, string>;
type RegisterErrors = Partial<Record<RegisterField, string>>;

const EMPTY_FORM: RegisterFormData = {
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
};

function validate(form: RegisterFormData): RegisterErrors {
  return compactErrors({
    username: validateUsername(form.username),
    email: validateEmail(form.email),
    password: validatePassword(form.password),
    confirmPassword: validatePasswordConfirmation(form.password, form.confirmPassword),
  });
}

/** Formulário "Cadastrar" (equivale a <form class="signup"> do test_login). */
export function RegisterForm({ active }: { active: boolean }) {
  const { register } = useAuth();
  const [form, setForm] = useState<RegisterFormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: RegisterField, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
    } catch (error) {
      if (isAppError(error)) {
        setFormError(error.message);
        if (error.fieldErrors) setErrors(error.fieldErrors);
      } else {
        setFormError("Não foi possível concluir o cadastro.");
      }
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate inert={!active} className={authFormClass(active)}>
      <p className="mb-3 text-center text-xs text-brand-600">
        Já tem uma conta?{" "}
        <Link to="/login" className="font-medium text-brand-800 hover:underline">
          Entrar
        </Link>
      </p>

      {formError && <Alert>{formError}</Alert>}

      <AuthInput
        label="Nome de usuário"
        placeholder="meuusuario"
        autoComplete="username"
        icon={<UserIcon />}
        value={form.username}
        onChange={(e) => updateField("username", e.target.value)}
        error={errors.username}
      />
      <AuthInput
        label="E-mail"
        type="email"
        placeholder="seuemail@gmail.com"
        autoComplete="email"
        icon={<Mail />}
        value={form.email}
        onChange={(e) => updateField("email", e.target.value)}
        error={errors.email}
      />
      <AuthInput
        label="Senha"
        type="password"
        placeholder="••••••••••••"
        autoComplete="new-password"
        value={form.password}
        onChange={(e) => updateField("password", e.target.value)}
        error={errors.password}
      />
      <AuthInput
        label="Confirmar senha"
        type="password"
        placeholder="••••••••••••"
        autoComplete="new-password"
        value={form.confirmPassword}
        onChange={(e) => updateField("confirmPassword", e.target.value)}
        error={errors.confirmPassword}
      />

      <button type="submit" disabled={isSubmitting} className={submitButtonClass}>
        {isSubmitting ? "Cadastrando..." : "Cadastrar"}
      </button>
    </form>
  );
}
