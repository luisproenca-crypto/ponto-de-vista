// Apenas a prévia da Reserva usa o projeto Ponto de Vista como padrão.
// A chave publicável é destinada ao navegador. As permissões vêm das políticas RLS.
const previewURL = "https://ztaxavxpuuooykozrmtp.supabase.co";
const usePreviewDefaults =
  process.env.VERCEL_ENV === "preview" &&
  process.env.VERCEL_GIT_COMMIT_REF === "reserva-geografica" &&
  (!process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "") === previewURL);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  ...(usePreviewDefaults && {
    env: {
      NEXT_PUBLIC_SUPABASE_URL: previewURL,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
        "sb_publishable_eok1caR12tOcVzJ0aB32lQ_2aSoZrMD",
    },
  }),
};

export default nextConfig;
