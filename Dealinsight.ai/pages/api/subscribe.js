// POST /api/subscribe
// Adds email to waitlist. Saves to Supabase subscribers table.
// Body: { email: string }

import { createClient } from '@supabase/supabase-js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { email } = req.body
  if (!email || !email.includes('@')) return res.status(400).json({ error: 'Valid email required' })

  // Save to Supabase if configured
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY) {
    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.SUPABASE_SERVICE_KEY
      )
      await supabase.from('subscribers').upsert({ email, created_at: new Date().toISOString() })
    } catch (e) {
      console.error('Supabase subscribe error:', e.message)
    }
  }

  // Send welcome email via Resend if configured
  if (process.env.RESEND_API_KEY) {
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'DealInsight.ai <hello@dealinsight.ai>',
          to: email,
          subject: "You're in — welcome to DealInsight.ai 🎯",
          html: `<h2>Welcome to DealInsight.ai!</h2>
            <p>You're on the early access list. We'll email you as soon as new features drop.</p>
            <p>In the meantime, start analyzing deals free at your app URL.</p>
            <p>— The DealInsight.ai Team</p>`,
        }),
      })
    } catch (e) {
      console.error('Resend error:', e.message)
    }
  }

  return res.status(200).json({ success: true })
}
