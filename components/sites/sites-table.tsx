"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MapPin,
} from "lucide-react"

import { cn } from "@/lib/utils"
import type { Site } from "@/lib/types"
import { getScoreColor, RECOMMENDATION_CONFIG } from "@/lib/types"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

interface SitesTableProps {
  sites: Site[]
  onSiteSelect?: (site: Site) => void
}

type SortKey = "address" | "overallScore" | "visitedAt" | "recommendation"
type SortDirection = "asc" | "desc"

export function SitesTable({ sites, onSiteSelect }: SitesTableProps) {
  const [sortKey, setSortKey] = React.useState<SortKey>("overallScore")
  const [sortDirection, setSortDirection] = React.useState<SortDirection>("desc")

  const sortedSites = React.useMemo(() => {
    return [...sites].sort((a, b) => {
      let comparison = 0

      switch (sortKey) {
        case "address":
          comparison = a.address.localeCompare(b.address)
          break
        case "overallScore":
          comparison = a.overallScore - b.overallScore
          break
        case "visitedAt":
          comparison =
            new Date(a.visitedAt).getTime() - new Date(b.visitedAt).getTime()
          break
        case "recommendation":
          const recOrder = ["strong_yes", "yes", "maybe", "no", "strong_no"]
          comparison =
            recOrder.indexOf(a.recommendation) - recOrder.indexOf(b.recommendation)
          break
      }

      return sortDirection === "asc" ? comparison : -comparison
    })
  }, [sites, sortKey, sortDirection])

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortKey(key)
      setSortDirection("desc")
    }
  }

  const SortButton = ({
    column,
    children,
  }: {
    column: SortKey
    children: React.ReactNode
  }) => (
    <Button
      variant="ghost"
      size="sm"
      className="-ml-3 h-8 data-[state=open]:bg-accent"
      onClick={() => handleSort(column)}
    >
      {children}
      {sortKey === column ? (
        sortDirection === "asc" ? (
          <ChevronUp className="ml-1 size-3.5" />
        ) : (
          <ChevronDown className="ml-1 size-3.5" />
        )
      ) : (
        <ArrowUpDown className="ml-1 size-3.5 opacity-50" />
      )}
    </Button>
  )

  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-[300px]">
              <SortButton column="address">Site Location</SortButton>
            </TableHead>
            <TableHead className="w-[100px]">
              <SortButton column="overallScore">Score</SortButton>
            </TableHead>
            <TableHead className="hidden w-[120px] md:table-cell">
              <SortButton column="recommendation">Recommendation</SortButton>
            </TableHead>
            <TableHead className="hidden w-[180px] lg:table-cell">
              Score Breakdown
            </TableHead>
            <TableHead className="hidden w-[100px] sm:table-cell">
              <SortButton column="visitedAt">Visited</SortButton>
            </TableHead>
            <TableHead className="w-[50px]" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedSites.map((site) => {
            const recommendation = RECOMMENDATION_CONFIG[site.recommendation]
            return (
              <TableRow
                key={site.id}
                className="cursor-pointer"
                onClick={() => onSiteSelect?.(site)}
              >
                <TableCell>
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div>
                      <div className="font-medium">{site.address}</div>
                      <div className="text-sm text-muted-foreground">
                        {site.city}, {site.state}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div
                      className="size-8 rounded-full flex items-center justify-center text-sm font-bold text-white"
                      style={{ backgroundColor: getScoreColor(site.overallScore) }}
                    >
                      {Math.round(site.overallScore)}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <Badge
                    variant="secondary"
                    className={cn(
                      "font-medium",
                      recommendation.bgColor,
                      recommendation.color
                    )}
                  >
                    {recommendation.label}
                  </Badge>
                </TableCell>
                <TableCell className="hidden lg:table-cell">
                  <ScoreBreakdownMini scores={site.scores} />
                </TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">
                  {new Date(site.visitedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" className="size-8" asChild>
                    <Link href={`/dashboard/sites/${site.id}`}>
                      <ExternalLink className="size-4" />
                      <span className="sr-only">View site details</span>
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

function ScoreBreakdownMini({ scores }: { scores: Site["scores"] }) {
  const categories = ["traffic", "visibility", "access", "competition", "demographics", "realestate"] as const

  return (
    <div className="flex items-center gap-1">
      {categories.map((key) => {
        const value = scores[key]
        return (
          <div
            key={key}
            className="size-5 rounded text-[10px] font-medium flex items-center justify-center text-white"
            style={{ backgroundColor: getScoreColor(value) }}
            title={`${key}: ${value}`}
          >
            {value}
          </div>
        )
      })}
    </div>
  )
}
