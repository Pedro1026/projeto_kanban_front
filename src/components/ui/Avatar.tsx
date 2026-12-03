import { avatarColor } from "@/lib/colors";
import { cn } from "@/lib/utils";

type AvatarProps = {
  name: string;
  size?: "sm" | "md" | "lg";
  shape?: "circle" | "rounded";
  className?: string;
};

const sizeClass = { sm: "size-7 text-[11px]", md: "size-8 text-xs", lg: "size-20 text-2xl" };

// Avatar com as iniciais em tons suaves da paleta Forest Kanban.
export function Avatar({ name, size = "md", shape = "circle", className }: AvatarProps) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <span
      title={name}
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-semibold",
        shape === "rounded" ? (size === "lg" ? "rounded-xl" : "rounded-lg") : "rounded-full",
        sizeClass[size],
        avatarColor(name),
        className,
      )}
    >
      {initials || "?"}
    </span>
  );
}
