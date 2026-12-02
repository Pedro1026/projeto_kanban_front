import { useEffect, useState, type ReactNode } from "react";
import { getSessionUser, setSessionUser } from "@/services/session";
import { usersService } from "@/services/usersService";
import { isAppError } from "@/types/appError";
import type { RegisterInput, User } from "@/types/user";
import { AuthContext } from "./authContextValue";

type AuthProviderProps = { children: ReactNode };

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(getSessionUser());

  function saveUser(newUser: User | null) {
    setSessionUser(newUser);
    setUser(newUser);
  }

  useEffect(() => {
    const saved = getSessionUser();
    if (!saved) return;
    usersService.getById(saved.id).catch((error) => {
      if (isAppError(error) && (error.status === 404 || error.status === 401)) {
        setSessionUser(null);
        setUser(null);
      }
    });
  }, []);

  // Login simulado: a API não tem login, então só procuramos o e-mail.
  // A senha não é conferida e nunca é salva.
  async function login(email: string) {
    try {
      const found = await usersService.findByEmail(email.trim());
      saveUser(found);
    } catch (error) {
      if (isAppError(error) && error.status === 404) {
        throw { message: "E-mail não cadastrado." };
      }
      throw error;
    }
  }

  async function register(input: RegisterInput) {
    try {
      const created = await usersService.register(
        input.username,
        input.email,
        input.password,
      );
      saveUser(created);
    } catch (error) {
      if (isAppError(error) && error.status === 409) {
        throw { message: "Nome de usuário ou e-mail já cadastrado." };
      }
      throw error;
    }
  }

  function logout() {
    saveUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, login, register, updateUser: saveUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
