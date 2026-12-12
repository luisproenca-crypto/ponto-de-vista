import { ExplorerProvider } from "@/components/ExplorerProvider";
import { AppRegistration } from "@/components/AppInstall";
import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { site, siteUrl } from "@/data/site";

const corpo = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-corpo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${site.name} | ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description:
    "Geografia para o Ensino Médio e os vestibulares com o Prof. Luis e o Paco.",
  icons: {apple: [{url:"/assets/app/icon-180.png",sizes:"180x180",type:"image/png"}]},
  appleWebApp: {capable:true,title:"PontoGeo",statusBarStyle:"default"},
  applicationName: site.name,
  authors: [{ name: site.teacher }],
  keywords: [
    "vestibular",
    "ENEM",
    "FUVEST",
    "UNICAMP",
    "UNESP",
    "Geografia",
    "Geopolítica",
    "Atualidades",
    "Formação Política",
  ],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: site.name,
    title: `${site.name} | ${site.tagline}`,
    description:
      "Geografia para o Ensino Médio e os vestibulares com o Prof. Luis e o Paco.",
    images: [
      {
        url: "/assets/og/pontogeo.jpg",
        width: 1200,
        height: 628,
        alt: `${site.name} — ${site.edition}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/assets/og/pontogeo.jpg"],
    title: `${site.name} | ${site.tagline}`,
    description:
      "Geografia para o Ensino Médio e os vestibulares com o Prof. Luis e o Paco.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#5936B4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${corpo.variable}`}>
      <body className="min-h-dvh bg-white font-sans antialiased">
        <a href="#conteudo" className="skip-link">
          Pular para o conteúdo
        </a>
        <ExplorerProvider>
        <Header />
        <main id="conteudo" tabIndex={-1}>
          {children}
        </main>
        <AppRegistration />
        <Footer />
        </ExplorerProvider>
      </body>
    </html>
  );
}
