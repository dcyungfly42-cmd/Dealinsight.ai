// POST /api/analyze
// Body: { address: string }
// Returns deal analysis. Uses ATTOM for real comps if API key set,
// falls back to rule-based engine.

import { runDealEngine } from '../../lib/marketData'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { address } = req.body
  if (!address || typeof address !== 'string' || address.trim().length < 5) {
    return res.status(400).json({ error: 'Valid address required' })
  }

  try {
    // Run local rule-based engine first (always works)
    const deal = runDealEngine(address.trim())

    // If ATTOM key exists, fetch real comps and override
    if (process.env.ATTOM_API_KEY) {
      try {
        const encoded = encodeURIComponent(address.trim())
        const attomRes = await fetch(
          `https://api.gateway.attomdata.com/propertyapi/v1.0.0/sale/snapshot?address=${encoded}&radius=1&pageSize=5`,
          {
            headers: {
              'apikey': process.env.ATTOM_API_KEY,
              'accept': 'application/json',
            },
          }
        )
        if (attomRes.ok) {
          const attomData = await attomRes.json()
          const sales = attomData?.property || []
          if (sales.length > 0) {
            deal.comps = sales.slice(0, 4).map(p => ({
              addr: p.address?.oneLine || 'Unknown',
              price: p.sale?.amount?.saleAmt || 0,
              dist: p.distance ? +p.distance.toFixed(1) : 0.5,
              sqft: p.building?.size?.universalsize || 0,
              beds: p.building?.rooms?.beds || 3,
              source: 'ATTOM MLS',
            }))
            deal.compsSource = 'ATTOM MLS'
          }
        }
      } catch (attomErr) {
        // ATTOM failed — silently use estimated comps
        console.error('ATTOM error:', attomErr.message)
      }
    }

    return res.status(200).json({ success: true, deal })
  } catch (err) {
    console.error('Analyze error:', err)
    return res.status(500).json({ error: 'Analysis failed', detail: err.message })
  }
}
