"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { bucket, checkFile } from "./model";

export function Upload({pdf = false, lock, attach}: {
  pdf?: boolean;
  lock: (busy: boolean) => void;
  attach: (path: string) => void;
}) {
  const [status, show] = useState("");
  async function send(file: File) {
    lock(true);
    show("Enviando…");
    try {
      const ext = await checkFile(file, pdf || file.type === "application/pdf");
      const name = crypto.randomUUID() + "." + ext;
      const {error} = await createClient().storage.from(bucket).upload(name, file, {
        contentType: file.type, cacheControl: "0", upsert: false,
      });
      if (error) throw new Error("Não foi possível enviar. Confira a conexão e o acesso de professor e tente novamente.");
      attach("/api/materiais/" + name);
      show("");
    } catch (e) {
      show(e instanceof Error ? e.message : "Falha no envio. Tente novamente.");
    } finally {
      lock(false);
    }
  }
  return <div className="my-3">
    <label>{pdf ? "Enviar PDF · até 20 MB" : "Enviar imagem (JPG, PNG ou WebP até 5 MB) ou PDF (até 20 MB)"}
      <input type="file" accept={pdf ? ".pdf,application/pdf" : ".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"}
        onChange={e => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void send(file);
        }}/>
    </label>
    <p role="status" className="text-sm font-semibold">{status}</p>
  </div>;
}
