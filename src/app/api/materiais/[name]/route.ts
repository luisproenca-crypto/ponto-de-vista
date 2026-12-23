import { createClient } from "@/lib/supabase/server";
import { bucket, isMaterial } from "@/app/professor/model";

export const dynamic = "force-dynamic";
export async function GET(_: Request, ctx: { params: Promise<{name: string}> }) {
  const {name} = await ctx.params;
  const headers = {"Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer"};
  const unavailable = () => new Response("Arquivo indisponível. Confira se você entrou na conta certa.", {status:404, headers});
  if (!isMaterial("/api/materiais/" + name, name.endsWith(".pdf"))) return unavailable();
  const client = await createClient();
  const {data, error} = await client.storage.from(bucket).createSignedUrl(name, 120);
  if (error || !data) return unavailable();
  return new Response(null, { status: 307, headers: {...headers, Location: data.signedUrl} });
}
