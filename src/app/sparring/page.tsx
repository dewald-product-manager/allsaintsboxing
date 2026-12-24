import type { Metadata } from "next";
import { ProgrammePage } from "@/components/ProgrammePage";
import { programmeBySlug } from "@/data/programmes";
import { imgSrc } from "@/lib/img";
import { absolute } from "@/lib/base";

const p = programmeBySlug("sparring");

export const metadata: Metadata = {
  title: { absolute: `${p.metaTitle} | All Saints` },
  description: p.metaDescription,
  alternates: { canonical: p.path },
  openGraph: { title: p.metaTitle, description: p.metaDescription, url: p.path, images: [absolute(imgSrc(p.image))] },
};

export default function Page() {
  return <ProgrammePage p={p} />;
}
