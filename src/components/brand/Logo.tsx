export function Logo({
  className = "h-10 w-8",
  tone = "roxo",
}: {
  className?: string;
  tone?: "roxo" | "branco";
}) {
  return (
    <svg viewBox="0 0 25 34" className={className} aria-hidden="true">
      <path
        fill={tone === "branco" ? "white" : "#5936B4"}
        fillRule="evenodd"
        d="M0 0h14a11 11 0 0 1 0 22H9v5l-9 7Z M12 4.7a6.3 6.3 0 1 0 0 12.6 6.3 6.3 0 1 0 0-12.6"
      />
      <circle cx="12" cy="11" r="3" fill="#FF910B" />
    </svg>
  );
}

export function Wordmark({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Logo tone={dark ? "branco" : "roxo"} />
      <span className="text-[24px] font-extrabold leading-none tracking-[-0.055em]">
        Ponto<span className={dark ? "text-[#c9b7ff]" : "text-roxo"}>Geo</span>
        <span className={`mt-1 block text-[10px] font-bold uppercase tracking-[0.13em] ${dark ? "text-white" : "text-verde-escuro"}`}>
          Método do Ponto
        </span>
      </span>
    </span>
  );
}
