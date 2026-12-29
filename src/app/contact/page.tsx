import { getPublicSiteData } from "@/lib/data-service";
import { ContactClient } from "@/components/contact/ContactClient";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const data = await getPublicSiteData();
  return <ContactClient settings={data.settings} />;
}
