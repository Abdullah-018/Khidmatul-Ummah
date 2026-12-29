import { notFound } from "next/navigation";
import { getProjectBySlug } from "@/lib/data-service";
import { ProjectDetailClient } from "@/components/campaigns/ProjectDetailClient";

export const dynamic = "force-dynamic";

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) {
    notFound();
  }
  return <ProjectDetailClient project={project} />;
}
