import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { ReactNode } from "react";
export default async function ProfileLayout({
  children,
}: {
  children: ReactNode;
}) {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  const teacher = user && (await db.rpc("pggeo_professor")).data === true;
  return (
    <>
      {teacher && (
        <div className="bg-creme px-5 pt-5 text-center">
          <Link
            className="inline-block rounded-full bg-roxo px-5 py-3 font-bold text-white"
            href="/professor"
          >
            Abrir painel do professor
          </Link>
        </div>
      )}
      {children}
    </>
  );
}
