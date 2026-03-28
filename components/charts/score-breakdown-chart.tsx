"use client"

import * as React from "react"
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts"

import { cn } from "@/lib/utils"
import type { SiteScores } from "@/lib/types"
import { getScoreColor, SCORE_CATEGORIES } from "@/lib/types"
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface ScoreBreakdownChartProps {
  scores: SiteScores
  className?: string
}

export function ScoreBreakdownChart({ scores, className }: ScoreBreakdownChartProps) {
  const chartData = React.useMemo(() => {
    return SCORE_CATEGORIES.map((cat) => ({
      category: cat.label,
      score: scores[cat.key],
      fullMark: 100,
    }))
  }, [scores])

  const chartConfig = {
    score: {
      label: "Score",
      color: "hsl(var(--chart-1))",
    },
  }

  return (
    <Card className={cn("", className)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Score Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="bar">
          <TabsList className="mb-4">
            <TabsTrigger value="bar">Bar Chart</TabsTrigger>
            <TabsTrigger value="radar">Radar Chart</TabsTrigger>
          </TabsList>

          <TabsContent value="bar">
            <ChartContainer config={chartConfig} className="h-[250px] w-full">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ left: 90, right: 20, top: 10, bottom: 10 }}
              >
                <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey="category"
                  tickLine={false}
                  axisLine={false}
                  width={85}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value) => (
                        <div className="flex items-center gap-2">
                          <div
                            className="size-3 rounded"
                            style={{ backgroundColor: getScoreColor(Number(value)) }}
                          />
                          <span className="font-mono font-bold">{value}/100</span>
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
          </TabsContent>

          <TabsContent value="radar">
            <ChartContainer config={chartConfig} className="h-[250px] w-full">
              <RadarChart data={chartData} cx="50%" cy="50%" outerRadius="70%">
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis
                  dataKey="category"
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fontSize: 10 }}
                  tickCount={5}
                />
                <Radar
                  name="Score"
                  dataKey="score"
                  stroke="hsl(var(--accent))"
                  fill="hsl(var(--accent))"
                  fillOpacity={0.3}
                  strokeWidth={2}
                />
                <Tooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value) => (
                        <span className="font-mono font-bold">{value}/100</span>
                      )}
                    />
                  }
                />
              </RadarChart>
            </ChartContainer>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
