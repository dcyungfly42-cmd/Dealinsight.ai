/**
 * /api/comps.js
 * Proxies ATTOM Data API requests server-side so the API key stays secret.
 * Falls back to null if ATTOM_API_KEY is not set.
 *
 * Usage: GET /api/comps?address=123+Oak+St+Atlanta+GA
 */
export default async function handler(req, res) {
  const { address } = req.query

  if (!address) {
    return res.status(400).json({ error: 'address param required' })
  }

  // ── No key → tell client to use mock data ────────────────────────────────
  if (!process.env.ATTOM_API_KEY) {
    return res.status(200).json({ source: 'mock', comps: null })
  }

  try {
    const encoded = encodeURIComponent(address)

    // ATTOM: sales history / comparable sales endpoint
    const attomRes = await fetch(
      `https://api.gateway.attomdata.com/propertyapi/v1.0.0/sale/snapshot?address=${encoded}&radius=1&pageSize=5`,
      {
        headers: {
          'apikey': process.env.ATTOM_API_KEY,
          'Accept': 'application/json',
        },
      }
    )

    if (!attomRes.ok) {
      const errText = await attomRes.text()
      console.error('ATTOM error:', attomRes.status, errText)
      return res.status(200).json({ source: 'mock', comps: null, attomError: attomRes.status })
    }

    const data = await attomRes.json()
    const properties = data?.property || []

    // Normalise ATTOM response into our comp shape
    const comps = properties
      .filter(p => p?.sale?.amount?.saleAmt)
      .map(p => ({
        addr:   `${p.address?.line1 || 'Unknown'}`,
        price:  p.sale.amount.saleAmt,
        dist:   p.distance ? +p.distance.toFixed(1) : null,
        sqft:   p.building?.size?.universalSize || null,
        beds:   p.building?.rooms?.beds || null,
        source: 'ATTOM MLS',
        saleDate: p.sale?.salesDate || null,
      }))
      .slice(0, 5)

    return res.status(200).json({ source: 'attom', comps })

  } catch (err) {
    console.error('ATTOM fetch failed:', err.message)
    return res.status(200).json({ source: 'mock', comps: null })
  }
}
