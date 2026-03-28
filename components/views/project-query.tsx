"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Bot,
  CornerDownLeft,
  Lightbulb,
  MapPin,
  Send,
  Sparkles,
  User,
} from "lucide-react"

import { cn } from "@/lib/utils"
import type { Project, Site } from "@/lib/types"
import { getScoreColor, RECOMMENDATION_CONFIG } from "@/lib/types"
import { askProjectQuery } from "@/lib/backend-data"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  sites?: Site[]
  timestamp: Date
}

interface ProjectQueryProps {
  project: Project
  sites: Site[]
}

const SUGGESTED_PROMPTS = [
  "Which site has the best traffic score?",
  "Compare the top 3 sites by overall score",
  "What are the main concerns for the lowest scoring site?",
  "Summarize the demographics findings across all sites",
  "Which sites have competition issues?",
  "What's the average score across all categories?",
]

export function ProjectQuery({ project, sites }: ProjectQueryProps) {
  const [messages, setMessages] = React.useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Hello! I'm your FranchiseIQ analyst assistant. I can help you analyze the ${sites.length} sites in the "${project.name}" project. Ask me anything about site scores, comparisons, or specific findings.`,
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = React.useState("")
  const [isLoading, setIsLoading] = React.useState(false)
  const scrollRef = React.useRef<HTMLDivElement>(null)

  // Scroll to bottom when messages change
  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    const question = input.trim()
    setInput("")
    setIsLoading(true)

    try {
      const answer = await askProjectQuery(project.id, question)
      const response: Message = {
        id: Date.now().toString(),
        role: "assistant",
        content: answer,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, response])
    } finally {
      setIsLoading(false)
    }
  }

  const handlePromptClick = (prompt: string) => {
    setInput(prompt)
  }

  return (
    <div className="flex h-full flex-col">
      {/* Back Navigation */}
      <div className="shrink-0 pb-4">
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 size-4" />
            Back to Project Summary
          </Link>
        </Button>
      </div>

      {/* Header */}
      <div className="shrink-0 pb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="size-5 text-accent" />
          <h1 className="text-2xl font-bold">Project Query</h1>
        </div>
        <p className="text-muted-foreground">
          Ask questions about your sites and get AI-powered insights
        </p>
      </div>

      {/* Chat Area */}
      <Card className="flex flex-1 flex-col overflow-hidden">
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="space-y-4">
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="flex size-8 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <Bot className="size-4" />
                </div>
                <div className="rounded-lg rounded-tl-none bg-muted/50 px-4 py-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="size-2 animate-bounce rounded-full bg-accent" />
                    <div className="size-2 animate-bounce rounded-full bg-accent [animation-delay:0.2s]" />
                    <div className="size-2 animate-bounce rounded-full bg-accent [animation-delay:0.4s]" />
                    <span>Analyzing...</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Suggested Prompts */}
        {messages.length === 1 && (
          <div className="shrink-0 border-t px-4 py-3">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Lightbulb className="size-3" />
              Suggested questions
            </div>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <Button
                  key={prompt}
                  variant="outline"
                  size="sm"
                  className="h-auto whitespace-normal py-1.5 text-left text-xs"
                  onClick={() => handlePromptClick(prompt)}
                >
                  {prompt}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Input Area */}
        <form onSubmit={handleSubmit} className="shrink-0 border-t p-4">
          <div className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question about your sites..."
              className="min-h-[44px] max-h-[120px] resize-none"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  handleSubmit(e)
                }
              }}
            />
            <Button
              type="submit"
              size="icon"
              className="shrink-0"
              disabled={!input.trim() || isLoading}
            >
              <Send className="size-4" />
              <span className="sr-only">Send message</span>
            </Button>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Press <kbd className="rounded border bg-muted px-1 py-0.5">Enter</kbd> to send,{" "}
            <kbd className="rounded border bg-muted px-1 py-0.5">Shift+Enter</kbd> for new line
          </p>
        </form>
      </Card>
    </div>
  )
}

function MessageBubble({ message }: { message: Message }) {
  const isAssistant = message.role === "assistant"

  return (
    <div
      className={cn(
        "flex gap-3",
        isAssistant ? "items-start" : "items-start flex-row-reverse"
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full",
          isAssistant
            ? "bg-accent text-accent-foreground"
            : "bg-primary text-primary-foreground"
        )}
      >
        {isAssistant ? <Bot className="size-4" /> : <User className="size-4" />}
      </div>

      {/* Content */}
      <div
        className={cn(
          "flex-1 space-y-3",
          isAssistant ? "text-left" : "text-right"
        )}
      >
        <div
          className={cn(
            "inline-block rounded-lg px-4 py-3 text-sm",
            isAssistant
              ? "bg-muted/50 rounded-tl-none"
              : "bg-primary/10 rounded-tr-none"
          )}
        >
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>

        {/* Site Cards (for assistant responses) */}
        {message.sites && message.sites.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {message.sites.map((site) => (
              <SiteCard key={site.id} site={site} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function SiteCard({ site }: { site: Site }) {
  const recommendation = RECOMMENDATION_CONFIG[site.recommendation]

  return (
    <Link href={`/dashboard/sites/${site.id}`}>
      <Card className="w-[200px] cursor-pointer transition-shadow hover:shadow-md">
        <CardContent className="p-3">
          <div className="flex items-start gap-2">
            <div
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: getScoreColor(site.overallScore) }}
            >
              {Math.round(site.overallScore)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-xs font-medium">{site.address}</p>
              <p className="truncate text-xs text-muted-foreground">
                {site.city}, {site.state}
              </p>
            </div>
          </div>
          <Badge
            variant="secondary"
            className={cn(
              "mt-2 text-[10px]",
              recommendation.bgColor,
              recommendation.color
            )}
          >
            {recommendation.label}
          </Badge>
        </CardContent>
      </Card>
    </Link>
  )
}

// Mock response generator - simulates AI analysis
function generateMockResponse(query: string, sites: Site[]): Message {
  const lowerQuery = query.toLowerCase()
  let content = ""
  let includeSites: Site[] = []

  // Sort sites by score for easy reference
  const sortedByScore = [...sites].sort((a, b) => b.overallScore - a.overallScore)

  if (lowerQuery.includes("best") && lowerQuery.includes("traffic")) {
    const bestTraffic = [...sites].sort((a, b) => b.scores.traffic - a.scores.traffic)[0]
    content = `The site with the best traffic score is **${bestTraffic.address}** in ${bestTraffic.city}, with a traffic score of ${bestTraffic.scores.traffic}/100.\n\nThis location benefits from high daily vehicle counts and strong pedestrian activity, making it ideal for brand visibility.`
    includeSites = [bestTraffic]
  } else if (lowerQuery.includes("top") && (lowerQuery.includes("3") || lowerQuery.includes("three"))) {
    const top3 = sortedByScore.slice(0, 3)
    content = `Here are the top 3 sites by overall score:\n\n`
    top3.forEach((site, index) => {
      content += `${index + 1}. **${site.address}** (${site.city}) - Score: ${Math.round(site.overallScore)}\n`
    })
    content += `\nThe leading site outperforms the third-place site by ${Math.round(top3[0].overallScore - top3[2].overallScore)} points overall.`
    includeSites = top3
  } else if (lowerQuery.includes("lowest") || lowerQuery.includes("concerns")) {
    const lowest = sortedByScore[sortedByScore.length - 1]
    const weakCategories = Object.entries(lowest.scores)
      .sort(([, a], [, b]) => a - b)
      .slice(0, 2)
      .map(([key]) => key)
    content = `The lowest scoring site is **${lowest.address}** in ${lowest.city} with an overall score of ${Math.round(lowest.overallScore)}.\n\nMain areas of concern:\n- ${weakCategories[0].charAt(0).toUpperCase() + weakCategories[0].slice(1)}: ${lowest.scores[weakCategories[0] as keyof typeof lowest.scores]}/100\n- ${weakCategories[1].charAt(0).toUpperCase() + weakCategories[1].slice(1)}: ${lowest.scores[weakCategories[1] as keyof typeof lowest.scores]}/100\n\nI recommend reviewing these factors carefully before proceeding with this location.`
    includeSites = [lowest]
  } else if (lowerQuery.includes("demographics")) {
    const avgDemo = Math.round(sites.reduce((sum, s) => sum + s.scores.demographics, 0) / sites.length)
    const bestDemo = [...sites].sort((a, b) => b.scores.demographics - a.scores.demographics)[0]
    content = `Demographics Analysis Summary:\n\n- Average demographics score: ${avgDemo}/100\n- Best demographics: ${bestDemo.address} (${bestDemo.scores.demographics}/100)\n- Sites meeting criteria: ${sites.filter(s => s.scores.demographics >= 70).length} of ${sites.length}\n\nMost sites show favorable alignment with target demographics, particularly in trade areas with higher daytime population.`
    includeSites = [bestDemo]
  } else if (lowerQuery.includes("competition")) {
    const competitionIssues = sites.filter(s => s.scores.competition < 65)
    if (competitionIssues.length > 0) {
      content = `${competitionIssues.length} site(s) have notable competition concerns (score below 65):\n\n`
      competitionIssues.forEach(site => {
        content += `- **${site.address}** - Competition score: ${site.scores.competition}/100\n`
      })
      content += `\nThese locations face significant competitive pressure from nearby establishments. Consider differentiation strategies or alternative sites.`
      includeSites = competitionIssues
    } else {
      content = `Great news! All ${sites.length} sites have favorable competition scores (65+). The competitive landscape looks manageable across your evaluated locations.`
    }
  } else if (lowerQuery.includes("average") || lowerQuery.includes("summary")) {
    const avgOverall = Math.round(sites.reduce((sum, s) => sum + s.overallScore, 0) / sites.length)
    const avgTraffic = Math.round(sites.reduce((sum, s) => sum + s.scores.traffic, 0) / sites.length)
    const avgVisibility = Math.round(sites.reduce((sum, s) => sum + s.scores.visibility, 0) / sites.length)
    const avgAccess = Math.round(sites.reduce((sum, s) => sum + s.scores.access, 0) / sites.length)
    const avgCompetition = Math.round(sites.reduce((sum, s) => sum + s.scores.competition, 0) / sites.length)
    const avgDemographics = Math.round(sites.reduce((sum, s) => sum + s.scores.demographics, 0) / sites.length)
    const avgRealestate = Math.round(sites.reduce((sum, s) => sum + s.scores.realestate, 0) / sites.length)
    
    content = `Project Score Summary (${sites.length} sites):\n\n`
    content += `| Category | Average Score |\n`
    content += `|----------|---------------|\n`
    content += `| Overall | ${avgOverall}/100 |\n`
    content += `| Traffic | ${avgTraffic}/100 |\n`
    content += `| Visibility | ${avgVisibility}/100 |\n`
    content += `| Access | ${avgAccess}/100 |\n`
    content += `| Competition | ${avgCompetition}/100 |\n`
    content += `| Demographics | ${avgDemographics}/100 |\n`
    content += `| Real Estate | ${avgRealestate}/100 |\n`
    content += `\nYour strongest category is ${getStrongestCategory({ traffic: avgTraffic, visibility: avgVisibility, access: avgAccess, competition: avgCompetition, demographics: avgDemographics, realestate: avgRealestate })}.`
  } else {
    content = `I can help you analyze the ${sites.length} sites in this project. Try asking about:\n\n- Site scores and rankings\n- Category-specific analysis (traffic, visibility, competition, etc.)\n- Comparisons between sites\n- Recommendations and concerns\n\nWhat would you like to know?`
  }

  return {
    id: Date.now().toString(),
    role: "assistant",
    content,
    sites: includeSites,
    timestamp: new Date(),
  }
}

function getStrongestCategory(scores: Record<string, number>): string {
  const entries = Object.entries(scores)
  entries.sort(([, a], [, b]) => b - a)
  const [key] = entries[0]
  return key.charAt(0).toUpperCase() + key.slice(1)
}
