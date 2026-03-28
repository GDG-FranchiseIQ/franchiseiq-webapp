"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronRight, LayoutGrid, PanelLeftClose, PanelLeft } from "lucide-react"

import { cn } from "@/lib/utils"
import type { Project, Site } from "@/lib/types"

import { Button } from "@/components/ui/button"
import { useSidebar } from "@/components/ui/sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

interface DashboardHeaderProps {
  project: Project
  currentSite?: Site
  currentView?: "summary" | "detail" | "compare" | "query"
}

export function DashboardHeader({
  project,
  currentSite,
  currentView = "summary",
}: DashboardHeaderProps) {
  const pathname = usePathname()
  const { state, toggleSidebar } = useSidebar()

  const viewLabels: Record<string, string> = {
    summary: "Project Summary",
    detail: currentSite?.address || "Site Detail",
    compare: "Compare Sites",
    query: "Project Query",
  }

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-card px-4">
      {/* Sidebar Toggle */}
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleSidebar}
        className="size-8"
      >
        {state === "expanded" ? (
          <PanelLeftClose className="size-4" />
        ) : (
          <PanelLeft className="size-4" />
        )}
        <span className="sr-only">Toggle sidebar</span>
      </Button>

      {/* Breadcrumbs */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/dashboard" className="flex items-center gap-1.5">
                <LayoutGrid className="size-3.5" />
                <span>{project.name}</span>
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>

          {currentView !== "summary" && (
            <>
              <BreadcrumbSeparator>
                <ChevronRight className="size-3.5" />
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbPage>{viewLabels[currentView]}</BreadcrumbPage>
              </BreadcrumbItem>
            </>
          )}
        </BreadcrumbList>
      </Breadcrumb>

      {/* Right side - Brand name */}
      <div className="ml-auto flex items-center gap-4">
        <div className="text-sm text-muted-foreground">
          Brand: <span className="font-medium text-foreground">{project.brandName}</span>
        </div>
      </div>
    </header>
  )
}
