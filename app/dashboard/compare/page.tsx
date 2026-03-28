"use client"

import { mockProjects, getAllSitesForProject } from "@/lib/mock-data"
import { ComparisonView } from "@/components/views/comparison-view"

export default function ComparePage() {
  // For now, use the first project. In a real app, this would come from context/params
  const project = mockProjects[0]
  const sites = getAllSitesForProject(project.id)

  return <ComparisonView sites={sites} />
}
