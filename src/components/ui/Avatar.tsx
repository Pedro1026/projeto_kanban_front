import { avatarColor } from "@/lib/colors";
import { cn } from "@/lib/utils";

type AvatarProps = { name: string; size?: "sm" | "md" | "lg"; className?: string };

const sizeClass = { sm: "size-6 text-[10px]", md: "size-8 text-xs", lg: "size-20 text-2xl" };

// Círculo com as iniciais. A API não tem foto de perfil, então a cor vem do nome.
export function Avatar({ name, size = "md", className }: AvatarProps) {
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
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full font-semibold", sizeClass[size], avatarColor(name), className)}
    >
      {initials || "?"}
    </span>
  );
}
