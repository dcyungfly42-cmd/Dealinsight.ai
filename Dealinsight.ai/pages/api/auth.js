/**
 * /api/auth.js
 * Thin wrapper around Supabase auth.
 * If Supabase is not configured, returns { enabled: false }.
 */
import { createClient } from '@supabase/supabase-js'

function getSupabase() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return null
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
}

export default async function handler(req, res) {
  const supabase = getSupabase()

  if (!supabase) {
    return res.status(200).json({ enabled: false, message: 'Supabase not configured' })
  }

  const { action, email, password } = req.body || {}

  try {
    if (action === 'signup') {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) return res.status(400).json({ error: error.message })
      return res.status(200).json({ user: data.user, message: 'Check your email to confirm signup.' })
    }

    if (action === 'login') {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) return res.status(400).json({ error: error.message })
      return res.status(200).json({ user: data.user, session: data.session })
    }

    return res.status(400).json({ error: 'Unknown action' })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
