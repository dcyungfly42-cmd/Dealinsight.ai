// ── Market data: 50 US states ────────────────────────────────────────────────
export const MARKETS = {
  CA:{psf:550,trend:'Appreciating',grade:'A',label:'California'},
  NY:{psf:480,trend:'Appreciating',grade:'A',label:'New York'},
  FL:{psf:280,trend:'Appreciating',grade:'B+',label:'Florida'},
  TX:{psf:200,trend:'Appreciating',grade:'B+',label:'Texas'},
  GA:{psf:185,trend:'Appreciating',grade:'B',label:'Georgia'},
  NC:{psf:195,trend:'Appreciating',grade:'B',label:'North Carolina'},
  SC:{psf:170,trend:'Stable',grade:'B',label:'South Carolina'},
  TN:{psf:195,trend:'Appreciating',grade:'B',label:'Tennessee'},
  OH:{psf:145,trend:'Stable',grade:'B-',label:'Ohio'},
  MI:{psf:140,trend:'Stable',grade:'B-',label:'Michigan'},
  IL:{psf:175,trend:'Stable',grade:'B-',label:'Illinois'},
  PA:{psf:160,trend:'Stable',grade:'B',label:'Pennsylvania'},
  AZ:{psf:235,trend:'Appreciating',grade:'B+',label:'Arizona'},
  NV:{psf:260,trend:'Appreciating',grade:'B',label:'Nevada'},
  CO:{psf:330,trend:'Appreciating',grade:'A-',label:'Colorado'},
  WA:{psf:370,trend:'Appreciating',grade:'A-',label:'Washington'},
  OR:{psf:310,trend:'Stable',grade:'B+',label:'Oregon'},
  VA:{psf:240,trend:'Appreciating',grade:'B+',label:'Virginia'},
  MD:{psf:255,trend:'Stable',grade:'B+',label:'Maryland'},
  NJ:{psf:290,trend:'Stable',grade:'B+',label:'New Jersey'},
  MO:{psf:135,trend:'Stable',grade:'C+',label:'Missouri'},
  IN:{psf:130,trend:'Stable',grade:'C+',label:'Indiana'},
  KY:{psf:130,trend:'Stable',grade:'C+',label:'Kentucky'},
  AL:{psf:125,trend:'Stable',grade:'C+',label:'Alabama'},
  MS:{psf:105,trend:'Declining',grade:'C',label:'Mississippi'},
  AR:{psf:110,trend:'Stable',grade:'C',label:'Arkansas'},
  LA:{psf:130,trend:'Stable',grade:'C+',label:'Louisiana'},
  OK:{psf:120,trend:'Stable',grade:'C',label:'Oklahoma'},
  KS:{psf:125,trend:'Stable',grade:'C+',label:'Kansas'},
  NE:{psf:150,trend:'Stable',grade:'B-',label:'Nebraska'},
  IA:{psf:140,trend:'Stable',grade:'B-',label:'Iowa'},
  MN:{psf:180,trend:'Stable',grade:'B',label:'Minnesota'},
  WI:{psf:165,trend:'Stable',grade:'B-',label:'Wisconsin'},
  CT:{psf:245,trend:'Appreciating',grade:'B+',label:'Connecticut'},
  MA:{psf:390,trend:'Appreciating',grade:'A-',label:'Massachusetts'},
  RI:{psf:285,trend:'Appreciating',grade:'B+',label:'Rhode Island'},
  NH:{psf:265,trend:'Appreciating',grade:'B+',label:'New Hampshire'},
  ME:{psf:240,trend:'Appreciating',grade:'B',label:'Maine'},
  VT:{psf:230,trend:'Stable',grade:'B',label:'Vermont'},
  DE:{psf:210,trend:'Stable',grade:'B',label:'Delaware'},
  WV:{psf:90,trend:'Declining',grade:'C-',label:'West Virginia'},
  MT:{psf:220,trend:'Appreciating',grade:'B',label:'Montana'},
  ID:{psf:245,trend:'Appreciating',grade:'B+',label:'Idaho'},
  UT:{psf:270,trend:'Appreciating',grade:'B+',label:'Utah'},
  WY:{psf:185,trend:'Stable',grade:'B-',label:'Wyoming'},
  SD:{psf:160,trend:'Stable',grade:'B-',label:'South Dakota'},
  ND:{psf:155,trend:'Stable',grade:'B-',label:'North Dakota'},
  NM:{psf:160,trend:'Stable',grade:'C+',label:'New Mexico'},
  HI:{psf:680,trend:'Stable',grade:'A',label:'Hawaii'},
  AK:{psf:200,trend:'Stable',grade:'B-',label:'Alaska'},
  DC:{psf:620,trend:'Stable',grade:'A',label:'Washington DC'},
}

export const CITY_BOOSTS = {
  'miami':1.4,'atlanta':1.1,'austin':1.25,'dallas':1.1,'houston':0.95,
  'nashville':1.15,'charlotte':1.1,'raleigh':1.15,'phoenix':1.05,
  'las vegas':1.0,'denver':1.1,'seattle':1.15,'portland':1.0,
  'chicago':0.9,'detroit':0.75,'cleveland':0.8,'baltimore':0.9,
  'philadelphia':1.0,'boston':1.2,'los angeles':1.2,
  'san francisco':1.5,'san diego':1.2,'sacramento':1.0,
  'memphis':0.85,'birmingham':0.85,'new orleans':0.95,'jacksonville':1.0,
  'tampa':1.15,'orlando':1.1,'fort lauderdale':1.2,
  'richmond':1.0,'norfolk':0.9,'columbus':0.95,'indianapolis':0.9,
  'louisville':0.9,'cincinnati':0.9,'kansas city':0.95,'st louis':0.85,
  'omaha':0.95,'minneapolis':1.05,'milwaukee':0.85,'boise':1.1,
  'salt lake':1.1,'albuquerque':0.9,'tucson':0.9,'el paso':0.8,
  'san antonio':0.95,'fort worth':1.0,
}

// ── Deterministic seeded random ──────────────────────────────────────────────
function strHash(s) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

function seededRand(seed, min, max) {
  const x = Math.sin(seed + 1) * 10000
  return min + (x - Math.floor(x)) * (max - min)
}

// ── Address parser ────────────────────────────────────────────────────────────
export function parseAddress(addr) {
  const upper = addr.toUpperCase()
  const stateMatch = upper.match(/\b([A-Z]{2})\b/)
  let state = stateMatch ? stateMatch[1] : 'TX'
  if (!MARKETS[state]) state = 'TX'

  const parts = addr.split(',').map(s => s.trim())
  let city = ''
  if (parts.length >= 2) city = parts[parts.length - 2].toLowerCase().replace(/\s+\w{2}\s*\d*$/, '').trim()

  return { state, city }
}

// ── Core deal analysis ────────────────────────────────────────────────────────
export function analyzeDeal(address) {
  const { state, city } = parseAddress(address)
  const market = MARKETS[state] || MARKETS['TX']
  const seed = strHash(address)

  // City multiplier
  let cityBoost = 1.0
  for (const [k, v] of Object.entries(CITY_BOOSTS)) {
    if (city.includes(k)) { cityBoost = v; break }
  }

  // Property characteristics (seeded = deterministic per address)
  const sqft   = Math.round(seededRand(seed,     950,  2800) / 50) * 50
  const beds   = Math.round(seededRand(seed + 1,   2,     5))
  const baths  = Math.round(seededRand(seed + 2,   1,     3) * 2) / 2
  const age    = Math.round(seededRand(seed + 3,   5,    60))

  // Repair classification
  const repairRoll = seededRand(seed + 4, 0, 1)
  let repairLevel, repairMultiplier, repairLabel
  if      (repairRoll < 0.3) { repairLevel = 'Light';    repairMultiplier = 0.06; repairLabel = 'Cosmetic fixes, paint, flooring' }
  else if (repairRoll < 0.7) { repairLevel = 'Moderate'; repairMultiplier = 0.13; repairLabel = 'Kitchen, bath, systems update' }
  else                        { repairLevel = 'Heavy';    repairMultiplier = 0.22; repairLabel = 'Full gut rehab required' }

  // ARV
  const psf        = market.psf * cityBoost * seededRand(seed + 5, 0.88, 1.12)
  const arv        = Math.round(psf * sqft / 1000) * 1000
  const repairCost = Math.round(arv * repairMultiplier / 500) * 500

  // The 70% rule
  const mao          = (arv * 0.70) - repairCost
  const profit       = arv - repairCost - mao
  const profitMargin = (profit / arv) * 100
  const roi          = mao > 0 ? (profit / mao) * 100 : 0

  // Deal score 0–100
  let score = 50
  if (mao > 0)                         score += 20
  if (profitMargin >= 25)              score += 15
  else if (profitMargin >= 18)         score += 8
  if (market.trend === 'Appreciating') score += 10
  if (market.trend === 'Declining')    score -= 15
  if (repairLevel  === 'Light')        score += 8
  if (repairLevel  === 'Heavy')        score -= 12
  if (cityBoost    >= 1.1)             score += 5
  if (cityBoost    <= 0.85)            score -= 8
  if (mao <= 0)                        score = Math.min(score, 20)
  score = Math.max(5, Math.min(97, Math.round(score)))

  const neighborhood = `${market.grade}-class, ${
    market.trend === 'Appreciating' ? 'growing' :
    market.trend === 'Declining'    ? 'softening' : 'stable'
  } market`

  const noteTemplates = [
    `${market.label} shows ${market.trend.toLowerCase()} prices with ${repairLevel.toLowerCase()} rehab needs. ${mao > 0 ? `At MAO of $${Math.round(mao).toLocaleString()}, solid upside exists.` : 'Negative MAO — acquisition risk is high at any reasonable price.'}`,
    `${repairLevel} repairs on a ${sqft.toLocaleString()} sqft home in ${market.label}. ${market.trend === 'Appreciating' ? 'Rising comps support a flip strategy.' : market.trend === 'Declining' ? 'Softening market warrants exit-strategy caution.' : 'Stable market — evaluate your exit carefully.'}`,
    `${beds}bd/${baths}ba layout in a ${market.grade}-rated market. ${mao > 0 ? `Spread of $${Math.round(profit).toLocaleString()} leaves room for negotiation and surprises.` : 'Numbers do not work at current ARV — negotiate hard or pass.'}`,
  ]
  const aiNotes = noteTemplates[strHash(address + state) % 3]

  return {
    address, arv, repairCost, repairLevel, repairLabel,
    mao, profit, profitMargin, roi, score,
    sqft, beds, baths, age, neighborhood,
    market, aiNotes, state, city, cityBoost,
    analyzedAt: new Date().toISOString(),
  }
}

// ── Mock comps (replaced by ATTOM when key is present) ───────────────────────
const STREETS = ['Maple Ave','Pine St','Cedar Blvd','Elm Dr','Oak Lane','Birch Rd','Willow Way','Magnolia Ct','Pecan St','Walnut Dr','Holly Ln','Sunset Blvd']

export function generateMockComps(arv, address) {
  const seed = strHash(address)
  return Array.from({ length: 4 }, (_, i) => {
    const variance = seededRand(seed + 10 + i, 0.85, 1.15)
    const price    = Math.round(arv * variance / 1000) * 1000
    const dist     = +(0.1 + seededRand(seed + 20 + i, 0, 1.8)).toFixed(1)
    const sqft     = Math.round(seededRand(seed + 30 + i, arv * 0.0035, arv * 0.012) / 50) * 50
    const st       = STREETS[Math.floor(seededRand(seed + 40 + i, 0, STREETS.length))]
    const num      = Math.floor(seededRand(seed + 50 + i, 100, 3000))
    const beds     = Math.max(1, Math.round(seededRand(seed + 60 + i, 2, 5)))
    return { addr: `${num} ${st}`, price, dist, sqft, beds, source: 'Estimated' }
  }).sort((a, b) => a.dist - b.dist)
}

// ── Formatting helpers ────────────────────────────────────────────────────────
export const fmt    = n => '$' + Math.round(n).toLocaleString()
export const fmtPct = n => Math.round(n) + '%'

export function dealVerdict(score) {
  if (score >= 70) return { label: 'Great Deal',          action: 'Pull The Trigger',       color: '#22c55e', cls: 'green' }
  if (score >= 45) return { label: 'Risky Deal',          action: 'Proceed With Caution',   color: '#eab308', cls: 'yellow' }
  return               { label: 'Bad Deal',             action: 'Walk Away',               color: '#ef4444', cls: 'red' }
}
