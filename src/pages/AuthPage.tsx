import { Link, useLocation } from "react-router";
import { UserCheck, UserPlus } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { cn } from "@/lib/utils";
import { dataSource } from "@/services/config";
import logoIcon from "@/assets/auth/logo-icon.jpeg";
import wallpaper from "@/assets/auth/wallpaper.jpg";

/** Animação padrão de todos os "slides" (equivale a "transition: 0.5s ease-in-out"). */
const slide = "transition-all duration-500 ease-in-out";

/**
 * Trilho com os dois painéis (entrar | cadastrar):
 * - mobile: lado a lado (flex-row, 200% de largura) → desliza para os LADOS;
 * - desktop (md:): um em cima do outro (block)      → desliza para CIMA/BAIXO.
 * O translate de 50% é relativo ao próprio trilho, ou seja, exatamente um painel.
 */
const track = "absolute top-0 left-0 flex w-[200%] md:right-0 md:block md:w-auto";
const trackShift = "-translate-x-1/2 md:translate-x-0 md:-translate-y-1/2";

const HERO = {
  signin: {
    title: "Bem-vindo de volta",
    subtitle: "Entre com seus dados para continuar gerenciando seus projetos.",
  },
  signup: {
    title: "Junte-se a nós",
    subtitle: "Crie uma conta para organizar suas tarefas em quadros Kanban.",
  },
};

/**
 * Tela única de Entrar/Cadastrar (port em Tailwind do test_login).
 *
 * No HTML puro a troca era feita com <input type="radio"> + :has().
 * Aqui quem decide é a URL: /login = entrar, /cadastro = cadastrar.
 * Como este componente é um layout route (ver AppRoutes), ele NÃO é
 * desmontado ao trocar de rota — por isso as transições do CSS funcionam.
 */
export function AuthPage() {
  const { pathname } = useLocation();
  const isSignup = pathname === "/cadastro";

  const tabClass = (active: boolean) =>
    cn(
      "flex h-full w-full flex-1 items-center justify-center gap-2 text-sm font-medium transition-all duration-300",
      "md:flex-col md:gap-1.5 md:text-[13px] md:font-normal [&_svg]:size-4.5 md:[&_svg]:size-5",
      active ? "text-brand-800" : "text-brand-300 hover:text-brand-800 hover:opacity-70",
    );

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-brand-50 p-4 md:overflow-hidden">
      {/* .card */}
      <div
        className={cn(
          "flex w-full max-w-100 flex-col overflow-hidden rounded-[20px] bg-white",
          "shadow-[0_10px_30px_rgba(40,55,75,0.08),0_30px_70px_rgba(40,55,75,0.07)]",
          "md:h-130 md:w-170 md:max-w-none md:flex-row md:overflow-visible",
          "animate-in fade-in slide-in-from-bottom-4 duration-500 motion-reduce:animate-none",
        )}
      >
        {/* .card-nav — no mobile vira abas horizontais abaixo do banner */}
        <nav className="relative order-2 flex h-13.5 border-b border-field md:order-none md:h-auto md:w-25 md:flex-col md:border-none">
          <div className="hidden flex-1 place-items-center md:grid">
            <img src={logoIcon} alt="IF Project" className="h-11 rounded-2xl" />
          </div>

          <Link to="/login" aria-current={!isSignup ? "page" : undefined} className={tabClass(!isSignup)}>
            <UserCheck />
            <span>Entrar</span>
          </Link>
          <Link to="/cadastro" aria-current={isSignup ? "page" : undefined} className={tabClass(isSignup)}>
            <UserPlus />
            <span>Cadastrar</span>
          </Link>

          {/* .active-bar — horizontal embaixo (mobile) / vertical à esquerda (desktop) */}
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute bottom-0 h-0.75 w-1/2",
              "md:bottom-auto md:left-0 md:h-1/3 md:w-1.5",
              slide,
              isSignup ? "left-1/2 md:top-2/3" : "left-0 md:top-1/3",
            )}
          >
            <span
              className={cn(
                "absolute top-0 left-1/2 h-full w-[70%] -translate-x-1/2 rounded-t-[3px] bg-brand-700",
                "md:top-1/2 md:left-0 md:h-15 md:w-full md:translate-x-0 md:-translate-y-1/2 md:rounded-none md:rounded-r-lg",
              )}
            />
          </span>
        </nav>

        {/* .card-hero — imagem que "vaza" o cartão em cima e embaixo no desktop */}
        <div
          className={cn(
            "relative order-1 h-37.5 w-full overflow-hidden",
            "md:order-none md:-my-7.5 md:h-auto md:w-75 md:shrink-0 md:rounded-[20px] md:shadow-[0_18px_45px_rgba(40,55,75,0.22)]",
          )}
        >
          {/* .card-hero-bg — efeito parallax de 24px */}
          <div
            className={cn(
              // parallax de 24px: horizontal no mobile, vertical no desktop
              "absolute -inset-x-6 inset-y-0 bg-cover bg-center md:inset-x-0 md:-inset-y-6",
              slide,
              isSignup && "-translate-x-6 md:translate-x-0 md:-translate-y-6",
            )}
            style={{ backgroundImage: `url(${wallpaper})` }}
          />
          <div className="absolute inset-0 bg-brand-950/25" />

          {/* .card-hero-inner — dois textos empilhados; sobe 50% no cadastro */}
          <div className={cn(track, "z-10", slide, isSignup && trackShift)}>
            {(["signin", "signup"] as const).map((key) => {
              const visible = (key === "signup") === isSignup;
              return (
                <div
                  key={key}
                  aria-hidden={!visible}
                  className={cn(
                    "flex h-37.5 w-1/2 shrink-0 flex-col items-center justify-center px-5 py-4 text-center text-white md:h-145 md:w-full md:px-6",
                    "transition-opacity duration-500 ease-in-out",
                    visible ? "opacity-100" : "opacity-0",
                  )}
                >
                  <h2 className="mb-1 text-[22px] font-semibold md:mb-2 md:text-2xl">{HERO[key].title}</h2>
                  <p className="mb-2.5 text-[13px] opacity-85 md:mb-5">{HERO[key].subtitle}</p>
                  <span className="text-[11px] opacity-70">Forest Kanban · Gerenciador de Projetos</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* .card-form — dois formulários empilhados; sobe 50% no cadastro */}
        <div className="relative order-3 h-130 w-full overflow-hidden md:order-none md:h-auto md:min-w-0 md:flex-1">
          <div className={cn(track, slide, isSignup && trackShift)}>
            <LoginForm active={!isSignup} />
            <RegisterForm active={isSignup} />
          </div>
        </div>
      </div>

      {/* Aviso pedido pelo professor quando os usuários estão em mock. */}
      {dataSource.users === "mock" && (
        <p className="text-xs text-brand-600">Dados simulados: salvos apenas neste navegador.</p>
      )}
    </main>
  );
}
