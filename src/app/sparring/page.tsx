import { pageMeta, photo } from "@/lib/metadata";
import { ProgrammePage } from "@/components/ProgrammePage";
import { programmeBySlug } from "@/data/programmes";

const p = programmeBySlug("sparring");

export const metadata = pageMeta(p.path, p.metaTitle, p.metaDescription, photo(p.image, p.imageAlt));

export default function Page() {
  return <ProgrammePage p={p} />;
}
