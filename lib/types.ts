// FranchiseIQ Command - Type Definitions

export interface Project {
  id: string
  name: string
  brandName: string
  criteria: SiteCriteria
  sessions: Session[]
  createdAt: Date
  status: "active" | "completed" | "archived"
}

export interface SiteCriteria {
  minPopulation: number
  maxCompetitors: number
  minTrafficCount: number
  targetDemographics: string[]
  preferredZoning: string[]
}

export interface Session {
  id: string
  projectId: string
  name: string
  date: Date
  sites: Site[]
  status: "in_progress" | "completed"
}

export interface Site {
  id: string
  sessionId: string
  address: string
  city: string
  state: string
  coordinates: { lat: number; lng: number }
  overallScore: number
  scores: SiteScores
  agentFindings: AgentFinding[]
  transcript: TranscriptEntry[]
  recommendation: Recommendation
  photos: string[]
  visitedAt: Date
}

export interface SiteScores {
  traffic: number
  visibility: number
  access: number
  competition: number
  demographics: number
  realestate: number
}

export type ScoreCategory = keyof SiteScores

export const SCORE_CATEGORIES: { key: ScoreCategory; label: string; description: string }[] = [
  { key: "traffic", label: "Traffic", description: "Vehicle and pedestrian traffic patterns" },
  { key: "visibility", label: "Visibility", description: "Site visibility from main roads" },
  { key: "access", label: "Access", description: "Ease of ingress and egress" },
  { key: "competition", label: "Competition", description: "Nearby competitor presence" },
  { key: "demographics", label: "Demographics", description: "Target market population density" },
  { key: "realestate", label: "Real Estate", description: "Property condition and lease terms" },
]

export interface AgentFinding {
  id: string
  category: ScoreCategory
  title: string
  summary: string
  details: string
  sentiment: "positive" | "neutral" | "negative"
  citations: Citation[]
}

export interface Citation {
  id: string
  source: string
  excerpt: string
  timestamp?: number
}

export interface TranscriptEntry {
  id: string
  timestamp: number
  speaker: "user" | "agent"
  text: string
  agentType?: string
}

export type Recommendation = "strong_yes" | "yes" | "maybe" | "no" | "strong_no"

export const RECOMMENDATION_CONFIG: Record<
  Recommendation,
  { label: string; color: string; bgColor: string }
> = {
  strong_yes: { label: "Strong Yes", color: "text-green-700", bgColor: "bg-green-100" },
  yes: { label: "Yes", color: "text-green-600", bgColor: "bg-green-50" },
  maybe: { label: "Maybe", color: "text-yellow-600", bgColor: "bg-yellow-50" },
  no: { label: "No", color: "text-red-500", bgColor: "bg-red-50" },
  strong_no: { label: "Strong No", color: "text-red-700", bgColor: "bg-red-100" },
}

// Helper functions
export function getScoreColor(score: number): string {
  if (score >= 80) return "#43A047" // Green
  if (score >= 60) return "#FDD835" // Yellow
  if (score >= 40) return "#FB8C00" // Orange
  return "#E53935" // Red
}

export function getScoreLabel(score: number): string {
  if (score >= 80) return "Excellent"
  if (score >= 60) return "Good"
  if (score >= 40) return "Fair"
  return "Poor"
}

export function formatScore(score: number): string {
  return Math.round(score).toString()
}
