"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import {
  Building2,
  ChevronRight,
  FolderKanban,
  MapPin,
  Plus,
  Search,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { mockProjects } from "@/lib/mock-data"
import type { Project, Session, Site } from "@/lib/types"
import { getScoreColor } from "@/lib/types"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"

interface AppSidebarProps {
  selectedProjectId: string
  onProjectChange: (projectId: string) => void
}

export function AppSidebar({ selectedProjectId, onProjectChange }: AppSidebarProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [searchQuery, setSearchQuery] = React.useState("")

  const selectedProject = mockProjects.find((p) => p.id === selectedProjectId) || mockProjects[0]

  // Filter sessions and sites based on search
  const filteredSessions = React.useMemo(() => {
    if (!searchQuery.trim()) return selectedProject.sessions

    const query = searchQuery.toLowerCase()
    return selectedProject.sessions
      .map((session) => ({
        ...session,
        sites: session.sites.filter(
          (site) =>
            site.address.toLowerCase().includes(query) ||
            site.city.toLowerCase().includes(query)
        ),
      }))
      .filter(
        (session) =>
          session.name.toLowerCase().includes(query) || session.sites.length > 0
      )
  }, [selectedProject.sessions, searchQuery])

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="border-b border-sidebar-border pb-4">
        <div className="flex items-center gap-2 px-2 py-1">
          <div className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Building2 className="size-4" />
          </div>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-semibold">FranchiseIQ</span>
            <span className="text-xs text-sidebar-foreground/70">Command</span>
          </div>
        </div>

        {/* Project Selector */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="w-full justify-start gap-2 px-2 text-left group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
            >
              <FolderKanban className="size-4 shrink-0" />
              <span className="truncate group-data-[collapsible=icon]:hidden">
                {selectedProject.name}
              </span>
              <ChevronRight className="ml-auto size-4 shrink-0 group-data-[collapsible=icon]:hidden" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            {mockProjects.map((project) => (
              <DropdownMenuItem
                key={project.id}
                onClick={() => onProjectChange(project.id)}
                className={cn(
                  project.id === selectedProjectId && "bg-accent"
                )}
              >
                <FolderKanban className="mr-2 size-4" />
                {project.name}
              </DropdownMenuItem>
            ))}
            <DropdownMenuItem disabled>
              <Plus className="mr-2 size-4" />
              New Project
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Search */}
        <div className="relative group-data-[collapsible=icon]:hidden">
          <Search className="absolute left-2.5 top-2.5 size-4 text-sidebar-foreground/50" />
          <SidebarInput
            placeholder="Search sites..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Sessions</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredSessions.map((session) => (
                <SessionItem
                  key={session.id}
                  session={session}
                  pathname={pathname}
                  searchParams={searchParams}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  )
}

function SessionItem({
  session,
  pathname,
  searchParams,
}: {
  session: Session
  pathname: string
  searchParams: ReturnType<typeof useSearchParams>
}) {
  const currentSiteId = searchParams.get("site")
  const isSessionActive = session.sites.some((site) => site.id === currentSiteId)
  const [isOpen, setIsOpen] = React.useState(isSessionActive)

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="group/collapsible">
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton
            tooltip={session.name}
            isActive={isSessionActive}
          >
            <div
              className={cn(
                "size-2 rounded-full",
                session.status === "in_progress"
                  ? "bg-score-good animate-pulse"
                  : "bg-sidebar-foreground/30"
              )}
            />
            <span>{session.name}</span>
            <ChevronRight
              className={cn(
                "ml-auto size-4 transition-transform",
                isOpen && "rotate-90"
              )}
            />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub>
            {session.sites.map((site) => (
              <SiteItem
                key={site.id}
                site={site}
                isActive={site.id === currentSiteId}
              />
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  )
}

function SiteItem({ site, isActive }: { site: Site; isActive: boolean }) {
  return (
    <SidebarMenuSubItem>
      <SidebarMenuSubButton asChild isActive={isActive}>
        <Link href={`/dashboard/sites/${site.id}`}>
          <MapPin className="size-3" />
          <span className="truncate">{site.address}</span>
          <span
            className="ml-auto text-xs font-medium tabular-nums"
            style={{ color: getScoreColor(site.overallScore) }}
          >
            {Math.round(site.overallScore)}
          </span>
        </Link>
      </SidebarMenuSubButton>
    </SidebarMenuSubItem>
  )
}
