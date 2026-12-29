import { getPublicSiteData } from "@/lib/data-service";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPublicSiteData();
  return <HomeClient data={data} />;
}
