/**
 * /api/deals.js
 * Save and retrieve analyzed deals per user.
 * Requires Supabase. If not configured, returns { enabled: false }.
 */
import { createClient } from '@supabase/supabase-js'

function getSupabase(authHeader) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return null
  const token = authHeader?.replace('Bearer ', '')
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    token ? { global: { headers: { Authorization: `Bearer ${token}` } } } : {}
  )
}

export default async function handler(req, res) {
  const supabase = getSupabase(req.headers.authorization)

  if (!supabase) {
    return res.status(200).json({ enabled: false })
  }

  // GET — fetch saved deals for current user
  if (req.method === 'GET') {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return res.status(401).json({ error: 'Not authenticated' })

    const { data, error } = await supabase
      .from('deals')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) return res.status(400).json({ error: error.message })
    return res.status(200).json({ deals: data })
  }

  // POST — save a deal
  if (req.method === 'POST') {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return res.status(401).json({ error: 'Not authenticated' })

    const deal = req.body
    const { data, error } = await supabase
      .from('deals')
      .insert([{ ...deal, user_id: user.id }])
      .select()
      .single()

    if (error) return res.status(400).json({ error: error.message })
    return res.status(200).json({ deal: data })
  }

  // DELETE — remove a deal
  if (req.method === 'DELETE') {
    const { id } = req.query
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return res.status(401).json({ error: 'Not authenticated' })

    const { error } = await supabase
      .from('deals')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) return res.status(400).json({ error: error.message })
    return res.status(200).json({ success: true })
  }

  res.status(405).json({ error: 'Method not allowed' })
}
