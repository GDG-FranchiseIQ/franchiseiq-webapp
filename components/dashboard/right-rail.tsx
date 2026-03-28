"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeftRight, Download, MessageSquare } from "lucide-react"

import { cn } from "@/lib/utils"
import type { Site } from "@/lib/types"
import { getScoreColor, getScoreLabel, RECOMMENDATION_CONFIG } from "@/lib/types"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

interface RightRailProps {
  selectedSite?: Site
  projectId: string
}

export function RightRail({ selectedSite, projectId }: RightRailProps) {
  return (
    <aside className="hidden w-80 shrink-0 border-l bg-card lg:block">
      <div className="flex h-full flex-col">
        {/* Score Meter */}
        <div className="border-b p-4">
          <ScoreMeter site={selectedSite} />
        </div>

        {/* Quick Actions */}
        <div className="flex-1 p-4">
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">
            Quick Actions
          </h3>
          <div className="flex flex-col gap-2">
            <Button variant="outline" className="justify-start" asChild>
              <Link href={`/dashboard/compare?project=${projectId}`}>
                <ArrowLeftRight className="mr-2 size-4" />
                Compare Sites
              </Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <Link href={`/dashboard/query?project=${projectId}`}>
                <MessageSquare className="mr-2 size-4" />
                Query Project
              </Link>
            </Button>
            <Button variant="outline" className="justify-start" disabled>
              <Download className="mr-2 size-4" />
              Export Report
            </Button>
          </div>

          {selectedSite && (
            <>
              <Separator className="my-4" />
              <SiteQuickInfo site={selectedSite} />
            </>
          )}
        </div>
      </div>
    </aside>
  )
}

function ScoreMeter({ site }: { site?: Site }) {
  const score = site?.overallScore ?? 0
  const scoreColor = getScoreColor(score)
  const scoreLabel = getScoreLabel(score)
  const recommendation = site?.recommendation
    ? RECOMMENDATION_CONFIG[site.recommendation]
    : null

  // Calculate stroke dash for circular progress
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const progress = (score / 100) * circumference
  const offset = circumference - progress

  return (
    <Card className="border-0 bg-transparent shadow-none">
      <CardHeader className="pb-2 pt-0 px-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {site ? "Site Score" : "Select a Site"}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0">
        <div className="flex flex-col items-center">
          {/* Circular Score Gauge */}
          <div className="relative size-32">
            <svg className="size-full -rotate-90" viewBox="0 0 120 120">
              {/* Background circle */}
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-muted/30"
              />
              {/* Progress circle */}
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={site ? scoreColor : "currentColor"}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={site ? offset : circumference}
                className={cn(
                  "transition-all duration-500 ease-out",
                  !site && "text-muted/30"
                )}
              />
            </svg>
            {/* Score text in center */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                className="text-3xl font-bold tabular-nums"
                style={{ color: site ? scoreColor : undefined }}
              >
                {site ? Math.round(score) : "--"}
              </span>
              <span className="text-xs text-muted-foreground">
                {site ? scoreLabel : "No site"}
              </span>
            </div>
          </div>

          {/* Recommendation Badge */}
          {recommendation && (
            <div
              className={cn(
                "mt-3 rounded-full px-3 py-1 text-xs font-medium",
                recommendation.bgColor,
                recommendation.color
              )}
            >
              {recommendation.label}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function SiteQuickInfo({ site }: { site: Site }) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-muted-foreground">Site Info</h3>
      <div className="space-y-2 text-sm">
        <div>
          <span className="text-muted-foreground">Address</span>
          <p className="font-medium">{site.address}</p>
        </div>
        <div>
          <span className="text-muted-foreground">Location</span>
          <p className="font-medium">
            {site.city}, {site.state}
          </p>
        </div>
        <div>
          <span className="text-muted-foreground">Visited</span>
          <p className="font-medium">
            {new Date(site.visitedAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>
      </div>

      {/* Mini Score Breakdown */}
      <div className="space-y-2 pt-2">
        <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Score Breakdown
        </h4>
        {Object.entries(site.scores).map(([key, value]) => (
          <div key={key} className="flex items-center gap-2">
            <span className="w-24 text-xs capitalize text-muted-foreground">
              {key}
            </span>
            <div className="h-1.5 flex-1 rounded-full bg-muted">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${value}%`,
                  backgroundColor: getScoreColor(value),
                }}
              />
            </div>
            <span
              className="w-6 text-right text-xs font-medium tabular-nums"
              style={{ color: getScoreColor(value) }}
            >
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
