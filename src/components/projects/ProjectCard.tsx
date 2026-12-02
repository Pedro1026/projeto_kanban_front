import { Archive, Pencil, Trash2 } from "lucide-react";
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
    <div className="group relative flex flex-col gap-4 rounded-xl border bg-card p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md motion-reduce:transform-none">
      <div className="flex items-start justify-between">
        {/* A API não tem cor de projeto: a cor sai do id, sempre a mesma para o mesmo projeto. */}
        <span className={`size-10 rounded-lg ${projectColor(project.id)}`} aria-hidden="true" />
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
        <h3 className="truncate font-semibold">
          <Link
            to={`/projetos/${project.id}`}
            className="rounded outline-none after:absolute after:inset-0 after:rounded-xl group-hover:text-primary focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
          >
            {project.name}
          </Link>
        </h3>
        <p className="text-xs text-muted-foreground">Criado em {formatDate(project.createdAt)}</p>
      </div>
    </div>
  );
}
