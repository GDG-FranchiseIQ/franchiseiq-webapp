"use client"

import * as React from "react"
import { usePathname, useSearchParams } from "next/navigation"

import { mockProjects, getSiteById } from "@/lib/mock-data"
import type { Site } from "@/lib/types"

import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/dashboard/app-sidebar"
import { RightRail } from "@/components/dashboard/right-rail"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [selectedProjectId, setSelectedProjectId] = React.useState(mockProjects[0].id)

  // Determine current view based on pathname
  const currentView = React.useMemo(() => {
    if (pathname.includes("/sites/")) return "detail"
    if (pathname.includes("/compare")) return "compare"
    if (pathname.includes("/query")) return "query"
    return "summary"
  }, [pathname])

  // Get current site if viewing site detail
  const currentSite = React.useMemo<Site | undefined>(() => {
    if (currentView === "detail") {
      const siteId = pathname.split("/sites/")[1]?.split("/")[0]
      if (siteId) {
        return getSiteById(siteId)
      }
    }
    // Also check search params for selected site
    const siteParam = searchParams.get("site")
    if (siteParam) {
      return getSiteById(siteParam)
    }
    return undefined
  }, [pathname, searchParams, currentView])

  const selectedProject = mockProjects.find((p) => p.id === selectedProjectId) || mockProjects[0]

  return (
    <SidebarProvider defaultOpen>
      <AppSidebar
        selectedProjectId={selectedProjectId}
        onProjectChange={setSelectedProjectId}
      />
      <SidebarInset className="flex flex-col">
        <DashboardHeader
          project={selectedProject}
          currentSite={currentSite}
          currentView={currentView}
        />
        <div className="flex flex-1 overflow-hidden">
          <main className="flex-1 overflow-auto p-6">{children}</main>
          <RightRail selectedSite={currentSite} projectId={selectedProjectId} />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
