import { useState, type FormEvent } from "react";
import { CircleUserRound } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/hooks/useAuth";
import {
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
  validateUsername,
} from "@/lib/validation";
import { usersService } from "@/services/usersService";
import { getErrorMessage, isAppError } from "@/types/appError";

export function Profile() {
  const { user, updateUser } = useAuth();

  const [username, setUsername] = useState(user?.username ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [dataErrors, setDataErrors] = useState<{
    username?: string;
    email?: string;
  }>({});
  const [dataMessage, setDataMessage] = useState("");
  const [dataError, setDataError] = useState("");
  const [savingData, setSavingData] = useState(false);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordErrors, setPasswordErrors] = useState<{
    old?: string;
    new?: string;
    confirm?: string;
  }>({});
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  async function handleSaveData(event: FormEvent) {
    event.preventDefault();
    if (!user) return;
    setDataMessage("");
    setDataError("");

    const errors = {
      username: validateUsername(username),
      email: validateEmail(email),
    };
    setDataErrors(errors);
    if (errors.username || errors.email) return;

    setSavingData(true);
    try {
      const updated = await usersService.update(
        user.id,
        username.trim(),
        email.trim(),
      );
      updateUser(updated);
      setDataMessage("Dados atualizados.");
    } catch (err) {
      if (isAppError(err) && err.status === 409) {
        setDataError(
          "Esse nome de usuário ou e-mail já é usado por outra conta.",
        );
      } else {
        setDataError(getErrorMessage(err));
      }
    }
    setSavingData(false);
  }

  async function handleChangePassword(event: FormEvent) {
    event.preventDefault();
    if (!user) return;
    setPasswordMessage("");
    setPasswordError("");

    const errors = {
      old: oldPassword ? undefined : "Informe a senha atual.",
      new: validatePassword(newPassword),
      confirm: validatePasswordConfirmation(newPassword, confirmPassword),
    };
    setPasswordErrors(errors);
    if (errors.old || errors.new || errors.confirm) return;

    setSavingPassword(true);
    try {
      await usersService.changePassword(user.id, oldPassword, newPassword);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage("Senha atualizada.");
    } catch (err) {
      setPasswordError(getErrorMessage(err));
    }
    setSavingPassword(false);
  }

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Meu Perfil</h1>

      <div className="flex flex-col gap-6 rounded-xl border bg-card p-6 md:flex-row">
        <div className="flex flex-col items-center gap-2 md:w-40">
          <CircleUserRound
            className="size-24 text-muted-foreground"
            strokeWidth={1.2}
          />
          {/* A API não tem foto de perfil, por isso o botão fica desabilitado. */}
          <Button
            variant="outline"
            className="h-8 px-3"
            disabled
            title="A API não tem foto de perfil"
          >
            Alterar foto
          </Button>
        </div>

        <form
          onSubmit={handleSaveData}
          noValidate
          className="flex flex-1 flex-col gap-4"
        >
          {dataMessage && <Alert variant="info">{dataMessage}</Alert>}
          {dataError && <Alert>{dataError}</Alert>}
          <Input
            label="Nome de usuário"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            error={dataErrors.username}
          />
          <Input
            label="E-mail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={dataErrors.email}
          />
          <div>
            <Button type="submit" className="h-10 px-4" disabled={savingData}>
              {savingData ? "Salvando..." : "Salvar alterações"}
            </Button>
          </div>
        </form>
      </div>

      <form
        onSubmit={handleChangePassword}
        noValidate
        className="flex flex-col gap-4 rounded-xl border bg-card p-6"
      >
        <h2 className="text-lg font-semibold">Alterar senha</h2>
        {passwordMessage && <Alert variant="info">{passwordMessage}</Alert>}
        {passwordError && <Alert>{passwordError}</Alert>}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Input
            label="Senha atual"
            type="password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            error={passwordErrors.old}
          />
          <Input
            label="Nova senha"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            error={passwordErrors.new}
          />
          <Input
            label="Confirmar nova senha"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={passwordErrors.confirm}
          />
        </div>
        <div className="flex justify-end">
          <Button type="submit" className="h-10 px-4" disabled={savingPassword}>
            {savingPassword ? "Atualizando..." : "Atualizar senha"}
          </Button>
        </div>
      </form>
    </section>
  );
}
