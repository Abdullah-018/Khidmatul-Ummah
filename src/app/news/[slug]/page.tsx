import { notFound } from "next/navigation";
import { getNewsBySlug, getPublicSiteData } from "@/lib/data-service";
import { NewsDetailClient } from "@/components/news/NewsDetailClient";

export const dynamic = "force-dynamic";

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getNewsBySlug(slug);
  if (!post) {
    notFound();
  }
  const siteData = await getPublicSiteData();
  const linkedProject = post.project_id
    ? siteData.projects.find((p) => p.id === post.project_id) || null
    : null;

  return <NewsDetailClient post={post} linkedProject={linkedProject} />;
}
