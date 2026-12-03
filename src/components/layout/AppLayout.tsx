import { Fragment, useMemo, useState } from "react";
import { Link, Outlet, useLocation } from "react-router";
import { ChevronRight, Menu } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/hooks/useAuth";
import { BreadcrumbContext, type BreadcrumbItem } from "./breadcrumb";
import { Sidebar } from "./Sidebar";

function fallbackBreadcrumb(pathname: string): BreadcrumbItem[] {
  if (pathname.startsWith("/perfil")) return [{ label: "Meu perfil" }];
  if (pathname.startsWith("/projetos")) return [{ label: "Projetos" }];
  return [{ label: "Dashboard" }];
}

/** Layout das rotas internas: sidebar + cabeçalho com breadcrumb e usuário + conteúdo da rota. */
export function AppLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [customBreadcrumb, setCustomBreadcrumb] = useState<BreadcrumbItem[] | null>(null);

  const breadcrumbCtx = useMemo(() => ({ setItems: setCustomBreadcrumb }), []);
  const items = customBreadcrumb ?? fallbackBreadcrumb(pathname);

  return (
    <BreadcrumbContext.Provider value={breadcrumbCtx}>
      <div className="min-h-svh bg-background">
        <Sidebar isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} onLogout={logout} />

        <div className="flex min-h-svh flex-col md:pl-60">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border bg-card px-4 md:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMenuOpen(true)}
                className="rounded-lg p-2 text-foreground hover:bg-muted md:hidden"
                aria-label="Abrir menu"
              >
                <Menu className="size-5" />
              </button>

              <nav aria-label="Localização" className="flex min-w-0 items-center gap-1.5 text-sm">
                {items.map((item, index) => {
                  const isLast = index === items.length - 1;
                  return (
                    <Fragment key={`${item.label}-${index}`}>
                      {index > 0 && <ChevronRight className="size-3.5 shrink-0 text-muted-foreground/70" aria-hidden="true" />}
                      {isLast || !item.to ? (
                        <span className={isLast ? "truncate font-semibold text-foreground" : "truncate text-muted-foreground"}>
                          {item.label}
                        </span>
                      ) : (
                        <Link
                          to={item.to}
                          className="truncate text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {item.label}
                        </Link>
                      )}
                    </Fragment>
                  );
                })}
              </nav>
            </div>

            <Link
              to="/perfil"
              className="flex shrink-0 items-center gap-2.5 rounded-full py-1 pr-2 pl-1 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              {user && <Avatar name={user.username} />}
              <span className="hidden sm:inline">{user?.username}</span>
            </Link>
          </header>

          <main className="min-w-0 flex-1 px-4 py-7 md:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </BreadcrumbContext.Provider>
  );
}
