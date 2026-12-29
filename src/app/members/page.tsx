import { getPublicSiteData } from "@/lib/data-service";
import { MembersClient } from "@/components/members/MembersClient";

export const dynamic = "force-dynamic";

export default async function MembersPage() {
  const data = await getPublicSiteData();
  return <MembersClient accounts={data.accounts} />;
}
