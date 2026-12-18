import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { visible, type Item } from "../professor/model";
import { Dashboard, type Mode } from "./Dashboard";
export async function Portal({ mode }: { mode: Mode }) {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user)
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <section className="vale">
          <p className="font-bold">PontoGeo · 2027</p>
          <h1 className="my-4 max-w-md text-4xl font-extrabold sm:text-5xl">
            Geografia que faz sentido.
          </h1>
          <p className="max-w-sm">
            Escolha sua trilha, revise com o Paco e explore a Reserva
            Geográfica.
          </p>
          <Link
            className="mt-6 inline-block rounded-xl bg-[#ffbd53] px-5 py-3 font-bold text-grafite"
            href="/login"
          >
            Entrar na minha conta
          </Link>
        </section>
      </div>
    );
  const agenda = mode === "materiais" ? {data:[],error:null} : await db.rpc("pggeo_agenda");
  const { data, error } = await db
    .from("pggeo_items")
    .select("*")
    .eq("state", "live")
    .neq("kind", "aluno")
    .order("changed", { ascending: true });
  const list = ((data || []) as Item[])
    .filter(visible)
    .map(({ id, title, kind, body }) => ({
      id,
      title,
      kind,
      lesson: body.lesson,
      video: kind === "aula" && !!body.extra,
      review: body.questions.length > 0,
    }));
  return <Dashboard agenda={agenda.error ? null : agenda.data ?? []} mode={mode} items={list} failed={!!error} />;
}
