import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Tone } from "@/lib/tones";

const toneClass: Record<Tone, string> = {
  red: "bg-[#FCE8E4] text-[#A8382B]",
  amber: "bg-[#FAF0D9] text-[#8C6115]",
  green: "bg-[#DAF1DE] text-[#163832]",
  blue: "bg-[#DDEBE8] text-[#163832]",
  violet: "bg-[#DAF1DE] text-[#163832]",
  slate: "bg-[#EDF5EF] text-[#51695F]",
};

type BadgeProps = { tone: Tone; children: ReactNode; className?: string };

// Etiqueta pequena: prioridade, papel, status.
export function Badge({ tone, children, className }: BadgeProps) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", toneClass[tone], className)}>
      {children}
    </span>
  );
}
