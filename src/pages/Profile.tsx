import { useState, type FormEvent } from "react";
import { useBreadcrumb } from "@/components/layout/breadcrumb";
import { Alert } from "@/components/ui/Alert";
import { Avatar } from "@/components/ui/Avatar";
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
  useBreadcrumb([{ label: "Meu perfil" }]);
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
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Meu perfil</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Gerencie suas informações pessoais e a segurança da conta.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(5,31,32,0.03)]">
        <div className="mb-6 border-b border-border pb-4">
          <h2 className="text-base font-bold text-foreground">Informações pessoais</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Atualize sua foto e os dados da sua conta.</p>
        </div>

        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          <div className="flex flex-col items-center gap-3 md:w-32 md:shrink-0">
            <Avatar name={user?.username ?? ""} size="lg" shape="rounded" />
            {/* A API não tem foto de perfil, por isso o botão fica desabilitado. */}
            <Button
              variant="outline"
              className="h-9 w-full px-3 text-xs font-medium"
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
            </div>

            <div className="pt-1">
              <Button type="submit" className="h-10 px-5 font-semibold" disabled={savingData}>
                {savingData ? "Salvando..." : "Salvar alterações"}
              </Button>
            </div>
          </form>
        </div>
      </div>

      <form
        onSubmit={handleChangePassword}
        noValidate
        className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(5,31,32,0.03)]"
      >
        <div className="border-b border-border pb-4">
          <h2 className="text-base font-bold text-foreground">Alterar senha</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Confirme sua senha atual para escolher uma nova.</p>
        </div>

        {passwordMessage && <Alert variant="info">{passwordMessage}</Alert>}
        {passwordError && <Alert>{passwordError}</Alert>}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Input
            label="Senha atual"
            type="password"
            placeholder="••••••••"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            error={passwordErrors.old}
          />
          <Input
            label="Nova senha"
            type="password"
            placeholder="••••••••"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            error={passwordErrors.new}
          />
          <Input
            label="Confirmar nova senha"
            type="password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={passwordErrors.confirm}
          />
        </div>
        <div className="flex justify-end pt-1">
          <Button type="submit" className="h-10 px-5 font-semibold" disabled={savingPassword}>
            {savingPassword ? "Atualizando..." : "Atualizar senha"}
          </Button>
        </div>
      </form>
    </section>
  );
}
