import { cn } from "@/lib/utils";

// Bloco cinza pulsando, no lugar do conteúdo enquanto ele carrega.
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-xl bg-[#E1ECE4]", className)} />;
}
