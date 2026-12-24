import type { Metadata } from "next";
import { ProgrammePage } from "@/components/ProgrammePage";
import { programmeBySlug } from "@/data/programmes";
import { imgSrc } from "@/lib/img";

const p = programmeBySlug("sparring");

export const metadata: Metadata = {
  title: { absolute: `${p.metaTitle} | All Saints` },
  description: p.metaDescription,
  alternates: { canonical: p.path },
  openGraph: { title: p.metaTitle, description: p.metaDescription, url: p.path, images: [imgSrc(p.image)] },
};

export default function Page() {
  return <ProgrammePage p={p} />;
}
