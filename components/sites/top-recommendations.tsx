"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, MapPin, ThumbsDown, ThumbsUp, TrendingUp } from "lucide-react"

import { cn } from "@/lib/utils"
import type { Site } from "@/lib/types"
import { getScoreColor, RECOMMENDATION_CONFIG, SCORE_CATEGORIES } from "@/lib/types"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface TopRecommendationsProps {
  sites: Site[]
  className?: string
}

export function TopRecommendations({ sites, className }: TopRecommendationsProps) {
  const sortedSites = React.useMemo(() => {
    return [...sites].sort((a, b) => b.overallScore - a.overallScore)
  }, [sites])

  const topSite = sortedSites[0]
  const bottomSite = sortedSites[sortedSites.length - 1]

  if (!topSite) return null

  return (
    <div className={cn("grid gap-4 md:grid-cols-2", className)}>
      {/* Top Pick */}
      <Card className="border-score-excellent/30 bg-score-excellent/5">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <ThumbsUp className="size-4 text-score-excellent" />
            <CardTitle className="text-base text-score-excellent">
              Top Pick
            </CardTitle>
          </div>
          <CardDescription>Highest scoring site in this project</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <SiteRecommendationCard site={topSite} variant="top" />
        </CardContent>
      </Card>

      {/* Needs Attention */}
      {bottomSite && bottomSite.id !== topSite.id && (
        <Card className="border-score-poor/30 bg-score-poor/5">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <ThumbsDown className="size-4 text-score-poor" />
              <CardTitle className="text-base text-score-poor">
                Needs Review
              </CardTitle>
            </div>
            <CardDescription>Lowest scoring site - review concerns</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <SiteRecommendationCard site={bottomSite} variant="bottom" />
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function SiteRecommendationCard({
  site,
  variant,
}: {
  site: Site
  variant: "top" | "bottom"
}) {
  const recommendation = RECOMMENDATION_CONFIG[site.recommendation]

  // Find best/worst scoring categories
  const sortedCategories = SCORE_CATEGORIES.map((cat) => ({
    ...cat,
    score: site.scores[cat.key],
  })).sort((a, b) => b.score - a.score)

  const highlights = variant === "top" 
    ? sortedCategories.slice(0, 2) 
    : sortedCategories.slice(-2).reverse()

  return (
    <div className="space-y-3">
      {/* Site Info */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <div>
            <div className="font-medium">{site.address}</div>
            <div className="text-sm text-muted-foreground">
              {site.city}, {site.state}
            </div>
          </div>
        </div>
        <div
          className="flex size-10 items-center justify-center rounded-full text-sm font-bold text-white"
          style={{ backgroundColor: getScoreColor(site.overallScore) }}
        >
          {Math.round(site.overallScore)}
        </div>
      </div>

      {/* Key Highlights */}
      <div className="space-y-1.5">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          {variant === "top" ? "Strengths" : "Concerns"}
        </div>
        {highlights.map((cat) => (
          <div key={cat.key} className="flex items-center justify-between text-sm">
            <span className="capitalize">{cat.label}</span>
            <Badge
              variant="secondary"
              className="font-mono"
              style={{
                backgroundColor: `${getScoreColor(cat.score)}20`,
                color: getScoreColor(cat.score),
              }}
            >
              {cat.score}
            </Badge>
          </div>
        ))}
      </div>

      {/* Action */}
      <Button variant="outline" size="sm" className="w-full" asChild>
        <Link href={`/dashboard/sites/${site.id}`}>
          View Full Analysis
          <ArrowRight className="ml-2 size-3.5" />
        </Link>
      </Button>
    </div>
  )
}
