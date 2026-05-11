// POST /api/save-deal
// Saves a deal to Supabase for logged-in users
// Body: { deal: object, userId: string }

import { createClient } from '@supabase/supabase-js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
    return res.status(200).json({ saved: false, reason: 'Supabase not configured' })
  }

  const { deal, userId } = req.body
  if (!deal || !userId) return res.status(400).json({ error: 'deal and userId required' })

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
  )

  const { data, error } = await supabase
    .from('deals')
    .insert({
      user_id: userId,
      address: deal.address,
      arv: deal.arv,
      repair_cost: deal.repairCost,
      mao: deal.mao,
      profit: deal.profit,
      profit_margin: deal.profitMargin,
      score: deal.score,
      repair_level: deal.repairLevel,
      sqft: deal.sqft,
      beds: deal.beds,
      baths: deal.baths,
      state: deal.state,
      notes: deal.notes,
      comps: deal.comps,
      created_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })
  return res.status(200).json({ saved: true, id: data.id })
}
