"use client"

import { mockProjects, getAllSitesForProject } from "@/lib/mock-data"
import { ProjectQuery } from "@/components/views/project-query"

export default function QueryPage() {
  // For now, use the first project. In a real app, this would come from context/params
  const project = mockProjects[0]
  const sites = getAllSitesForProject(project.id)

  return <ProjectQuery project={project} sites={sites} />
}
