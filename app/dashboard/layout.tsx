"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { getProjects, getSiteById } from "@/lib/backend-data"
import type { Project, Site } from "@/lib/types"

import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/dashboard/app-sidebar"
import { RightRail } from "@/components/dashboard/right-rail"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"

function DashboardLayoutInner({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [projects, setProjects] = React.useState<Project[]>([])
  const [loadedProjects, setLoadedProjects] = React.useState(false)
  const [selectedProjectId, setSelectedProjectId] = React.useState<string | null>(null)

  // Determine current view based on pathname
  const currentView = React.useMemo(() => {
    if (pathname.includes("/sites/")) return "detail"
    if (pathname.includes("/compare")) return "compare"
    if (pathname.includes("/query")) return "query"
    return "summary"
  }, [pathname])

  const [currentSiteState, setCurrentSiteState] = React.useState<Site | undefined>(undefined)

  React.useEffect(() => {
    const fromUrl = searchParams.get("project")
    getProjects().then((loaded) => {
      setLoadedProjects(true)
      if (loaded.length > 0) {
        setProjects(loaded)
        if (fromUrl && loaded.some((p) => p.id === fromUrl)) {
          setSelectedProjectId(fromUrl)
        } else {
          setSelectedProjectId(loaded[0].id)
        }
      }
    })
  }, [searchParams])

  React.useEffect(() => {
    const resolve = async () => {
      if (currentView === "detail") {
        const siteId = pathname.split("/sites/")[1]?.split("/")[0]
        if (siteId) {
          setCurrentSiteState(await getSiteById(siteId))
          return
        }
      }
      const siteParam = searchParams.get("site")
      if (siteParam) {
        setCurrentSiteState(await getSiteById(siteParam))
        return
      }
      setCurrentSiteState(undefined)
    }
    resolve()
  }, [pathname, searchParams, currentView])

  React.useEffect(() => {
    if (!selectedProjectId) return
    if (searchParams.get("project") === selectedProjectId) return
    const params = new URLSearchParams(searchParams.toString())
    params.set("project", selectedProjectId)
    router.replace(`${pathname}?${params.toString()}`)
  }, [selectedProjectId, pathname, router, searchParams])

  const selectedProject = selectedProjectId
    ? projects.find((p) => p.id === selectedProjectId)
    : undefined

  const handleProjectChange = React.useCallback((projectId: string) => {
    setSelectedProjectId(projectId)
  }, [])

  if (!loadedProjects) {
    return <div className="p-6 text-sm text-muted-foreground">Loading dashboard...</div>
  }

  if (!selectedProjectId || !selectedProject) {
    return (
      <div className="p-6 text-sm text-amber-600">
        Backend mode is enabled but no project data is available. Verify API URL/auth token.
      </div>
    )
  }

  return (
    <SidebarProvider defaultOpen>
      <AppSidebar
        selectedProjectId={selectedProjectId}
        onProjectChange={handleProjectChange}
        projects={projects}
      />
      <SidebarInset className="flex flex-col">
        <DashboardHeader
          project={selectedProject}
          currentSite={currentSiteState}
          currentView={currentView}
        />
        <div className="flex flex-1 overflow-hidden">
          <main className="flex-1 overflow-auto p-6">{children}</main>
          <RightRail selectedSite={currentSiteState} projectId={selectedProjectId} />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <React.Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading dashboard...</div>}>
      <DashboardLayoutInner>{children}</DashboardLayoutInner>
    </React.Suspense>
  )
}
