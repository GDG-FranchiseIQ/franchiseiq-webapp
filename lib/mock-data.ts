import type { Project, Session, Site, AgentFinding, TranscriptEntry } from "./types"

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substring(2, 11)

// Mock Agent Findings Generator
function generateAgentFindings(siteId: string, scores: Site["scores"]): AgentFinding[] {
  const findings: AgentFinding[] = [
    {
      id: generateId(),
      category: "traffic",
      title: scores.traffic >= 70 ? "High Traffic Volume" : "Moderate Traffic Flow",
      summary:
        scores.traffic >= 70
          ? "This location sees significant daily vehicle and pedestrian traffic, ideal for brand visibility."
          : "Traffic levels are moderate with room for growth through marketing efforts.",
      details:
        "Based on traffic count data from the city DOT and on-site observations, this location experiences peak traffic during lunch hours (11am-1pm) and evening rush (5pm-7pm). Weekend traffic is approximately 60% of weekday volume.",
      sentiment: scores.traffic >= 70 ? "positive" : "neutral",
      citations: [
        {
          id: generateId(),
          source: "City DOT Traffic Study 2025",
          excerpt: "Average daily traffic count: 15,000 vehicles",
        },
        {
          id: generateId(),
          source: "Field Observation",
          excerpt: "Observed consistent foot traffic from nearby office buildings",
          timestamp: 45,
        },
      ],
    },
    {
      id: generateId(),
      category: "visibility",
      title: scores.visibility >= 70 ? "Excellent Street Presence" : "Limited Visibility",
      summary:
        scores.visibility >= 70
          ? "The site offers outstanding visibility from the main road with clear sightlines."
          : "Visibility is partially obstructed; signage placement will be critical.",
      details:
        "Site visibility was assessed from multiple approach angles. Primary signage opportunities exist on the north and east facades. Building height and setback allow for prominent signage visible from 500+ feet.",
      sentiment: scores.visibility >= 70 ? "positive" : "negative",
      citations: [
        {
          id: generateId(),
          source: "Site Visit Photos",
          excerpt: "Clear view from intersection 300ft away",
          timestamp: 120,
        },
      ],
    },
    {
      id: generateId(),
      category: "access",
      title: scores.access >= 70 ? "Convenient Access Points" : "Access Challenges",
      summary:
        scores.access >= 70
          ? "Multiple entry points and easy parking access support customer convenience."
          : "Limited ingress options may require traffic improvements.",
      details:
        "The property features 2 access points: one from the main arterial and one from the side street. Right-in/right-out access is available from both directions. Parking lot circulation allows for drive-through queue management.",
      sentiment: scores.access >= 70 ? "positive" : "neutral",
      citations: [
        {
          id: generateId(),
          source: "Site Plan Analysis",
          excerpt: "Dual access points with 24ft drive aisles",
        },
      ],
    },
    {
      id: generateId(),
      category: "competition",
      title: scores.competition >= 70 ? "Favorable Competitive Landscape" : "Competitive Market",
      summary:
        scores.competition >= 70
          ? "Limited direct competition within a 1-mile radius creates opportunity."
          : "Several competitors are present; differentiation strategy recommended.",
      details:
        "Competitive analysis identified 3 QSR competitors within 1 mile, but no direct brand competitors within 2 miles. The nearest similar concept is 2.5 miles away, suggesting an underserved market.",
      sentiment: scores.competition >= 70 ? "positive" : "negative",
      citations: [
        {
          id: generateId(),
          source: "Competitive Mapping",
          excerpt: "Nearest direct competitor: 2.5 miles",
        },
        {
          id: generateId(),
          source: "Market Research",
          excerpt: "Trade area shows 15% below average QSR density",
        },
      ],
    },
    {
      id: generateId(),
      category: "demographics",
      title: scores.demographics >= 70 ? "Strong Target Demographics" : "Mixed Demographics",
      summary:
        scores.demographics >= 70
          ? "Population density and income levels align well with target customer profile."
          : "Demographics show potential but may require targeted marketing.",
      details:
        "The 3-mile trade area contains 45,000 households with median income of $72,000. 35% of population is in the 25-44 age range, matching the brand's core demographic. Daytime population increases 40% due to nearby employment centers.",
      sentiment: scores.demographics >= 70 ? "positive" : "neutral",
      citations: [
        {
          id: generateId(),
          source: "Census Data 2025",
          excerpt: "3-mile population: 125,000 residents",
        },
        {
          id: generateId(),
          source: "ESRI Demographics",
          excerpt: "Target demographic index: 118",
        },
      ],
    },
    {
      id: generateId(),
      category: "realestate",
      title: scores.realestate >= 70 ? "Favorable Lease Terms" : "Real Estate Considerations",
      summary:
        scores.realestate >= 70
          ? "Property condition is excellent with competitive lease rates."
          : "Building requires some improvements; negotiate tenant allowances.",
      details:
        "The property is a 2,800 SF end-cap space in a well-maintained shopping center. NNN lease rate of $28/SF is competitive for the market. Landlord is offering 3 months free rent and $50/SF TI allowance for a 10-year term.",
      sentiment: scores.realestate >= 70 ? "positive" : "neutral",
      citations: [
        {
          id: generateId(),
          source: "LOI Terms",
          excerpt: "$28/SF NNN with 3% annual increases",
        },
      ],
    },
  ]

  return findings
}

// Mock Transcript Generator
function generateTranscript(siteId: string): TranscriptEntry[] {
  return [
    {
      id: generateId(),
      timestamp: 0,
      speaker: "agent",
      text: "Good morning! I'm your FranchiseIQ site analyst. I see we're visiting the location on Oak Street today. Let me start gathering data on traffic patterns.",
      agentType: "traffic",
    },
    {
      id: generateId(),
      timestamp: 15,
      speaker: "user",
      text: "Yes, this is the second location we're evaluating this week. The landlord mentioned high traffic here.",
    },
    {
      id: generateId(),
      timestamp: 30,
      speaker: "agent",
      text: "I'm pulling traffic count data from the city DOT. Initial readings show approximately 15,000 vehicles per day on this corridor. That's 20% above the minimum threshold for this brand.",
      agentType: "traffic",
    },
    {
      id: generateId(),
      timestamp: 60,
      speaker: "agent",
      text: "Now assessing visibility. The site has good frontage on the main road. I can see clear sightlines from both directions of approach.",
      agentType: "visibility",
    },
    {
      id: generateId(),
      timestamp: 90,
      speaker: "user",
      text: "What about the competition nearby? I noticed a few fast food places on the way here.",
    },
    {
      id: generateId(),
      timestamp: 105,
      speaker: "agent",
      text: "Good observation. I'm mapping competitors within a 2-mile radius. I've identified 3 QSR locations, but importantly, no direct brand competitors. The nearest similar concept is 2.5 miles away.",
      agentType: "competition",
    },
    {
      id: generateId(),
      timestamp: 150,
      speaker: "agent",
      text: "Demographics look favorable. The 3-mile trade area has 125,000 residents with a median household income of $72,000. This aligns well with the target customer profile.",
      agentType: "demographics",
    },
    {
      id: generateId(),
      timestamp: 180,
      speaker: "user",
      text: "How does the parking situation look? I want to make sure we have enough spaces for peak hours.",
    },
    {
      id: generateId(),
      timestamp: 195,
      speaker: "agent",
      text: "The property has 45 dedicated parking spaces with an additional 120 shared spaces in the shopping center. Based on the brand's typical peak hour requirements, this should be sufficient with 30% buffer capacity.",
      agentType: "access",
    },
    {
      id: generateId(),
      timestamp: 240,
      speaker: "agent",
      text: "I've completed my initial assessment. Overall, this site scores well across most categories. Would you like me to generate a detailed report?",
      agentType: "summary",
    },
  ]
}

// Calculate overall score from individual scores
function calculateOverallScore(scores: Site["scores"]): number {
  const weights = {
    traffic: 0.2,
    visibility: 0.15,
    access: 0.15,
    competition: 0.2,
    demographics: 0.2,
    realestate: 0.1,
  }

  return Object.entries(scores).reduce((total, [key, value]) => {
    return total + value * weights[key as keyof typeof weights]
  }, 0)
}

// Determine recommendation based on score
function getRecommendation(score: number): Site["recommendation"] {
  if (score >= 85) return "strong_yes"
  if (score >= 70) return "yes"
  if (score >= 55) return "maybe"
  if (score >= 40) return "no"
  return "strong_no"
}

// Create mock sites
function createSite(
  sessionId: string,
  address: string,
  city: string,
  state: string,
  lat: number,
  lng: number,
  scores: Site["scores"],
  visitedAt: Date
): Site {
  const id = generateId()
  const overallScore = calculateOverallScore(scores)

  return {
    id,
    sessionId,
    address,
    city,
    state,
    coordinates: { lat, lng },
    overallScore,
    scores,
    agentFindings: generateAgentFindings(id, scores),
    transcript: generateTranscript(id),
    recommendation: getRecommendation(overallScore),
    photos: [],
    visitedAt,
  }
}

// Session 1 Sites - Austin Metro
const session1Sites: Site[] = [
  createSite(
    "session-1",
    "4521 Oak Street",
    "Austin",
    "TX",
    30.2672,
    -97.7431,
    { traffic: 85, visibility: 78, access: 82, competition: 75, demographics: 88, realestate: 72 },
    new Date("2026-03-15T10:30:00")
  ),
  createSite(
    "session-1",
    "789 Commerce Blvd",
    "Round Rock",
    "TX",
    30.5083,
    -97.6789,
    { traffic: 72, visibility: 85, access: 68, competition: 82, demographics: 76, realestate: 80 },
    new Date("2026-03-15T14:00:00")
  ),
  createSite(
    "session-1",
    "1200 Market Center Dr",
    "Cedar Park",
    "TX",
    30.505,
    -97.82,
    { traffic: 68, visibility: 72, access: 75, competition: 65, demographics: 70, realestate: 78 },
    new Date("2026-03-15T16:30:00")
  ),
  createSite(
    "session-1",
    "3300 Research Pkwy",
    "Austin",
    "TX",
    30.3944,
    -97.7279,
    { traffic: 55, visibility: 60, access: 58, competition: 45, demographics: 62, realestate: 55 },
    new Date("2026-03-16T09:00:00")
  ),
]

// Session 2 Sites - Dallas Metro
const session2Sites: Site[] = [
  createSite(
    "session-2",
    "5600 Preston Road",
    "Dallas",
    "TX",
    32.9127,
    -96.8036,
    { traffic: 92, visibility: 88, access: 85, competition: 70, demographics: 95, realestate: 68 },
    new Date("2026-03-20T11:00:00")
  ),
  createSite(
    "session-2",
    "2100 Legacy Dr",
    "Plano",
    "TX",
    33.0198,
    -96.6989,
    { traffic: 78, visibility: 82, access: 88, competition: 72, demographics: 85, realestate: 75 },
    new Date("2026-03-20T14:30:00")
  ),
  createSite(
    "session-2",
    "4400 Main Street",
    "Frisco",
    "TX",
    33.1507,
    -96.8236,
    { traffic: 82, visibility: 75, access: 78, competition: 80, demographics: 82, realestate: 85 },
    new Date("2026-03-21T10:00:00")
  ),
]

// Session 3 Sites - Houston Metro
const session3Sites: Site[] = [
  createSite(
    "session-3",
    "8900 Westheimer Rd",
    "Houston",
    "TX",
    29.7395,
    -95.4775,
    { traffic: 88, visibility: 80, access: 72, competition: 55, demographics: 78, realestate: 70 },
    new Date("2026-03-25T09:30:00")
  ),
  createSite(
    "session-3",
    "1500 Memorial Dr",
    "Houston",
    "TX",
    29.7632,
    -95.4176,
    { traffic: 75, visibility: 70, access: 80, competition: 68, demographics: 82, realestate: 72 },
    new Date("2026-03-25T13:00:00")
  ),
]

// Create sessions
const sessions: Session[] = [
  {
    id: "session-1",
    projectId: "project-1",
    name: "Austin Metro Tour",
    date: new Date("2026-03-15"),
    sites: session1Sites,
    status: "completed",
  },
  {
    id: "session-2",
    projectId: "project-1",
    name: "Dallas Metro Tour",
    date: new Date("2026-03-20"),
    sites: session2Sites,
    status: "completed",
  },
  {
    id: "session-3",
    projectId: "project-1",
    name: "Houston Metro Tour",
    date: new Date("2026-03-25"),
    sites: session3Sites,
    status: "in_progress",
  },
]

// Project 2 Sessions
const project2Session1Sites: Site[] = [
  createSite(
    "session-4",
    "700 Peachtree St",
    "Atlanta",
    "GA",
    33.7673,
    -84.3868,
    { traffic: 90, visibility: 85, access: 78, competition: 72, demographics: 88, realestate: 82 },
    new Date("2026-03-10T10:00:00")
  ),
  createSite(
    "session-4",
    "1200 Ponce de Leon Ave",
    "Atlanta",
    "GA",
    33.7744,
    -84.3646,
    { traffic: 78, visibility: 72, access: 85, competition: 80, demographics: 75, realestate: 78 },
    new Date("2026-03-10T14:00:00")
  ),
]

const project2Sessions: Session[] = [
  {
    id: "session-4",
    projectId: "project-2",
    name: "Atlanta Central",
    date: new Date("2026-03-10"),
    sites: project2Session1Sites,
    status: "completed",
  },
]

// Create projects
export const mockProjects: Project[] = [
  {
    id: "project-1",
    name: "Texas Expansion 2026",
    brandName: "Crispy Chicken Co.",
    criteria: {
      minPopulation: 50000,
      maxCompetitors: 5,
      minTrafficCount: 10000,
      targetDemographics: ["Families", "Young Professionals"],
      preferredZoning: ["Commercial", "Mixed-Use"],
    },
    sessions: sessions,
    createdAt: new Date("2026-02-01"),
    status: "active",
  },
  {
    id: "project-2",
    name: "Southeast Growth",
    brandName: "Crispy Chicken Co.",
    criteria: {
      minPopulation: 75000,
      maxCompetitors: 4,
      minTrafficCount: 12000,
      targetDemographics: ["Urban Professionals", "Students"],
      preferredZoning: ["Commercial", "Urban Core"],
    },
    sessions: project2Sessions,
    createdAt: new Date("2026-03-01"),
    status: "active",
  },
]

// Helper functions for data access
export function getProjectById(id: string): Project | undefined {
  return mockProjects.find((p) => p.id === id)
}

export function getSessionById(id: string): Session | undefined {
  for (const project of mockProjects) {
    const session = project.sessions.find((s) => s.id === id)
    if (session) return session
  }
  return undefined
}

export function getSiteById(id: string): Site | undefined {
  for (const project of mockProjects) {
    for (const session of project.sessions) {
      const site = session.sites.find((s) => s.id === id)
      if (site) return site
    }
  }
  return undefined
}

export function getAllSitesForProject(projectId: string): Site[] {
  const project = getProjectById(projectId)
  if (!project) return []
  return project.sessions.flatMap((s) => s.sites)
}

export function getTopSitesForProject(projectId: string, limit = 3): Site[] {
  return getAllSitesForProject(projectId)
    .sort((a, b) => b.overallScore - a.overallScore)
    .slice(0, limit)
}
