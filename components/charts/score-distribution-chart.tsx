"use client"

import * as React from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts"

import { cn } from "@/lib/utils"
import type { Site } from "@/lib/types"
import { getScoreColor } from "@/lib/types"
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface ScoreDistributionChartProps {
  sites: Site[]
  className?: string
}

export function ScoreDistributionChart({ sites, className }: ScoreDistributionChartProps) {
  const chartData = React.useMemo(() => {
    return sites
      .map((site) => ({
        name: site.address.split(" ").slice(0, 2).join(" "),
        fullAddress: site.address,
        score: Math.round(site.overallScore),
        city: site.city,
      }))
      .sort((a, b) => b.score - a.score)
  }, [sites])

  const chartConfig = {
    score: {
      label: "Overall Score",
    },
  }

  return (
    <Card className={cn("", className)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Score Distribution</CardTitle>
        <CardDescription>
          Overall scores for all {sites.length} sites
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[200px] w-full">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ left: 80, right: 20, top: 10, bottom: 10 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} />
            <YAxis
              type="category"
              dataKey="name"
              tickLine={false}
              axisLine={false}
              width={75}
              tick={{ fontSize: 12 }}
            />
            <Tooltip
              content={
                <ChartTooltipContent
                  formatter={(value, name, item) => (
                    <div className="flex flex-col gap-1">
                      <div className="font-medium">{item.payload.fullAddress}</div>
                      <div className="text-muted-foreground">{item.payload.city}</div>
                      <div className="flex items-center gap-2 pt-1">
                        <div
                          className="size-3 rounded"
                          style={{ backgroundColor: getScoreColor(Number(value)) }}
                        />
                        <span className="font-mono font-bold">{value}</span>
                      </div>
                    </div>
                  )}
                />
              }
            />
            <Bar dataKey="score" radius={[0, 4, 4, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getScoreColor(entry.score)} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
