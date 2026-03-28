"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { getProjectById, getProjects } from "@/lib/backend-data"
import type { Project } from "@/lib/types"
import { ProjectSummary } from "@/components/views/project-summary"

function DashboardPageInner() {
  const searchParams = useSearchParams()
  const [project, setProject] = React.useState<Project | null>(null)
  const [loaded, setLoaded] = React.useState(false)

  React.useEffect(() => {
    const selectedProjectId = searchParams.get("project")
    const load = async () => {
      if (selectedProjectId) {
        const selected = await getProjectById(selectedProjectId)
        if (selected) {
          setProject(selected)
          setLoaded(true)
          return
        }
      }
      const projects = await getProjects()
      setProject(projects[0] ?? null)
      setLoaded(true)
    }
    void load()
  }, [searchParams])

  if (!loaded) {
    return <div className="text-sm text-muted-foreground">Loading project...</div>
  }
  if (!project) {
    return <div className="text-sm text-amber-600">No project found in backend data.</div>
  }

  return <ProjectSummary project={project} />
}

export default function DashboardPage() {
  return (
    <React.Suspense fallback={<div className="text-sm text-muted-foreground">Loading project...</div>}>
      <DashboardPageInner />
    </React.Suspense>
  )
}
