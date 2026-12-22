import type { Metadata } from "next";
import { CommunityHistory, CommunityGallery, CommunityVisit } from "@/components/community-sections";
export const metadata: Metadata = {title:"A comunidade"};
export default function Comunidade() {
  return <>
    <section className="shell pt-16 md:pt-20">
      <h1 className="display text-5xl md:text-6xl">A comunidade</h1>
    </section>
    <CommunityHistory/>
    <CommunityGallery/>
    <CommunityVisit/>
  </>;
}
