import { getPublicSiteData } from "@/lib/data-service";
import { TransparencyClient } from "@/components/transparency/TransparencyClient";

export const dynamic = "force-dynamic";

export default async function TransparencyPage() {
  const data = await getPublicSiteData();
  return <TransparencyClient data={data} />;
}
