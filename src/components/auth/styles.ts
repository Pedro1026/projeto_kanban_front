import { cn } from "@/lib/utils";

/**
 * Cada formulário ocupa a altura toda do cartão. O inativo fica invisível
 * (e só some depois do fade, como o "visibility 0s 0.5s" do CSS original).
 */
export function authFormClass(active: boolean) {
  return cn(
    // w-1/2 no mobile: cada form ocupa metade do trilho horizontal (ver AuthPage)
    "flex h-130 w-1/2 shrink-0 flex-col md:w-full justify-center gap-2 overflow-y-auto px-6 py-5 md:p-6",
    active
      ? "visible opacity-100 [transition:opacity_0.5s_ease-in-out,visibility_0s]"
      : "invisible opacity-50 [transition:opacity_0.5s_ease-in-out,visibility_0s_0.5s]",
  );
}

export const submitButtonClass =
  "mt-1.5 h-11.5 w-full rounded-[10px] bg-brand-950 text-[15px] font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-70 md:h-10.5 md:text-sm";
