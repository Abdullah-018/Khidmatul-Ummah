import { getPublicSiteData } from "@/lib/data-service";
import { CampaignsClient } from "@/components/campaigns/CampaignsClient";

export const dynamic = "force-dynamic";

export default async function CampaignsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const data = await getPublicSiteData();
  return <CampaignsClient projects={data.projects} initialTab={params.tab} />;
}
