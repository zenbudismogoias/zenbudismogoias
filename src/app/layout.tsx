import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WhatsAppButton } from "@/components/whatsapp-button";
import {getSiteContent} from "@/lib/site-content";
import "./globals.css";
export const dynamic = "force-dynamic";
export async function generateMetadata():Promise<Metadata>{
  const {texts,logo}=await getSiteContent();
  return {title:{default:texts.seoTitle,template:"%s | "+texts.templeName},description:texts.seoDescription,robots:{index:false,follow:false},icons:{icon:{url:logo||"/izg-logo.webp",type:"image/webp"}}};
}
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>) {
  return <html lang="pt-BR"><body className="flex min-h-screen flex-col">
    <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-paper focus:p-4">Ir ao conteúdo</a>
    <SiteHeader/><main id="conteudo" className="flex-1">{children}</main><SiteFooter/><WhatsAppButton/>
  </body></html>;
}
