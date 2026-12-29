import { getPublicSiteData } from "@/lib/data-service";
import { NewsListClient } from "@/components/news/NewsListClient";

export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const data = await getPublicSiteData();
  return <NewsListClient news={data.news} />;
}
