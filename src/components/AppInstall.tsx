"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Download,
  House,
  Map,
  BookOpen,
  Trees,
  CircleUserRound,
} from "lucide-react";

interface InstallEvent extends Event {
  prompt(): Promise<void>;
}
export function AppRegistration() {
  const path = usePathname();
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    const standalone = matchMedia("(display-mode: standalone)");
    const update = () =>
      setInstalled(
        standalone.matches ||
          !!(navigator as Navigator & { standalone?: boolean }).standalone,
      );
    const available = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallEvent);
    };
    const installed = () => {
      setInstalled(true);
      setPrompt(null);
    };
    update();
    standalone.addEventListener("change", update);
    window.addEventListener("beforeinstallprompt", available);
    window.addEventListener("appinstalled", installed);
    return () => {
      standalone.removeEventListener("change", update);
      window.removeEventListener("beforeinstallprompt", available);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);
  const tabs = [
    ["/", "Início", House],
    ["/trilha", "Trilhas", Map],
    ["/central", "Materiais", BookOpen],
    ["/reserva", "Reserva", Trees],
    ["/perfil", "Perfil", CircleUserRound],
  ] as const;
  return (
    <section id="instalar" className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
      {installed ? (
        <p className="text-sm font-bold text-verde-escuro">
          PontoGeo · Modo aplicativo
        </p>
      ) : (
        <details className="rounded-2xl border border-cinza bg-white p-4">
          <summary className="cursor-pointer font-bold text-roxo">
            <Download aria-hidden className="mr-2 inline" size={19} />
            Instalar PontoGeo
          </summary>
          {prompt && (
            <button
              className="mt-4 rounded-full bg-roxo px-5 py-3 font-bold text-white"
              onClick={async () => {
                try {
                  await prompt.prompt();
                } catch {
                } finally {
                  setPrompt(null);
                }
              }}
            >
              Instalar neste dispositivo
            </button>
          )}
          <p className="mt-3">
            <b>iPhone ou iPad</b> · No Safari, abra Compartilhar e escolha
            Adicionar à Tela de Início. Se aparecer a opção de abrir como
            aplicativo da web, ative-a. Toque em Adicionar.
          </p>
          <p className="mt-2">
            <b>Android</b> · No menu do Chrome, escolha Instalar aplicativo ou
            Adicionar à tela inicial.
          </p>
          <p className="mt-2 text-sm text-cinza-texto">
            As aulas e as expedições precisam de internet. Antes de trocar de
            navegador, entre na conta e verifique a sincronização no Perfil.
          </p>
        </details>
      )}
      {installed && (
        <nav
          aria-label="Navegação do aplicativo"
          className="fixed inset-x-0 bottom-0 z-40 flex border-t border-cinza bg-white pt-2 md:hidden"
          style={{ paddingBottom: "max(8px,env(safe-area-inset-bottom))" }}
        >
          {tabs.map(([url, label, Icon]) => (
            <Link
              key={url}
              href={url}
              aria-current={
                (url === "/" ? path === url : path.startsWith(url))
                  ? "page"
                  : undefined
              }
              className="flex min-h-12 flex-1 flex-col items-center gap-1 text-xs font-semibold text-cinza-texto aria-[current=page]:text-roxo"
            >
              <Icon size={22} aria-hidden />
              {label}
            </Link>
          ))}
        </nav>
      )}
    </section>
  );
}
