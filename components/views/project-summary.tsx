"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { CalendarDays, MapPin, TrendingUp } from "lucide-react"

import { cn } from "@/lib/utils"
import type { Project, Session, Site } from "@/lib/types"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SitesTable } from "@/components/sites/sites-table"
import { ScoreDistributionChart } from "@/components/charts/score-distribution-chart"
import { TopRecommendations } from "@/components/sites/top-recommendations"

interface ProjectSummaryProps {
  project: Project
}

export function ProjectSummary({ project }: ProjectSummaryProps) {
  const router = useRouter()
  const [selectedSessionId, setSelectedSessionId] = React.useState<string>("all")

  // Get all sites or filter by session
  const displayedSites = React.useMemo(() => {
    if (selectedSessionId === "all") {
      return project.sessions.flatMap((s) => s.sites)
    }
    const session = project.sessions.find((s) => s.id === selectedSessionId)
    return session?.sites || []
  }, [project.sessions, selectedSessionId])

  // Calculate summary stats
  const stats = React.useMemo(() => {
    const sites = displayedSites
    const avgScore =
      sites.length > 0
        ? sites.reduce((sum, s) => sum + s.overallScore, 0) / sites.length
        : 0
    const strongYes = sites.filter(
      (s) => s.recommendation === "strong_yes" || s.recommendation === "yes"
    ).length

    return {
      totalSites: sites.length,
      avgScore: Math.round(avgScore),
      recommendedCount: strongYes,
    }
  }, [displayedSites])

  const handleSiteSelect = (site: Site) => {
    router.push(`/dashboard/sites/${site.id}`)
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Sites
            </CardTitle>
            <MapPin className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSites}</div>
            <p className="text-xs text-muted-foreground">
              Across {project.sessions.length} session{project.sessions.length !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Average Score
            </CardTitle>
            <TrendingUp className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgScore}</div>
            <p className="text-xs text-muted-foreground">
              Out of 100 points
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Recommended
            </CardTitle>
            <CalendarDays className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.recommendedCount}</div>
            <p className="text-xs text-muted-foreground">
              Sites rated Yes or Strong Yes
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top Recommendations */}
      <TopRecommendations sites={displayedSites} />

      {/* Session Tabs and Sites Table */}
      <Tabs value={selectedSessionId} onValueChange={setSelectedSessionId}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Sites</h2>
          <TabsList>
            <TabsTrigger value="all">All Sessions</TabsTrigger>
            {project.sessions.map((session) => (
              <TabsTrigger key={session.id} value={session.id}>
                {session.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value={selectedSessionId} className="mt-4">
          <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
            <SitesTable sites={displayedSites} onSiteSelect={handleSiteSelect} />
            <ScoreDistributionChart sites={displayedSites} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
