import { notFound } from "next/navigation"
import { getSiteById } from "@/lib/mock-data"
import { SiteDetail } from "@/components/views/site-detail"

interface SiteDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function SiteDetailPage({ params }: SiteDetailPageProps) {
  const { id } = await params
  const site = getSiteById(id)

  if (!site) {
    notFound()
  }

  return <SiteDetail site={site} />
}
