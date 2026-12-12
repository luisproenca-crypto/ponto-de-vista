import { createClient } from "@/lib/supabase/server";
import { normalize, merge } from "@/lib/explorer";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
async function handle(req: Request) {
  const auth = (await createClient()).auth;
  const {
    data: { user },
    error,
  } = await auth.getUser();
  if (!user) {
    if (error && error.name !== "AuthSessionMissingError")
      return reply({}, 503);
    return reply({ id: null }, req.method === "GET" ? 200 : 401);
  }
  const current = normalize(user.user_metadata?.pontogeo_v1);
  if (req.method === "GET") return reply({ id: user.id, profile: current });
  if (
    req.headers.get("x-pontogeo") !== "perfil" ||
    req.headers.get("content-type") !== "application/json"
  )
    return reply({}, 403);
  const body = await req.json().catch(() => null);
  if (body?.id !== user.id) return reply({}, 403);
  const profile = merge(current, normalize(body.profile));
  const result = await auth.updateUser({ data: { pontogeo_v1: profile } });
  if (result.error || result.data.user?.id !== user.id) return reply({}, 503);
  return reply({
    id: user.id,
    profile: normalize(result.data.user.user_metadata.pontogeo_v1),
  });
}
export { handle as GET, handle as POST };
