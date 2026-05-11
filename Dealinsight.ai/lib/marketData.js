// Market data engine - price per sqft by state + city multipliers
export const MARKETS = {
  CA:{psf:550,trend:'Appreciating',grade:'A'},
  NY:{psf:480,trend:'Appreciating',grade:'A'},
  FL:{psf:280,trend:'Appreciating',grade:'B+'},
  TX:{psf:200,trend:'Appreciating',grade:'B+'},
  GA:{psf:185,trend:'Appreciating',grade:'B'},
  NC:{psf:195,trend:'Appreciating',grade:'B'},
  SC:{psf:170,trend:'Stable',grade:'B'},
  TN:{psf:195,trend:'Appreciating',grade:'B'},
  OH:{psf:145,trend:'Stable',grade:'B-'},
  MI:{psf:140,trend:'Stable',grade:'B-'},
  IL:{psf:175,trend:'Stable',grade:'B-'},
  PA:{psf:160,trend:'Stable',grade:'B'},
  AZ:{psf:235,trend:'Appreciating',grade:'B+'},
  NV:{psf:260,trend:'Appreciating',grade:'B'},
  CO:{psf:330,trend:'Appreciating',grade:'A-'},
  WA:{psf:370,trend:'Appreciating',grade:'A-'},
  VA:{psf:240,trend:'Appreciating',grade:'B+'},
  MD:{psf:255,trend:'Stable',grade:'B+'},
  NJ:{psf:290,trend:'Stable',grade:'B+'},
  MA:{psf:390,trend:'Appreciating',grade:'A-'},
  MO:{psf:135,trend:'Stable',grade:'C+'},
  IN:{psf:130,trend:'Stable',grade:'C+'},
  AL:{psf:125,trend:'Stable',grade:'C+'},
  MS:{psf:105,trend:'Declining',grade:'C'},
  LA:{psf:130,trend:'Stable',grade:'C+'},
  OK:{psf:120,trend:'Stable',grade:'C'},
  MN:{psf:180,trend:'Stable',grade:'B'},
  WI:{psf:165,trend:'Stable',grade:'B-'},
  CT:{psf:245,trend:'Appreciating',grade:'B+'},
  UT:{psf:270,trend:'Appreciating',grade:'B+'},
  ID:{psf:245,trend:'Appreciating',grade:'B+'},
  OR:{psf:310,trend:'Stable',grade:'B+'},
  KY:{psf:130,trend:'Stable',grade:'C+'},
  WV:{psf:90,trend:'Declining',grade:'C-'},
  DC:{psf:620,trend:'Stable',grade:'A'},
  HI:{psf:680,trend:'Stable',grade:'A'},
}

export const CITY_BOOST = {
  'miami':1.4,'atlanta':1.1,'austin':1.25,'dallas':1.1,'houston':0.95,
  'nashville':1.15,'charlotte':1.1,'raleigh':1.15,'phoenix':1.05,
  'denver':1.1,'seattle':1.15,'boston':1.2,'chicago':0.9,
  'detroit':0.75,'memphis':0.85,'tampa':1.15,'orlando':1.1,
  'jacksonville':1.0,'richmond':1.0,'columbus':0.95,'indianapolis':0.9,
  'louisville':0.9,'kansas city':0.95,'minneapolis':1.05,'boise':1.1,
  'salt lake':1.1,'las vegas':1.0,'san antonio':0.95,'el paso':0.8,
  'fort worth':1.0,'new orleans':0.95,'birmingham':0.85,
}

export function strHash(s) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

export function seededRand(seed, min, max) {
  const x = Math.sin(seed + 1) * 10000
  return min + (x - Math.floor(x)) * (max - min)
}

export function parseAddress(addr) {
  const upper = addr.toUpperCase()
  const stateMatch = upper.match(/\b([A-Z]{2})\s*\d{0,5}\s*$/)
  const state = stateMatch && MARKETS[stateMatch[1]] ? stateMatch[1] : 'TX'
  const parts = addr.split(',').map(s => s.trim())
  const city = parts.length >= 2 ? parts[parts.length - 2].toLowerCase().replace(/\s+\w{2}\s*\d*$/, '').trim() : ''
  return { state, city }
}

export function runDealEngine(address) {
  const { state, city } = parseAddress(address)
  const market = MARKETS[state] || MARKETS['TX']
  const seed = strHash(address)

  let cityBoost = 1.0
  for (const [k, v] of Object.entries(CITY_BOOST)) {
    if (city.includes(k)) { cityBoost = v; break }
  }

  const sqft = Math.round(seededRand(seed, 950, 2800) / 50) * 50
  const beds = Math.round(seededRand(seed + 1, 2, 5))
  const baths = Math.round(seededRand(seed + 2, 1, 3) * 2) / 2
  const age = Math.round(seededRand(seed + 3, 5, 60))

  const repairRoll = seededRand(seed + 4, 0, 1)
  let repairLevel, repairPct, repairDesc
  if (repairRoll < 0.3) { repairLevel = 'Light'; repairPct = 0.06; repairDesc = 'Cosmetic — paint, flooring, fixtures' }
  else if (repairRoll < 0.7) { repairLevel = 'Moderate'; repairPct = 0.13; repairDesc = 'Kitchen, bath, HVAC, systems' }
  else { repairLevel = 'Heavy'; repairPct = 0.22; repairDesc = 'Full gut rehab required' }

  const psf = market.psf * cityBoost * seededRand(seed + 5, 0.88, 1.12)
  const arv = Math.round(psf * sqft / 1000) * 1000
  const repairCost = Math.round(arv * repairPct / 500) * 500
  const mao = (arv * 0.70) - repairCost
  const profit = arv - repairCost - mao
  const profitMargin = (profit / arv) * 100
  const roi = mao > 0 ? (profit / mao) * 100 : 0

  let score = 50
  if (mao > 0) score += 20
  if (profitMargin >= 25) score += 15
  else if (profitMargin >= 18) score += 8
  if (market.trend === 'Appreciating') score += 10
  if (market.trend === 'Declining') score -= 15
  if (repairLevel === 'Light') score += 8
  if (repairLevel === 'Heavy') score -= 12
  if (cityBoost >= 1.1) score += 5
  if (cityBoost <= 0.85) score -= 8
  if (mao <= 0) score = Math.min(score, 20)
  score = Math.max(5, Math.min(97, Math.round(score)))

  const STREETS = ['Maple Ave','Pine St','Cedar Blvd','Elm Dr','Oak Lane','Birch Rd','Willow Way','Magnolia Ct','Pecan St','Walnut Dr']
  const comps = Array.from({ length: 4 }, (_, i) => {
    const price = Math.round(arv * seededRand(seed + 10 + i, 0.85, 1.15) / 1000) * 1000
    const dist = +(0.1 + seededRand(seed + 20 + i, 0, 1.8)).toFixed(1)
    const csqft = Math.round(seededRand(seed + 30 + i, sqft * 0.85, sqft * 1.15) / 50) * 50
    const st = STREETS[Math.floor(seededRand(seed + 40 + i, 0, STREETS.length))]
    const num = Math.floor(seededRand(seed + 50 + i, 100, 3000))
    return { addr: `${num} ${st}`, price, dist, sqft: csqft, beds: Math.max(1, Math.round(seededRand(seed + 60 + i, beds - 1, beds + 1))), source: 'Estimated' }
  }).sort((a, b) => a.dist - b.dist)

  const noteBank = [
    `${market.grade}-rated ${state} market trending ${market.trend.toLowerCase()}. ${repairLevel} rehab at ${Math.round(repairPct * 100)}% of ARV. ${mao > 0 ? `MAO of $${Math.round(mao).toLocaleString()} gives solid acquisition room.` : 'Negative MAO — numbers don\'t work at current ARV.'}`,
    `${repairLevel} repairs on ${sqft.toLocaleString()} sqft in ${state}. ${market.trend === 'Appreciating' ? 'Rising comps support a flip strategy.' : 'Evaluate exit strategy carefully in this market.'} ${mao > 0 ? `${Math.round(profitMargin)}% margin leaves buffer for overruns.` : 'Walk away or negotiate aggressively.'}`,
    `${beds}bd/${baths}ba in a ${market.grade} market. Year built ~${new Date().getFullYear() - age}. ${mao > 0 ? `Spread of $${Math.round(profit).toLocaleString()} is ${profitMargin >= 25 ? 'strong' : profitMargin >= 15 ? 'acceptable' : 'thin'}.` : 'Numbers negative — do not buy at this ARV.'}`,
  ]
  const notes = noteBank[strHash(address + state) % 3]

  return { address, arv, repairCost, repairLevel, repairDesc, mao, profit, profitMargin, roi, score, sqft, beds, baths, age, market, state, notes, comps, timestamp: new Date().toISOString() }
}
