"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, MapPin, Calendar, Clock } from "lucide-react"

import { cn } from "@/lib/utils"
import type { Site } from "@/lib/types"
import { getScoreColor, getScoreLabel, RECOMMENDATION_CONFIG } from "@/lib/types"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AgentFindingsGrid } from "@/components/sites/agent-findings-grid"
import { TranscriptPanel } from "@/components/sites/transcript-panel"
import { ScoreBreakdownChart } from "@/components/charts/score-breakdown-chart"

interface SiteDetailProps {
  site: Site
}

export function SiteDetail({ site }: SiteDetailProps) {
  const recommendation = RECOMMENDATION_CONFIG[site.recommendation]
  const scoreColor = getScoreColor(site.overallScore)
  const scoreLabel = getScoreLabel(site.overallScore)

  return (
    <div className="space-y-6">
      {/* Back Navigation */}
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link href="/dashboard">
          <ArrowLeft className="mr-2 size-4" />
          Back to Project Summary
        </Link>
      </Button>

      {/* Site Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <MapPin className="size-5 text-muted-foreground" />
            <h1 className="text-2xl font-bold">{site.address}</h1>
          </div>
          <p className="text-muted-foreground">
            {site.city}, {site.state}
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Calendar className="size-4" />
              <span>
                Visited{" "}
                {new Date(site.visitedAt).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Score Badge */}
        <div className="flex items-center gap-4">
          <Badge
            variant="secondary"
            className={cn(
              "px-3 py-1 text-sm font-medium",
              recommendation.bgColor,
              recommendation.color
            )}
          >
            {recommendation.label}
          </Badge>
          <div className="flex flex-col items-center">
            <div
              className="flex size-16 items-center justify-center rounded-full text-2xl font-bold text-white"
              style={{ backgroundColor: scoreColor }}
            >
              {Math.round(site.overallScore)}
            </div>
            <span className="mt-1 text-xs text-muted-foreground">{scoreLabel}</span>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        {/* Left Column - Findings */}
        <div className="space-y-6">
          <div>
            <h2 className="mb-4 text-lg font-semibold">Agent Findings</h2>
            <AgentFindingsGrid
              findings={site.agentFindings}
              scores={site.scores}
            />
          </div>
        </div>

        {/* Right Column - Score Chart & Transcript */}
        <div className="space-y-6">
          <ScoreBreakdownChart scores={site.scores} />
          <TranscriptPanel transcript={site.transcript} />
        </div>
      </div>
    </div>
  )
}
