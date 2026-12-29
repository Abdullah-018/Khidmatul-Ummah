import { getPublicSiteData } from "@/lib/data-service";
import { AboutClient } from "@/components/about/AboutClient";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const data = await getPublicSiteData();
  return <AboutClient data={data} />;
}
