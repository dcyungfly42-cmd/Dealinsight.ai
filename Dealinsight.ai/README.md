# 🎯 DealInsight.ai

Real estate deal analyzer for wholesalers and investors.  
Instant ARV · Repair cost · MAO calculator · Deal scoring · PDF export

---

## 🚀 Deploy in 15 minutes (free)

### Step 1 — Get the code on GitHub

1. Go to [github.com](https://github.com) → **New repository** → name it `dealinsight-ai`
2. Download this project as a ZIP, unzip it
3. In the folder, run:
```bash
git init
git add .
git commit -m "Initial DealInsight.ai commit"
git remote add origin https://github.com/YOUR_USERNAME/dealinsight-ai.git
git push -u origin main
```

---

### Step 2 — Deploy to Vercel (free)

1. Go to [vercel.com](https://vercel.com) → **Sign up free** (use your GitHub account)
2. Click **"Add New Project"** → Import your `dealinsight-ai` repo
3. Click **Deploy** — it will build and give you a live URL like `dealinsight-ai.vercel.app`

That's it. Your app is live. ✅

---

### Step 3 — Add ATTOM real MLS data (free tier, optional)

1. Go to [api.developer.attomdata.com](https://api.developer.attomdata.com)
2. Click **"Get API Key"** → sign up free (100 calls/day on sandbox)
3. Copy your API key
4. In Vercel dashboard → your project → **Settings → Environment Variables**
5. Add: `ATTOM_API_KEY` = your key
6. Redeploy (Settings → Deployments → Redeploy)

The app will now show real MLS comps instead of estimates. ✅

---

### Step 4 — Add user accounts with Supabase (free tier, optional)

1. Go to [supabase.com](https://supabase.com) → **New project** (free tier)
2. Go to **SQL Editor** → paste the contents of `supabase-setup.sql` → **Run**
3. Go to **Settings → API** → copy:
   - `Project URL`
   - `anon public` key
   - `service_role secret` key
4. In Vercel → Environment Variables, add:
   - `NEXT_PUBLIC_SUPABASE_URL` = your project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon key
   - `SUPABASE_SERVICE_KEY` = service role key
5. Redeploy

Users can now sign up, log in, and save deals. ✅

---

### Step 5 — Add email capture with Resend (free 3,000/mo, optional)

1. Go to [resend.com](https://resend.com) → sign up free
2. Create an API key
3. In Vercel → Environment Variables, add:
   - `RESEND_API_KEY` = your key
4. Update the `from` address in `pages/api/subscribe.js` to your domain

New subscribers will get a welcome email automatically. ✅

---

## 📁 Project Structure

```
dealinsight-ai/
├── pages/
│   ├── index.js          ← Main analyzer app
│   ├── landing.js        ← Marketing landing page (/landing)
│   ├── _app.js
│   ├── _document.js
│   └── api/
│       ├── analyze.js    ← Deal analysis (+ ATTOM comps)
│       ├── save-deal.js  ← Save to Supabase
│       └── subscribe.js  ← Email capture
├── lib/
│   ├── marketData.js     ← Rule-based deal engine (50 US markets)
│   └── supabase.js       ← Supabase client
├── styles/
│   └── globals.css
├── supabase-setup.sql    ← Run once in Supabase SQL editor
├── .env.local.example    ← Copy to .env.local for local dev
├── vercel.json
└── package.json
```

---

## 💻 Local Development

```bash
npm install
cp .env.local.example .env.local
# Fill in your keys in .env.local (all optional for basic use)
npm run dev
# Open http://localhost:3000
```

---

## 🗺️ Roadmap

- [x] ARV + MAO deal analyzer
- [x] PDF export reports
- [x] Email capture / waitlist
- [ ] Live MLS comps via ATTOM
- [ ] User accounts + saved deals (Supabase)
- [ ] Mobile app
- [ ] AI neighborhood scoring
- [ ] CRM integrations (Podio, REsimpli)

---

## 💰 Monetization Plan

| Phase | Users | Action |
|-------|-------|--------|
| Beta | 0–500 | Free — build audience on FB groups, TikTok |
| Early | 500–1000 | Launch Pro at $29/mo (unlimited saves + real comps) |
| Growth | 1000+ | AppSumo lifetime deal at $97 for cash + reviews |
| Scale | 2000+ | Team plan at $79/mo, API access |

---

## 📢 Finding Your First Users

1. **Facebook Groups** — "Wholesale Real Estate Network", "We Buy Houses Investors" (50k–200k members each)
2. **BiggerPockets.com** — Post in the tools/software forum
3. **TikTok/YouTube Shorts** — 60-second demo video showing a deal analyzed
4. **Reddit** — r/realestateinvesting, r/WholesaleRealEstate
5. **Wholesaling coaches** — Offer rev-share to bundle with their courses

---

Built with Next.js · Deployed on Vercel · Data by ATTOM · Auth by Supabase
