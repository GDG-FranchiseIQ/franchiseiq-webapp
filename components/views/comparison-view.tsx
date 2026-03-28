"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowUpDown,
  Check,
  MapPin,
  Minus,
  Trophy,
} from "lucide-react"

import { cn } from "@/lib/utils"
import type { Site, ScoreCategory } from "@/lib/types"
import {
  getScoreColor,
  SCORE_CATEGORIES,
  RECOMMENDATION_CONFIG,
} from "@/lib/types"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

interface ComparisonViewProps {
  sites: Site[]
}

export function ComparisonView({ sites }: ComparisonViewProps) {
  const [selectedSiteIds, setSelectedSiteIds] = React.useState<string[]>([
    sites[0]?.id || "",
    sites[1]?.id || "",
  ])

  const selectedSites = React.useMemo(() => {
    return selectedSiteIds
      .map((id) => sites.find((s) => s.id === id))
      .filter(Boolean) as Site[]
  }, [sites, selectedSiteIds])

  const handleSiteChange = (index: number, siteId: string) => {
    setSelectedSiteIds((prev) => {
      const updated = [...prev]
      updated[index] = siteId
      return updated
    })
  }

  // Determine winner for each category
  const categoryWinners = React.useMemo(() => {
    if (selectedSites.length < 2) return {}

    const winners: Record<ScoreCategory | "overall", string | null> = {
      traffic: null,
      visibility: null,
      access: null,
      competition: null,
      demographics: null,
      realestate: null,
      overall: null,
    }

    // Check each category
    for (const cat of SCORE_CATEGORIES) {
      const scores = selectedSites.map((s) => ({ id: s.id, score: s.scores[cat.key] }))
      const max = Math.max(...scores.map((s) => s.score))
      const min = Math.min(...scores.map((s) => s.score))
      if (max > min) {
        winners[cat.key] = scores.find((s) => s.score === max)?.id || null
      }
    }

    // Overall winner
    const overallScores = selectedSites.map((s) => ({ id: s.id, score: s.overallScore }))
    const maxOverall = Math.max(...overallScores.map((s) => s.score))
    const minOverall = Math.min(...overallScores.map((s) => s.score))
    if (maxOverall > minOverall) {
      winners.overall = overallScores.find((s) => s.score === maxOverall)?.id || null
    }

    return winners
  }, [selectedSites])

  return (
    <div className="space-y-6">
      {/* Back Navigation */}
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link href="/dashboard">
          <ArrowLeft className="mr-2 size-4" />
          Back to Project Summary
        </Link>
      </Button>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Compare Sites</h1>
        <p className="text-muted-foreground">
          Select two or more sites to compare their scores side-by-side
        </p>
      </div>

      {/* Site Selectors */}
      <div className="flex flex-wrap gap-4">
        {[0, 1].map((index) => (
          <div key={index} className="min-w-[200px]">
            <label className="mb-1.5 block text-sm font-medium">
              Site {index + 1}
            </label>
            <Select
              value={selectedSiteIds[index]}
              onValueChange={(value) => handleSiteChange(index, value)}
            >
              <SelectTrigger className="w-[250px]">
                <SelectValue placeholder="Select a site" />
              </SelectTrigger>
              <SelectContent>
                {sites.map((site) => (
                  <SelectItem
                    key={site.id}
                    value={site.id}
                    disabled={
                      selectedSiteIds.includes(site.id) &&
                      selectedSiteIds[index] !== site.id
                    }
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="size-4 rounded-full text-[10px] font-bold text-white flex items-center justify-center"
                        style={{ backgroundColor: getScoreColor(site.overallScore) }}
                      >
                        {Math.round(site.overallScore)}
                      </div>
                      <span className="truncate">{site.address}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}
      </div>

      {/* Comparison Cards */}
      {selectedSites.length >= 2 && (
        <div className="grid gap-6 lg:grid-cols-2">
          {selectedSites.map((site, index) => (
            <ComparisonCard
              key={site.id}
              site={site}
              isWinner={categoryWinners.overall === site.id}
              categoryWinners={categoryWinners}
              otherSite={selectedSites[index === 0 ? 1 : 0]}
            />
          ))}
        </div>
      )}

      {/* Detailed Comparison Table */}
      {selectedSites.length >= 2 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Score Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {/* Overall Score Row */}
              <ComparisonRow
                label="Overall Score"
                scores={selectedSites.map((s) => s.overallScore)}
                sites={selectedSites}
                winnerId={categoryWinners.overall}
                isOverall
              />
              <Separator />
              {/* Category Rows */}
              {SCORE_CATEGORIES.map((cat) => (
                <ComparisonRow
                  key={cat.key}
                  label={cat.label}
                  scores={selectedSites.map((s) => s.scores[cat.key])}
                  sites={selectedSites}
                  winnerId={categoryWinners[cat.key]}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

interface ComparisonCardProps {
  site: Site
  isWinner: boolean
  categoryWinners: Record<string, string | null>
  otherSite: Site
}

function ComparisonCard({
  site,
  isWinner,
  categoryWinners,
  otherSite,
}: ComparisonCardProps) {
  const recommendation = RECOMMENDATION_CONFIG[site.recommendation]
  const winsCount = Object.values(categoryWinners).filter(
    (id) => id === site.id
  ).length

  return (
    <Card
      className={cn(
        "relative overflow-hidden",
        isWinner && "ring-2 ring-score-excellent"
      )}
    >
      {isWinner && (
        <div className="absolute right-0 top-0 rounded-bl-lg bg-score-excellent px-2 py-1">
          <div className="flex items-center gap-1 text-xs font-medium text-white">
            <Trophy className="size-3" />
            Top Pick
          </div>
        </div>
      )}
      <CardHeader className="pb-2">
        <div className="flex items-start gap-3">
          <div
            className="flex size-14 items-center justify-center rounded-full text-xl font-bold text-white"
            style={{ backgroundColor: getScoreColor(site.overallScore) }}
          >
            {Math.round(site.overallScore)}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-muted-foreground" />
              <CardTitle className="text-base">{site.address}</CardTitle>
            </div>
            <p className="text-sm text-muted-foreground">
              {site.city}, {site.state}
            </p>
            <Badge
              variant="secondary"
              className={cn(
                "mt-1 text-xs",
                recommendation.bgColor,
                recommendation.color
              )}
            >
              {recommendation.label}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-sm text-muted-foreground">
          Wins <span className="font-medium text-foreground">{winsCount}</span> of{" "}
          {SCORE_CATEGORIES.length + 1} categories
        </div>

        {/* Score bars with delta */}
        <div className="space-y-2">
          {SCORE_CATEGORIES.map((cat) => {
            const score = site.scores[cat.key]
            const otherScore = otherSite.scores[cat.key]
            const delta = score - otherScore
            const isWinning = categoryWinners[cat.key] === site.id

            return (
              <div key={cat.key} className="flex items-center gap-2">
                <span className="w-24 text-xs text-muted-foreground">
                  {cat.label}
                </span>
                <div className="h-2 flex-1 rounded-full bg-muted">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${score}%`,
                      backgroundColor: getScoreColor(score),
                    }}
                  />
                </div>
                <span
                  className="w-8 text-right text-xs font-medium tabular-nums"
                  style={{ color: getScoreColor(score) }}
                >
                  {score}
                </span>
                <div
                  className={cn(
                    "w-12 text-right text-xs font-medium tabular-nums",
                    delta > 0
                      ? "text-score-excellent"
                      : delta < 0
                      ? "text-score-bad"
                      : "text-muted-foreground"
                  )}
                >
                  {delta > 0 ? `+${delta}` : delta === 0 ? "-" : delta}
                </div>
                {isWinning && <Check className="size-3 text-score-excellent" />}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

interface ComparisonRowProps {
  label: string
  scores: number[]
  sites: Site[]
  winnerId: string | null
  isOverall?: boolean
}

function ComparisonRow({
  label,
  scores,
  sites,
  winnerId,
  isOverall,
}: ComparisonRowProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-4",
        isOverall && "py-2 bg-muted/30 -mx-6 px-6 rounded-lg"
      )}
    >
      <span
        className={cn(
          "w-28 text-sm",
          isOverall ? "font-semibold" : "text-muted-foreground"
        )}
      >
        {label}
      </span>
      <div className="flex flex-1 items-center justify-around">
        {scores.map((score, index) => {
          const isWinner = winnerId === sites[index].id
          return (
            <div
              key={sites[index].id}
              className={cn(
                "flex items-center gap-2 rounded-lg px-4 py-2",
                isWinner && "bg-score-excellent/10"
              )}
            >
              <div
                className={cn(
                  "flex items-center justify-center rounded-full font-bold text-white",
                  isOverall ? "size-10 text-base" : "size-8 text-sm"
                )}
                style={{ backgroundColor: getScoreColor(score) }}
              >
                {Math.round(score)}
              </div>
              {isWinner && <Trophy className="size-4 text-score-excellent" />}
            </div>
          )
        })}
      </div>
      {/* Delta */}
      <div className="w-16 text-right">
        {scores.length === 2 && (
          <span
            className={cn(
              "text-sm font-medium tabular-nums",
              scores[0] > scores[1]
                ? "text-score-excellent"
                : scores[0] < scores[1]
                ? "text-score-bad"
                : "text-muted-foreground"
            )}
          >
            {scores[0] - scores[1] > 0
              ? `+${Math.round(scores[0] - scores[1])}`
              : scores[0] - scores[1] === 0
              ? "="
              : Math.round(scores[0] - scores[1])}
          </span>
        )}
      </div>
    </div>
  )
}
