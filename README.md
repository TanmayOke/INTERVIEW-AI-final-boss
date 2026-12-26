# PrepPilot

AI mock interview web app for students and job seekers. Upload a PDF resume or paste a job description, answer tailored questions by voice or typing, and get rubric-based feedback and progress tracking.

## Tech Stack
- **Client:** React (Vite), Tailwind CSS, React Router
- **Server:** Node.js, Express, Mongoose, `pdf-parse`, `multer`, `express-rate-limit`
- **Database:** MongoDB Atlas
- **Auth:** JWT in `httpOnly` cookie + `bcrypt`
- **AI:** OpenRouter (`openrouter/free`, server-side only)
- **Speech:** Web Speech API (editable transcript) & `speechSynthesis` (question audio)

## Local Setup

### 1. Prerequisites
- Node.js 18+ (tested on Node 24)
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster connection string
- A free [OpenRouter](https://openrouter.ai/) API key

### 2. Environment Variables
Copy `.env.example` to `.env` in the project root and fill in your values:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/preppilot?retryWrites=true&w=majority
JWT_SECRET=replace-with-a-long-random-secret-key
OPENROUTER_API_KEY=sk-or-v1-replace-with-your-openrouter-key
CLIENT_URL=http://localhost:5173
```

### 3. Install Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 4. Run in Development
Start the API server and Vite dev server in two terminals:

Terminal 1 (backend on `http://localhost:5000`):
```bash
cd server
npm run dev
```

Terminal 2 (frontend on `http://localhost:5173`, proxies `/api` to `:5000`):
```bash
cd client
npm run dev
```

Open `http://localhost:5173` in Chrome or Edge for full Web Speech API voice support (Firefox/unsupported browsers automatically switch to typing mode).

## Verification & Testing Checklist
1. **Auth:** Sign up at `/signup`, verify redirect to `/dashboard`, click **Log out**, and log back in at `/login`.
2. **Setup & Generation:** Open `/setup`, upload a text-based PDF (<= 2 MB) or paste a job description, select `HR` / `Technical` / `Mixed`, difficulty, and `5` or `8` questions, optionally test the microphone, and click **Begin Interview**.
3. **Interview Room:** Test **Play question audio**, switch between **Voice** (speak & edit transcript) and **Type**, click **Submit** or **Skip**, and refresh the page mid-session to confirm saved answers persist.
4. **Evaluation & Retry:** Complete the final question (or click **End Interview**) to run one-call evaluation and view `/results/:id`. If OpenRouter returns a `429` or transient error, verify your answers stay saved and **Retry Evaluation** completes the report.
5. **Dashboard:** Confirm KPI stats, score progress SVG chart, weak skills, and interview history match your saved sessions.
6. **Mobile (360px):** Open DevTools device toolbar at `360px` width across Landing, Auth, Dashboard, Setup, Interview Room, and Results to confirm zero horizontal overflow.

## Deployment

### Option A: Single-Service Node Host (Render / Railway / Fly.io)
1. Build the client bundle:
   ```bash
   cd client && npm install && npm run build
   cd ../server && npm install
   ```
2. Set environment variables on your host:
   - `NODE_ENV=production`
   - `PORT=5000` (or host-assigned `PORT`)
   - `MONGODB_URI=<your-atlas-uri>`
   - `JWT_SECRET=<long-random-secret>`
   - `OPENROUTER_API_KEY=<your-openrouter-key>`
   - `CLIENT_URL=https://your-app-domain.com`
3. Start command:
   ```bash
   cd server && npm start
   ```
   When `NODE_ENV=production` and `client/dist` exists, Express serves the built React app and handles client-side routes automatically.

### Option B: Separate Frontend (Vercel / Netlify) + Backend (Render / Railway)
1. Deploy `/server` with `NODE_ENV=production` and `CLIENT_URL=https://your-frontend.vercel.app`.
2. Note that cross-origin `httpOnly` cookies require `SameSite=None; Secure` if frontend and backend are on different domains; deploying under the same domain (Option A or a `/api` rewrite proxy) is recommended so `SameSite=Lax` works out of the box.
