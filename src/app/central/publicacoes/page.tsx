import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Reader } from "@/app/professor/Reader";
import { visible, labels, type Item } from "@/app/professor/model";
export const dynamic = "force-dynamic";
export const metadata = { title: "Publicações do professor" };
export default async function Publications() {
  const db = await createClient();
  if (!(await db.auth.getUser()).data.user) redirect("/login");
  const { data, error } = await db
    .from("pggeo_items")
    .select("*")
    .eq("state", "live")
    .neq("kind", "aluno")
    .order("changed", { ascending: false });
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-5 py-10">
      <h1 className="text-3xl font-bold">Publicações do professor</h1>
      {error ? (
        <p>As publicações complementares estão indisponíveis no momento.</p>
      ) : !data.filter(visible).length ? (
        <p>Nenhum material publicado ainda.</p>
      ) : (
        data.filter(visible).map((item: Item) => (
          <details key={item.id} className="pdv-card p-5">
            <summary className="cursor-pointer font-bold text-roxo">
              {labels[item.kind]} · {item.title}
            </summary>
            <div className="mt-5">
              <Reader record item={item} />
            </div>
          </details>
        ))
      )}
    </div>
  );
}
