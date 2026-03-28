"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { getProjectById, getProjects } from "@/lib/backend-data"
import type { Project, Site } from "@/lib/types"
import { ProjectQuery } from "@/components/views/project-query"

function QueryPageInner() {
  const searchParams = useSearchParams()
  const [project, setProject] = React.useState<Project | null>(null)
  const [sites, setSites] = React.useState<Site[]>([])
  const [loaded, setLoaded] = React.useState(false)

  React.useEffect(() => {
    const selectedProjectId = searchParams.get("project")
    const load = async () => {
      if (selectedProjectId) {
        const selected = await getProjectById(selectedProjectId)
        if (selected) {
          setProject(selected)
          setSites(selected.sessions.flatMap((session) => session.sites))
          setLoaded(true)
          return
        }
      }
      const projects = await getProjects()
      if (projects.length > 0) {
        const p = projects[0]
        setProject(p)
        setSites(p.sessions.flatMap((session) => session.sites))
      }
      setLoaded(true)
    }
    void load()
  }, [searchParams])

  if (!loaded) {
    return <div className="text-sm text-muted-foreground">Loading project query...</div>
  }
  if (!project) {
    return <div className="text-sm text-amber-600">No project found in backend data.</div>
  }

  return <ProjectQuery project={project} sites={sites} />
}

export default function QueryPage() {
  return (
    <React.Suspense fallback={<div className="text-sm text-muted-foreground">Loading project query...</div>}>
      <QueryPageInner />
    </React.Suspense>
  )
}
