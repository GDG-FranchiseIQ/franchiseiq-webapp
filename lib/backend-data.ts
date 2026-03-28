import type { AgentFinding, Project, Recommendation, ScoreCategory, Session, Site, TranscriptEntry } from "@/lib/types"
import { mockProjects } from "@/lib/mock-data"
import { mergeFindingsWithMetroTechDemo } from "@/lib/metrotech-truck-findings"

const useBackend = process.env.NEXT_PUBLIC_USE_BACKEND === "true"
const backendBaseUrl = process.env.NEXT_PUBLIC_BACKEND_BASE_URL || "http://localhost:8080"
const backendToken = process.env.NEXT_PUBLIC_BACKEND_AUTH_TOKEN || "dev-token"

type BackendProjectSummary = {
  project_id: string
  user_id: string
  name: string
  objective: string
  created_at: string
  status: "active" | "closed"
  site_count: number
}

type BackendProjectDetail = {
  project: BackendProjectSummary
  sessions: Array<{
    session_id: string
    project_id: string
    created_at: string
    status: "active" | "closed" | "suspended"
    site_count: number
  }>
  sites: Array<{
    site_id: string
    session_id: string
    sequence_num: number
    address: string | null
    lat: number
    lng: number
    status: "active" | "locked"
    composite_score: number
    traffic_score: number
    risk_score: number
    competition_score: number
    confidence: number
  }>
}

type BackendSiteDetail = {
  site: BackendProjectDetail["sites"][number]
  findings: Array<{
    agent_name: string
    finding_text: string
    score_delta: number
    source_citations: Array<{ dataset_name: string; source_ref: string }>
    timestamp: string
  }>
  transcript: Array<{
    turn_id: string
    speaker: "user" | "ai"
    text: string
    timestamp: string
    mode: "narration" | "query"
  }>
}

function authHeaders() {
  return { Authorization: `Bearer ${backendToken}` }
}

function scoreToRecommendation(score: number): Recommendation {
  if (score >= 85) return "strong_yes"
  if (score >= 70) return "yes"
  if (score >= 55) return "maybe"
  if (score >= 40) return "no"
  return "strong_no"
}

function mapSiteSummaryToSite(summary: BackendProjectDetail["sites"][number]): Site {
  const overall = summary.composite_score
  const traffic10 = summary.traffic_score
  const competition10 = summary.competition_score
  const risk10 = summary.risk_score
  const visibility = Math.round((summary.confidence || 0.6) * 100)
  const access = Math.round(((traffic10 + competition10) / 2) * 10)
  const demographics = Math.round(traffic10 * 9.5)
  // risk_score is operational risk, not storefront rent; keep lease economics readable for trucks.
  const realestate = Math.min(94, Math.round(72 + traffic10 * 2 + (10 - risk10) * 1.5))
  return {
    id: summary.site_id,
    sessionId: summary.session_id,
    address: summary.address || `Site ${summary.sequence_num}`,
    city: "New York",
    state: "NY",
    coordinates: { lat: summary.lat, lng: summary.lng },
    overallScore: overall,
    scores: {
      traffic: Math.round(traffic10 * 10),
      visibility,
      access,
      competition: Math.round(competition10 * 10),
      demographics,
      realestate,
    },
    agentFindings: [],
    transcript: [],
    recommendation: scoreToRecommendation(overall),
    photos: [],
    visitedAt: new Date(),
  }
}

function categoryForAgentName(agentName: string): ScoreCategory {
  const n = agentName.toLowerCase()
  if (n.includes("predict")) return "demographics"
  return "traffic"
}

function mapFindings(input: BackendSiteDetail["findings"]): AgentFinding[] {
  return input.map((finding) => ({
    id: `${finding.agent_name}-${finding.timestamp}`,
    category: categoryForAgentName(finding.agent_name),
    title: finding.agent_name.replace(/_/g, " "),
    summary: finding.finding_text,
    details: finding.finding_text,
    sentiment: finding.score_delta >= 0 ? "positive" : "negative",
    citations: finding.source_citations.map((citation, idx) => ({
      id: `${finding.agent_name}-${idx}`,
      source: citation.dataset_name,
      excerpt: citation.source_ref,
    })),
  }))
}

function mapTranscript(input: BackendSiteDetail["transcript"]): TranscriptEntry[] {
  return input.map((row) => ({
    id: row.turn_id,
    speaker: row.speaker === "ai" ? "agent" : "user",
    text: row.text,
    timestamp: Math.floor(new Date(row.timestamp).getTime() / 1000),
    agentType: row.mode,
  }))
}

function mapProject(detail: BackendProjectDetail): Project {
  const sessionsById = new Map<string, Session>()
  for (const session of detail.sessions) {
    sessionsById.set(session.session_id, {
      id: session.session_id,
      projectId: session.project_id,
      name: `Session ${session.session_id.slice(-4)}`,
      date: new Date(session.created_at),
      sites: [],
      status: session.status === "active" ? "in_progress" : "completed",
    })
  }
  for (const site of detail.sites) {
    const target = sessionsById.get(site.session_id)
    if (target) {
      target.sites.push(mapSiteSummaryToSite(site))
    }
  }
  return {
    id: detail.project.project_id,
    name: detail.project.name,
    brandName: "FranchiseIQ",
    criteria: {
      minPopulation: 0,
      maxCompetitors: 0,
      minTrafficCount: 0,
      targetDemographics: [],
      preferredZoning: [],
    },
    sessions: Array.from(sessionsById.values()),
    createdAt: new Date(detail.project.created_at),
    status: detail.project.status === "active" ? "active" : "completed",
  }
}

export async function getProjects(): Promise<Project[]> {
  if (!useBackend) return mockProjects
  const projectsRes = await fetch(`${backendBaseUrl}/api/v1/projects`, {
    headers: authHeaders(),
    cache: "no-store",
  })
  if (!projectsRes.ok) {
    console.error(`Backend project list failed: ${projectsRes.status}`)
    return []
  }
  const projects = (await projectsRes.json()) as BackendProjectSummary[]
  const details = await Promise.all(
    projects.map(async (project) => {
      const detailRes = await fetch(`${backendBaseUrl}/api/v1/projects/${project.project_id}`, {
        headers: authHeaders(),
        cache: "no-store",
      })
      if (!detailRes.ok) return null
      return (await detailRes.json()) as BackendProjectDetail
    })
  )
  const mapped = details.filter((item): item is BackendProjectDetail => Boolean(item)).map(mapProject)
  if (mapped.length === 0) {
    console.error("Backend returned no mappable projects.")
  }
  return mapped
}

export async function getProjectById(projectId: string): Promise<Project | undefined> {
  const projects = await getProjects()
  return projects.find((project) => project.id === projectId)
}

export async function getAllSitesForProject(projectId: string): Promise<Site[]> {
  const project = await getProjectById(projectId)
  return project ? project.sessions.flatMap((session) => session.sites) : []
}

export async function getSiteById(siteId: string): Promise<Site | undefined> {
  if (!useBackend) {
    const all = mockProjects.flatMap((project) => project.sessions.flatMap((session) => session.sites))
    return all.find((site) => site.id === siteId)
  }

  const projects = await getProjects()
  for (const project of projects) {
    for (const session of project.sessions) {
      const candidate = session.sites.find((site) => site.id === siteId)
      if (!candidate) continue
      const detailRes = await fetch(
        `${backendBaseUrl}/api/v1/projects/${project.id}/sessions/${session.id}/sites/${siteId}`,
        { headers: authHeaders(), cache: "no-store" }
      )
      if (!detailRes.ok) return candidate
      const detail = (await detailRes.json()) as BackendSiteDetail
      const mapped = mapFindings(detail.findings)
      const withDemo = mergeFindingsWithMetroTechDemo(
        mapped,
        candidate.coordinates.lat,
        candidate.coordinates.lng
      )
      return {
        ...candidate,
        agentFindings: withDemo,
        transcript: mapTranscript(detail.transcript),
      }
    }
  }
  return undefined
}

export async function askProjectQuery(projectId: string, question: string): Promise<string> {
  if (!useBackend) {
    return `Mock mode: query received for project ${projectId}: ${question}`
  }
  const res = await fetch(`${backendBaseUrl}/api/v1/query`, {
    method: "POST",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ project_id: projectId, question }),
  })
  if (!res.ok) return "Unable to process query at the moment."
  const payload = (await res.json()) as { answer: string }
  return payload.answer
}
