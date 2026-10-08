import { redirect } from "next/navigation";
export default async function LegacyKnowledgeDetail({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; redirect(`/explore/${slug}`); }
