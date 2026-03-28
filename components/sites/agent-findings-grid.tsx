"use client"

import * as React from "react"
import {
  Car,
  Eye,
  Building2,
  Users,
  MapPinned,
  Store,
  ChevronDown,
  ExternalLink,
  Quote,
} from "lucide-react"

import { cn } from "@/lib/utils"
import type { AgentFinding, ScoreCategory } from "@/lib/types"
import { getScoreColor, SCORE_CATEGORIES } from "@/lib/types"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Button } from "@/components/ui/button"

const CATEGORY_ICONS: Record<ScoreCategory, React.ElementType> = {
  traffic: Car,
  visibility: Eye,
  access: MapPinned,
  competition: Store,
  demographics: Users,
  realestate: Building2,
}

interface AgentFindingsGridProps {
  findings: AgentFinding[]
  scores: Record<ScoreCategory, number>
  className?: string
}

export function AgentFindingsGrid({
  findings,
  scores,
  className,
}: AgentFindingsGridProps) {
  return (
    <div className={cn("grid gap-4 md:grid-cols-2 xl:grid-cols-3", className)}>
      {SCORE_CATEGORIES.map((category) => {
        const finding = findings.find((f) => f.category === category.key)
        const score = scores[category.key]

        return (
          <FindingCard
            key={category.key}
            category={category}
            finding={finding}
            score={score}
          />
        )
      })}
    </div>
  )
}

interface FindingCardProps {
  category: (typeof SCORE_CATEGORIES)[number]
  finding?: AgentFinding
  score: number
}

function FindingCard({ category, finding, score }: FindingCardProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const Icon = CATEGORY_ICONS[category.key]
  const scoreColor = getScoreColor(score)

  const sentimentColors = {
    positive: "bg-score-excellent/10 text-score-excellent border-score-excellent/30",
    neutral: "bg-score-fair/10 text-score-fair border-score-fair/30",
    negative: "bg-score-bad/10 text-score-bad border-score-bad/30",
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="flex size-8 items-center justify-center rounded-lg"
              style={{ backgroundColor: `${scoreColor}20` }}
            >
              <Icon className="size-4" style={{ color: scoreColor }} />
            </div>
            <div>
              <CardTitle className="text-sm font-medium">
                {category.label}
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                {category.description}
              </p>
            </div>
          </div>
          <div
            className="flex size-10 items-center justify-center rounded-full text-sm font-bold text-white"
            style={{ backgroundColor: scoreColor }}
          >
            {score}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {finding ? (
          <Collapsible open={isOpen} onOpenChange={setIsOpen}>
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-medium text-sm">{finding.title}</h4>
                <Badge
                  variant="outline"
                  className={cn(
                    "shrink-0 text-xs",
                    sentimentColors[finding.sentiment]
                  )}
                >
                  {finding.sentiment}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{finding.summary}</p>

              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="w-full justify-between">
                  <span className="text-xs">
                    {isOpen ? "Hide details" : "View details"}
                  </span>
                  <ChevronDown
                    className={cn(
                      "size-4 transition-transform",
                      isOpen && "rotate-180"
                    )}
                  />
                </Button>
              </CollapsibleTrigger>

              <CollapsibleContent className="space-y-3">
                <p className="text-sm text-muted-foreground border-l-2 border-muted pl-3">
                  {finding.details}
                </p>

                {finding.citations.length > 0 && (
                  <div className="space-y-2">
                    <h5 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Sources
                    </h5>
                    {finding.citations.map((citation) => (
                      <div
                        key={citation.id}
                        className="rounded-md bg-muted/50 p-2 text-xs"
                      >
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Quote className="size-3" />
                          <span className="font-medium">{citation.source}</span>
                          {citation.timestamp && (
                            <span className="text-muted-foreground/70">
                              at {formatTimestamp(citation.timestamp)}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 italic">{citation.excerpt}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CollapsibleContent>
            </div>
          </Collapsible>
        ) : (
          <p className="text-sm text-muted-foreground italic">
            No findings available for this category.
          </p>
        )}
      </CardContent>
    </Card>
  )
}

function formatTimestamp(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, "0")}`
}
