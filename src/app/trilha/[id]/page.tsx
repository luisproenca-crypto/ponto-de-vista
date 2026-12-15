import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Reader } from "../../professor/Reader";
import { visible } from "../../professor/model";
export default async function Material({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = await createClient();
  if (!(await db.auth.getUser()).data.user) redirect("/login");
  const { data: item, error } = await db
    .from("pggeo_items")
    .select("*")
    .eq("state", "live")
    .neq("kind", "aluno")
    .eq("id", id)
    .maybeSingle();
  if (error)
    return (
      <p className="p-8" role="alert">
        Não foi possível carregar o material. Tente novamente.
      </p>
    );
  if (!item || !visible(item)) notFound();
  const back = (
    <Link
      className="inline-block py-3 font-bold text-roxo"
      href={item.kind === "aula" ? "/trilha" : "/central"}
    >
      {item.kind === "aula" ? "← Voltar às trilhas" : "← Voltar aos materiais"}
    </Link>
  );
  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      {back}
      <div className="pdv-card p-4 sm:p-8">
        <Reader record item={item} />
      </div>
      {back}
    </div>
  );
}
