import { Archive, Folder, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router";
import { ActionsMenu } from "@/components/ui/ActionsMenu";
import { projectColor } from "@/lib/colors";
import { formatDate } from "@/lib/date";
import type { Project } from "@/types/project";

type ProjectCardProps = {
  project: Project;
  isOwner: boolean;
  onRename: () => void;
  onArchive: () => void;
  onDelete: () => void;
};

export function ProjectCard({ project, isOwner, onRename, onArchive, onDelete }: ProjectCardProps) {
  return (
    // "relative" + o after:inset-0 do link = o card inteiro é clicável, sem botão dentro de link.
    <div className="group relative flex min-h-36 flex-col justify-between gap-5 rounded-xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(5,31,32,0.03)] transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md motion-reduce:transform-none">
      <div className="flex items-start justify-between">
        {/* A API não tem cor de projeto: o tom pastel botânico sai do id, sempre igual para o mesmo projeto. */}
        <span
          className={`flex size-10 items-center justify-center rounded-lg ${projectColor(project.id)}`}
          aria-hidden="true"
        >
          <Folder className="size-4.5" />
        </span>
        <ActionsMenu
          label={`Ações do projeto ${project.name}`}
          className="relative z-10"
          actions={[
            { label: "Renomear", icon: <Pencil />, onSelect: onRename },
            { label: "Arquivar", icon: <Archive />, onSelect: onArchive },
            // Só o dono pode excluir.
            ...(isOwner ? [{ label: "Excluir", icon: <Trash2 />, onSelect: onDelete, danger: true }] : []),
          ]}
        />
      </div>
      <div className="min-w-0">
        <h3 className="truncate text-[15px] font-bold text-foreground">
          <Link
            to={`/projetos/${project.id}`}
            className="rounded outline-none after:absolute after:inset-0 after:rounded-xl group-hover:text-brand-700 focus-visible:after:ring-3 focus-visible:after:ring-ring/40"
          >
            {project.name}
          </Link>
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">Criado em {formatDate(project.createdAt)}</p>
      </div>
    </div>
  );
}
