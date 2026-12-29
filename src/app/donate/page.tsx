import { getPublicSiteData } from "@/lib/data-service";
import { DonateClient } from "@/components/donate/DonateClient";

export const dynamic = "force-dynamic";

export default async function DonatePage({
  searchParams,
}: {
  searchParams: Promise<{ fund?: string; amount?: string; project?: string }>;
}) {
  const params = await searchParams;
  const data = await getPublicSiteData();
  return (
    <DonateClient
      accounts={data.accounts}
      initialFund={params.fund}
      initialAmount={params.amount}
      initialProject={params.project}
    />
  );
}
