import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WhatsAppButton } from "@/components/whatsapp-button";
import "./globals.css";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title:{default:"Templo Yūkō-Ji | Zen Budismo Goiás",template:"%s | Zen Budismo Goiás"},
  description:"Templo Yūkō-Ji — Instituto Zen-Budista de Goiás. Comunidade, prática e sustentação do Soto Zen.",
  robots:{index:false,follow:false},
  icons:{icon:{url:"/izg-logo.webp",type:"image/webp"}},
};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>) {
  return <html lang="pt-BR"><body className="flex min-h-screen flex-col">
    <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-paper focus:p-4">Ir ao conteúdo</a>
    <SiteHeader/><main id="conteudo" className="flex-1">{children}</main><SiteFooter/><WhatsAppButton/>
  </body></html>;
}
