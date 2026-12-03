import { NavLink } from "react-router";
import { Folder, House, LogOut, TreePine, User as UserIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";

type SidebarProps = {
  isOpen: boolean;
  onClose(): void;
  onLogout(): void;
};

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: House },
  { to: "/projetos", label: "Projetos", icon: Folder },
  { to: "/perfil", label: "Perfil", icon: UserIcon },
] as const;

export function Sidebar({ isOpen, onClose, onLogout }: SidebarProps) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#051F20]/50 backdrop-blur-[1px] duration-200 animate-in fade-in md:hidden motion-reduce:animate-none"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-sidebar text-sidebar-foreground transition-transform motion-reduce:transition-none",
          "md:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
        aria-label="Menu principal"
      >
        <div className="flex h-20 items-center justify-between px-5">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <TreePine className="size-5" aria-hidden="true" />
            </span>
            <span className="text-base font-bold tracking-tight text-white">Forest Kanban</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-sidebar-foreground hover:bg-sidebar-accent hover:text-white md:hidden"
            aria-label="Fechar menu"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
          <p className="px-3 pt-2 pb-2 text-[11px] font-semibold tracking-widest text-[#708A80] uppercase">
            Área de trabalho
          </p>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm transition-colors",
                  isActive
                    ? "bg-sidebar-primary font-semibold text-sidebar-primary-foreground"
                    : "font-medium text-sidebar-foreground hover:bg-sidebar-accent hover:text-white",
                )
              }
            >
              <Icon className="size-4.5" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-sidebar-border px-3 py-4">
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-white"
          >
            <LogOut className="size-4.5" />
            Sair
          </button>
        </div>
      </aside>
    </>
  );
}
