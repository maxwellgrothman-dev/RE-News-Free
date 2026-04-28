# Chicago CRE Briefing — 100% Free Setup

Everything used here is free. No credit card needed anywhere.

| Service | What it does | Cost |
|---|---|---|
| Google Gemini API | AI that curates articles | Free (1,500 req/day) |
| Netlify | Hosts the app | Free |
| GitHub | Stores the code | Free |

---

## Deploy in 5 minutes

### Step 1 — Get a free Gemini API key
1. Go to https://aistudio.google.com/app/apikey
2. Sign in with your Google account
3. Click **Create API key**
4. Copy the key (looks like `AIza...`)

### Step 2 — Push to GitHub
1. Go to https://github.com/new and create a repo (can be private)
2. Upload this entire `cre-briefing-free` folder, or run:
```bash
cd cre-briefing-free
git init
git add .
git commit -m "Deploy CRE Briefing"
git remote add origin https://github.com/YOURUSERNAME/cre-briefing.git
git push -u origin main
```

### Step 3 — Deploy on Netlify
1. Go to https://netlify.com (free account)
2. Click **Add new site** → **Import an existing project**
3. Connect GitHub → select your repo
4. Build settings are auto-detected — click **Deploy site**

### Step 4 — Add your API key
1. In Netlify: **Site settings** → **Environment variables**
2. Click **Add variable**
   - Key: `GEMINI_API_KEY`
   - Value: the key from Step 1
3. Click **Save**, then **Deploys** → **Trigger deploy** → **Deploy site**

### Step 5 — Bookmark your URL
Netlify gives you a URL like `https://clever-name-123.netlify.app`

Optional: go to **Domain settings** → **Options** → **Edit site name** to get something like `my-cre-briefing.netlify.app`

---

## How it works

- Opens fresh every time you visit — no manual refresh needed
- Learns from every article you click, re-ranking future results
- Paywalled sources (Crain's, CoStar) show both "Open" and "Archive" buttons
- Archive button routes through archive.ph to bypass paywalls
- Your preferences are saved in your browser

## Sources
- Crain's Chicago Business (paywall → archive button provided)
- Bisnow Chicago
- CoStar News (paywall → archive button provided)
- Urbanize Chicago
- Ten-31 The Promote
- CRE Daily
