/**
 * Botões "Ou entre com" (Google / Facebook / Apple) — equivalem a .social-buttons.
 * A API ainda não tem login social, então ficam desabilitados com aviso no title.
 */
export function SocialButtons() {
  const btn =
    "grid h-11 flex-1 place-items-center rounded-lg bg-[#f1f3f9] transition-colors hover:bg-[#e4e7f2] disabled:cursor-not-allowed disabled:opacity-60 md:h-10 md:w-14 md:flex-none";
  const title = "Indisponível: a API não tem esse recurso";

  return (
    <>
      <p className="mt-3 mb-2 text-center text-[11px] text-[#a3a7b7]">Ou entre com</p>
      <div className="flex justify-center gap-2.5">
        <button type="button" className={btn} aria-label="Google" title={title} disabled>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path fill="#EA4335" d="M12 5.04c1.94 0 3.51.68 4.75 1.81l3.48-3.48C18.12 1.44 15.32.3 12 .3 7.31.3 3.26 2.99 1.29 6.91l4.06 3.15C6.31 7.16 8.93 5.04 12 5.04z" />
            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.73 2.89c2.18-2.01 3.69-4.97 3.69-8.71z" />
            <path fill="#FBBC05" d="M5.35 14.94A7.12 7.12 0 0 1 4.97 12c0-1.02.18-2.01.38-2.94L1.29 5.91A11.96 11.96 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l4.06-2.45z" />
            <path fill="#34A853" d="M12 23.7c3.24 0 5.95-1.08 7.93-2.91l-3.73-2.89c-1.08.72-2.45 1.16-4.2 1.16-3.07 0-5.69-2.12-6.65-4.97l-4.06 3.15C3.26 21.01 7.31 23.7 12 23.7z" />
          </svg>
        </button>
        <button type="button" className={btn} aria-label="Facebook" title={title} disabled>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path fill="#1877F2" d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.89v2.26h3.32l-.53 3.49h-2.79V24C19.61 23.1 24 18.1 24 12.07z" />
          </svg>
        </button>
        <button type="button" className={btn} aria-label="Apple" title={title} disabled>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path fill="#000000" d="M16.37 1.64c0 1.14-.42 2.2-1.15 3.01-.78.88-2.06 1.56-3.17 1.47-.14-1.12.42-2.3 1.13-3.09.77-.85 2.08-1.47 3.19-1.39zM20.23 17.28c-.51 1.17-.76 1.69-1.42 2.72-.93 1.42-2.24 3.19-3.86 3.2-1.44.01-1.81-.94-3.77-.93-1.96.01-2.37.95-3.81.94-1.62-.01-2.86-1.61-3.79-3.03-2.6-3.96-2.88-8.61-1.27-11.08 1.14-1.76 2.95-2.79 4.65-2.79 1.73 0 2.82.95 4.25.95 1.39 0 2.24-.95 4.24-.95 1.51 0 3.11.82 4.25 2.24-3.73 2.05-3.12 7.38.53 8.73z" />
          </svg>
        </button>
      </div>
    </>
  );
}
