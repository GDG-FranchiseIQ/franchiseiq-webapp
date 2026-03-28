import type { AgentFinding, ScoreCategory } from "@/lib/types"

/**
 * Grounded narrative for demo UI: Mexican fast-food truck at ~6 MetroTech, $9k/mo rent cap.
 * Citations point at real NYC Open Data / City datasets (user should refresh counts via APIs).
 */
const PORTAL = "https://data.cityofnewyork.us"
const DATASET_311 = `311 Service Requests from 2010 to Present (${PORTAL})`
const DATASET_PED = `NYC DOT transportation / pedestrian counts (${PORTAL})`
const DATASET_DCA = `Legally Operating Businesses — DCA (${PORTAL})`
const DATASET_PLUTO = `Primary Land Use Tax Lot Output (MapPLUTO) (${PORTAL})`
const DATASET_ACS = "US Census ACS — data.census.gov (Downtown Brooklyn tracts)"

const metrotechCenter = { lat: 40.6942, lng: -73.9835 }

function id(s: string) {
  return `metrotech-${s}`
}

const byCategory: Record<ScoreCategory, AgentFinding> = {
  traffic: {
    id: id("traffic"),
    category: "traffic",
    title: "Strong weekday pedestrian demand",
    summary:
      "Downtown Brooklyn around MetroTech shows high foot traffic from NYU Tandon, office towers, and transit transfers—aligned with lunch and late-afternoon food service.",
    details:
      "For a Mexican fast-food truck, prioritize 11:30–2:00 and 5:00–7:30 windows. DOT open-data pedestrian volume studies and screenline counts in the Downtown Brooklyn core support treating this as a high-exposure corner versus a quiet residential block. Anchor the offer to 5–8 minute walking trade from Jay St–MetroTech and Lawrence St exits.",
    sentiment: "positive",
    citations: [
      {
        id: id("c1"),
        source: DATASET_PED,
        excerpt:
          "Use NYC DOT pedestrian volume / mobility datasets to compare this corridor to Brooklyn CB2 screenlines (query near coords 40.694, -73.984).",
      },
    ],
  },
  visibility: {
    id: id("visibility"),
    category: "visibility",
    title: "Corner visibility vs. fixed storefront",
    summary:
      "A truck depends on line-of-sight from sidewalks and crosswalks; MetroTech Plaza and adjacent arterials offer good approach visibility if you stage legally and keep height clearance on signage.",
    details:
      "Unlike inline retail, trucks compete on motion and queue visibility. MapPLUTO frontage classes and street width (DCP) help reason about setback and competing street furniture. Plan branded height-visible menu boards and avoid blind spots created by bus stops or construction sheds—check DOB sidewalk sheds on the same block.",
    sentiment: "positive",
    citations: [
      {
        id: id("c2"),
        source: DATASET_PLUTO,
        excerpt: "MapPLUTO (lot frontage, land use) — query BBLs adjacent to 6 MetroTech for corner vs mid-block context.",
      },
    ],
  },
  access: {
    id: id("access"),
    category: "access",
    title: "Curb access and loading realism",
    summary:
      "Ingress is governed by NYC curb rules, commercial loading windows, and peak-hour bus lanes—plan commissary restock and grey-water disposal away from peak pedestrian choke points.",
    details:
      "311 complaint types such as “Blocked Driveway” and “Illegal Parking” near this grid are a proxy for curb stress. Pair open-data 311 geo filters (radius ~150m of 40.694, -73.984) with on-site timing: avoid double-parking risk when office towers empty. For a truck, access is as much regulatory as physical.",
    sentiment: "neutral",
    citations: [
      {
        id: id("c3"),
        source: DATASET_311,
        excerpt:
          "Filter 311 requests near MetroTech for parking/noise/ sidewalk obstruction types to stress-test curb and neighbor friction.",
      },
    ],
  },
  competition: {
    id: id("competition"),
    category: "competition",
    title: "Dense quick-service and Latin-adjacent concepts",
    summary:
      "DCA active food establishment listings show substantial quick-service density in Downtown Brooklyn; differentiation on speed, halal/vegetarian tacos, or catering to office bulk orders matters.",
    details:
      "Pull a radius search on Legally Operating Businesses for categories containing restaurant, mobile food, or limited-service restaurant. Expect overlap with halal carts, national QSR, and local taquerias. Your $9k/month ceiling is far above typical truck fixed costs—use budget headroom for premium ingredients and compliance rather than a bidding war on static rent.",
    sentiment: "neutral",
    citations: [
      {
        id: id("c4"),
        source: DATASET_DCA,
        excerpt:
          "DCA Legally Operating Businesses — filter ZIP 11201 / radius 0.3mi of MetroTech for direct and substitute food competitors.",
      },
    ],
  },
  demographics: {
    id: id("demographics"),
    category: "demographics",
    title: "Office, student, and transit-heavy mix",
    summary:
      "The trade area skews younger and employed with high lunchtime population—not a sleepy residential pocket—supporting Mexican fast casual and bowl formats.",
    details:
      "Use ACS tract-level demographics (median age, BA+ share, lunch-time workplace population where available) for tracts covering MetroTech. Position menu price points for office workers seeking sub-$15 combos and students seeking value bundles.",
    sentiment: "positive",
    citations: [
      {
        id: id("c5"),
        source: DATASET_ACS,
        excerpt: "ACS 5-year (tract) for Downtown Brooklyn / Fort Greene adjacent tracts — income and age cohorts for daypart planning.",
      },
    ],
  },
  realestate: {
    id: id("realestate"),
    category: "realestate",
    title: "Budget vs. mobile-food economics",
    summary:
      "A $9,000/month all-in ceiling is generous for a truck model: prioritize permits, commissary, insurance, and spot fees rather than comparing to Class A storefront PSF.",
    details:
      "Open data does not publish a single “rent” for curbside mobile food; instead triangulate DCA mobile vendor compliance costs, commissary contracts, and any BID or private lot agreements. Versus storefront leases on Flatbush or Lawrence, your cap leaves margin for marketing and labor if violations stay low. Flag DOB / ECB violations on adjacent lots only if you later pivot to brick-and-mortar.",
    sentiment: "positive",
    citations: [
      {
        id: id("c6"),
        source: DATASET_DCA,
        excerpt: "Mobile Food Vending / food service establishment compliance — cross-check license category and borough restrictions on NYC Open Data portals.",
      },
    ],
  },
}

export function getMetroTechTruckDemoFindings(): AgentFinding[] {
  return [
    byCategory.traffic,
    byCategory.visibility,
    byCategory.access,
    byCategory.competition,
    byCategory.demographics,
    byCategory.realestate,
  ]
}

/** ~1.2 km radius of 6 MetroTech — demo narrative applies. */
export function isNearMetroTech(lat: number, lng: number, radiusKm = 2.0): boolean {
  const R = 6371
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(metrotechCenter.lat - lat)
  const dLng = toRad(metrotechCenter.lng - lng)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat)) * Math.cos(toRad(metrotechCenter.lat)) * Math.sin(dLng / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c <= radiusKm
}

export function mergeFindingsWithMetroTechDemo(
  mapped: AgentFinding[],
  lat: number,
  lng: number
): AgentFinding[] {
  if (!isNearMetroTech(lat, lng)) {
    return mapped
  }
  const have = new Set(mapped.map((f) => f.category))
  const extras = getMetroTechTruckDemoFindings().filter((f) => !have.has(f.category))
  return [...mapped, ...extras]
}
