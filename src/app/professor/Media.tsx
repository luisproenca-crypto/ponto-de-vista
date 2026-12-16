"use client";
import { useRef, useState } from "react";
import { Upload } from "./Upload";
import { isMaterial, pdfAttachment, validAttachment, type Picture } from "./model";

export function Figure({ pic, label }: { pic?: Picture; label: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [failed, fail] = useState("");
  if (!pic || !validAttachment(pic.url)) return null;
  if (pdfAttachment(pic.url)) return (
    <figure className="my-3 rounded-xl bg-verde-suave p-4">
      <a className="font-bold text-verde-escuro underline" href={pic.url} target="_blank" rel="noreferrer">
        Abrir PDF · {pic.name?.trim() || label} <span className="sr-only">(nova aba)</span>
      </a>
      {pic.caption && <figcaption>{pic.caption}</figcaption>}
    </figure>
  );
  const description = pic.alt.trim() || pic.caption.trim() || label;
  const image = (large: boolean) => (
    <img src={pic.url} referrerPolicy="no-referrer" alt={description}
      loading="lazy" onError={() => fail(pic.url)}
      className={large ? "mx-auto max-h-[80dvh] object-contain" : "mx-auto max-h-80 object-contain"} />
  );
  return <figure className="my-3 text-center text-sm">
    {failed === pic.url ? <p role="status">Imagem indisponível. {description}</p> :
      <button type="button" className="max-w-full text-roxo" onClick={() => dialog.current?.showModal()}>
        {image(false)}<span className="block py-1 underline">Ampliar imagem · {label}</span>
      </button>}
    {pic.caption && <figcaption>{pic.caption}</figcaption>}
    <dialog ref={dialog} aria-label={label} className="m-auto h-[98dvh] w-[98vw] rounded-xl bg-white p-3 backdrop:bg-black/80">
      <button type="button" className="mb-2 rounded-xl bg-roxo px-4 py-3 text-white" onClick={() => dialog.current?.close()}>Fechar</button>
      {image(true)}{pic.caption}
    </dialog>
  </figure>;
}

export function EditPicture({ pic, label, change, lock }: {
  lock?: (busy: boolean) => void;
  pic?: Picture; label: string; change: (next?: Picture) => void;
}) {
  const value = pic ?? { url: "", alt: "", caption: "" };
  const pdf = pdfAttachment(value.url);
  return <details className="my-2 rounded-xl border p-3">
    <summary className="cursor-pointer font-semibold text-roxo">{pic ? "Editar anexo" : "+ Imagem ou PDF"} · {label}</summary>
    {pic && lock && <p className="text-sm">Escolher outro arquivo substitui este anexo.</p>}
    {lock && <Upload lock={lock} attach={url => change({ url, alt: "", caption: "" })}/>}
    {isMaterial(value.url,pdf) ? <p className="text-sm">{pdf ? "PDF anexado." : "Imagem anexada."} Salve para manter o anexo.</p> :
    <label>{lock ? "Ou cole um link direto HTTPS" : "Endereço HTTPS"}
      <input type="url" maxLength={1500} value={value.url}
        onChange={e => change(e.target.value.trim() ? { ...value, url: e.target.value.trim() } : undefined)}/>
    </label>}
    {pic && <>
      {!validAttachment(pic.url) && <p role="alert">Informe um link HTTPS válido ou remova o anexo.</p>}
      {pdf && <label>Nome do PDF
        <input maxLength={120} value={pic.name ?? ""} placeholder="Ex.: Mapa da Reserva"
          onChange={e => change({...pic, name:e.target.value})}/>
      </label>}
      {!pdf && <label>Descrição acessível (opcional, recomendada para mapas e gráficos)
        <input maxLength={600} value={pic.alt} onChange={e => change({ ...pic, alt: e.target.value })}/>
      </label>}
      <label>Legenda e fonte (opcional)
        <input maxLength={400} value={pic.caption} onChange={e => change({ ...pic, caption: e.target.value })}/>
      </label>
      <Figure pic={pic} label={label}/>
      <button type="button" onClick={() => change()}>Remover anexo</button>
    </>}
  </details>;
}
