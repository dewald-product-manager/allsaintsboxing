import { pageMeta, productCover } from "@/lib/metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/BackLink";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ShopHelp } from "@/components/ShopHeader";
import { ApparelViewer } from "@/components/store/ApparelViewer";
import { SimilarProducts } from "@/components/store/SimilarProducts";
import { apparelSlug, designBySlug, designPath, designs, designsIn, rangeBySlug, rangePath } from "@/data/apparel";
import { productBySlug } from "@/data/products";
import { JsonLd } from "@/lib/jsonld";
import { productJsonLd } from "@/lib/schema";
import { zar } from "@/lib/format";

export const dynamicParams = false;

export function generateStaticParams() {
  return designs.map((d) => ({ range: d.range, design: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/store/apparel/[range]/[design]">): Promise<Metadata> {
  const { range, design } = await params;
  const d = designBySlug(range, design);
  const r = rangeBySlug(range);
  if (!d || !r) return {};
  const tee = productBySlug(apparelSlug(d, "tee"));
  if (!tee) return {};
  return pageMeta(
    designPath(d),
    `${d.name} – Boxing apparel from ${zar(tee.price)}`,
    `Shop ${d.name} from ${r.name}. Compare fits and colours on tees, hoodies, shorts and trousers. Collect in Pretoria or order delivery.`,
    productCover(tee),
  );
}

/** One design: the viewer (swipe through the range in the same look), then similar products. */
export default async function DesignPage({ params }: PageProps<"/store/apparel/[range]/[design]">) {
  const { range, design } = await params;
  const d = designBySlug(range, design);
  const r = rangeBySlug(range);
  if (!d || !r) notFound();
  const list = designsIn(r.slug);
  const tee = productBySlug(apparelSlug(d, "tee"));
  return (
    <>
      {tee && <JsonLd data={productJsonLd(tee)} />}
      <div className="shell flex items-center justify-between gap-6 pt-[4.75rem] lg:pt-24">
        <BackLink fallback={rangePath(r)} className="-ml-1" />
        <div className="hidden lg:block">
          <Breadcrumbs items={[{ name: "Store", path: "/store/" }, { name: "Apparel", path: "/store/apparel/" }, { name: r.name, path: rangePath(r) }, { name: d.name, path: designPath(d) }]} />
        </div>
      </div>
      <section className="shell pb-20 pt-3 lg:pt-6">
        <ApparelViewer range={r.slug} ids={list.map((x) => x.id)} start={list.findIndex((x) => x.id === d.id)} />
      </section>
      <SimilarProducts range={r.slug} theme="apparel" except={[d.id]} />
      <ShopHelp />
    </>
  );
}
