import { getPublicSiteData } from "@/lib/data-service";
import { ToolsClient } from "@/components/tools/ToolsClient";

export const dynamic = "force-dynamic";

export default async function ToolsPage() {
  const data = await getPublicSiteData();
  return <ToolsClient data={data} />;
}
