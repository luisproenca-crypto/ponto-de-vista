import syllabus from "./bimestre.json";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import Panel from "./Panel";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Painel do professor",
  robots: { index: false, follow: false },
};
export default async function Teacher() {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  const teacher = user && (await db.rpc("pggeo_professor")).data === true;
  if (teacher) {
    const { data, error } = await db
      .from("pggeo_items")
      .select("*")
      .order("changed", { ascending: false });
    if (!error) return <Panel syllabus={syllabus} initial={data} demo={false} />;
  }
  return (
    <section className="mx-auto max-w-xl px-5 py-20">
      <h1 className="text-3xl font-bold">Painel do professor</h1>
      <p className="my-5">
        {user
          ? "Não foi possível confirmar a autorização para este painel."
          : "Entre com uma conta de professor autorizada."}
      </p>
      {!user && (
        <Link href="/login" className="mr-6 font-bold text-roxo">
          Entrar
        </Link>
      )}
      <Link href="/professor/demo" className="font-bold text-roxo underline">
        Testar com dados fictícios
      </Link>
    </section>
  );
}
