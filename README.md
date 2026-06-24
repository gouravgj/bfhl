# BFHL — Full Stack Engineering Challenge

## Structure
```
bfhl/
├── backend/      # Express REST API → POST /bfhl
└── frontend/
    └── public/   # Single-page HTML/CSS/JS visualizer
```

## Setup & Run Locally

### Backend
```bash
cd backend
npm install
node index.js        # runs on http://localhost:3000
```

**Before running:** open `backend/index.js` and fill in your actual credentials at the top:
```js
const USER_ID             = "gouravkumar_ddmmyyyy";  // your DOB e.g. 12032004
const EMAIL_ID            = "you@chitkara.edu.in";
const COLLEGE_ROLL_NUMBER = "2310992012";             // actual roll number
```

### Frontend
Serve `frontend/public/index.html` from any static host, or open directly in browser.
In the **API Base URL** field on the page, enter your deployed backend URL.

---

## Deploy Backend → Render (free tier)

1. Push `backend/` folder to a public GitHub repo
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your repo, set:
   - **Build command:** `npm install`
   - **Start command:** `node index.js`
4. Deploy — get URL like `https://bfhl-api.onrender.com`

## Deploy Frontend → Netlify (free tier)

1. Go to [netlify.com](https://netlify.com) → Add new site → Deploy manually
2. Drag and drop the `frontend/public/` folder
3. Done — get URL like `https://bfhl-xyz.netlify.app`

---

## API Quick Test

```bash
curl -X POST https://your-api.onrender.com/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data": ["A->B","A->C","B->D","X->Y","Y->Z","Z->X","hello","1->2"]}'
```

## Processing Rules Implemented

| Rule | Status |
|------|--------|
| Valid format: single uppercase X->Y | ✅ |
| Self-loops (A->A) → invalid | ✅ |
| Multi-char parent (AB->C) → invalid | ✅ |
| Whitespace trimming before validation | ✅ |
| Duplicate edge detection (first-occurrence wins) | ✅ |
| Multi-parent: first parent wins, silently discard others | ✅ |
| Cycle detection (DFS) → has_cycle: true, tree: {} | ✅ |
| Pure cycle → lex smallest node as root | ✅ |
| Depth = longest root-to-leaf node count | ✅ |
| Summary: tiebreak on lex smaller root | ✅ |
| CORS enabled | ✅ |
