"use client"

import { mockProjects } from "@/lib/mock-data"
import { ProjectSummary } from "@/components/views/project-summary"

export default function DashboardPage() {
  // For now, use the first project. In a real app, this would come from context/params
  const project = mockProjects[0]

  return <ProjectSummary project={project} />
}
