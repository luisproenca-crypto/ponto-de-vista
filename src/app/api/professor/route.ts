import { createClient } from "@/lib/supabase/server";
import { validate, type Item } from "@/app/professor/model";
import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function POST(req: Request) {
  if (
    req.headers.get("x-pontogeo") !== "professor" ||
    req.headers.get("content-type") !== "application/json"
  )
    return reply({}, 403);
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user || (await db.rpc("pggeo_professor")).data !== true)
    return reply({ error: "Acesso restrito ao professor." }, 403);
  const input: Item = await req.json().catch(() => null);
  const error = validate(input);
  if (error) return reply({ error }, 400);
  const { kind, body, state, id, title, changed } = input;
  const data = {
    kind,
    body,
    state,
    title: title.trim(),
    changed: new Date().toISOString(),
  };
  const table = db.from("pggeo_items");
  const result = await (
    id
      ? table.update(data).eq("id", id).eq("kind", kind).eq("changed", changed)
      : table.insert(data)
  )
    .select()
    .maybeSingle();
  if (result.error)
    return reply(
      {
        error:
          result.error.code === "23505"
            ? "Este e-mail já está cadastrado."
            : "Não foi possível salvar. Confira os campos e o tamanho do material.",
      },
      400,
    );
  if (!result.data)
    return reply(
      { error: "O registro mudou em outra aba. Recarregue antes de editar." },
      409,
    );
  return reply(result.data);
}
