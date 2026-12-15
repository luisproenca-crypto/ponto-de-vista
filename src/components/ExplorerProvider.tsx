"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
  type ReactNode,
} from "react";
import { blank, merge, normalize, type Explorer } from "@/lib/explorer";

import { initialStudy, type Study } from "@/lib/rewards";
const guestKey = "pg:visitante";
function read(k: string) {
  try {
    return JSON.parse(localStorage.getItem(k) || "null");
  } catch {
    return null;
  }
}
function guest() {
  const data = normalize(read(guestKey));
  for (const [offset, key] of [
    [0, "pdv-cartografia-v1"],
    [3, "pdv-paleo-v1"],
  ] as const) {
    const saved = read(key);
    if (Array.isArray(saved))
      for (const n of saved)
        if (Number.isInteger(n) && n >= 0 && n < (offset ? 5 : 3))
          data.wins[n + offset] ??= 0;
  }
  return data;
}
type Model = {
  study: Study;
  xp: number;
  profile: Explorer;
  id: string | null;
  ready: boolean;
  status: string;
  canImport: boolean;
  importGuest: () => void;
  save: (p: Explorer) => void;
  refresh: () => void;
};
const Context = createContext<Model | null>(null);
export function useExplorer() {
  const model = useContext(Context);
  if (!model) throw new Error("ExplorerProvider");
  return model;
}
export function ExplorerProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState({
    profile: blank,
    study: initialStudy,
    id: null as string | null,
    status: "Carregando perfil…",
    ready: false,
    canImport: false,
  });
  const active = useRef(view);
  const busy = useRef(false);
  const pending = useRef(false);
  const update = useCallback((patch: Partial<typeof view>) => {
    active.current = { ...active.current, ...patch };
    setView(active.current);
  }, []);
  const sync = useCallback(async () => {
    if (busy.current) {
      pending.current = true;
      return;
    }
    busy.current = true;
    try {
      do {
        pending.current = false;
        const res = await fetch("/api/explorador", {
          cache: "no-store",
          signal: AbortSignal.timeout(12000),
        });
        if (!res.ok) throw Error();
        const cloud = await res.json();
        const id: string | null = cloud.id;
        const visitor = guest();
        if (!id) {
          update({
            id: null,
            study: initialStudy,
            profile:
              active.current.ready && !active.current.id
                ? merge(visitor, active.current.profile)
                : visitor,
            ready: true,
            status: "Visitante · progresso neste navegador",
            canImport: false,
          });
          continue;
        }
        const key = "pg:aluno:" + id;
        const remote = normalize(cloud.profile);
        const cached = normalize(read(key));
        const local =
          active.current.id === id
            ? merge(cached, active.current.profile)
            : cached;
        const profile = merge(local, remote);
        const canImport =
          Object.keys(visitor.wins).some(
            (k) => profile.wins[k] === undefined,
          ) || visitor.edited > profile.edited;
        update({
          id,
          profile,
          study:
            cloud.study ??
            (active.current.id === id ? active.current.study : initialStudy),
          ready: true,
          canImport,
          status: "Sincronizando…",
        });
        if (JSON.stringify(remote) !== JSON.stringify(profile)) {
          const saved = await fetch("/api/explorador", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-PontoGeo": "perfil",
            },
            body: JSON.stringify({ id, profile }),
            signal: AbortSignal.timeout(12000),
          });
          if (!saved.ok) throw Error();
          const result = await saved.json();
          if (result.id !== id) throw Error();
          update({
            profile: merge(active.current.profile, normalize(result.profile)),
          });
        }
        try {
          localStorage.setItem(key, JSON.stringify(active.current.profile));
        } catch {}
        if (!pending.current)
          update({
            status: cloud.study
              ? "Perfil e progresso sincronizados"
              : "XP de estudo indisponível. Atualize o perfil.",
          });
      } while (pending.current);
    } catch {
      if (!active.current.ready) update({ profile: guest(), ready: true });
      update({
        status: "Sincronização indisponível. Tente novamente no Perfil.",
      });
    } finally {
      busy.current = false;
    }
  }, [update]);
  useEffect(() => {
    sync();
    const refresh = () => {
      if (!document.hidden) sync();
    };
    window.addEventListener("online", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("online", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [sync]);
  function save(input: Explorer) {
    const { id, profile } = active.current;
    const key = id ? "pg:aluno:" + id : guestKey;
    const next = merge(merge(normalize(read(key)), profile), normalize(input));
    update({
      profile: next,
      status: id ? "Sincronizando…" : "Visitante · progresso neste navegador",
    });
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      update({ status: "Armazenamento local indisponível" });
    }
    if (id) sync();
  }
  return (
    <Context.Provider
      value={{
        ...view,
        xp: view.study.xp + 30 * Object.keys(view.profile.wins).length,
        refresh: sync,
        save,
        importGuest: () => {
          if (view.id) {
            save(merge(guest(), view.profile));
            update({ canImport: false });
          }
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
