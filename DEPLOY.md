# 🌐 DocuMind AI — Deployment Guide

This guide details the steps to deploy **DocuMind AI** for production using **Vercel** (frontend), **Render** (backend), and **MongoDB Atlas** (database).

---

## 1. Production Architecture

```
                    ┌─────────────────────────┐
                    │     Vercel Frontend     │
                    │   (Next.js App Router)  │
                    └─────────────────────────┘
                       │                   ▲
                       │ (API Requests)    │ (CORS Allowed)
                       ▼                   │
                    ┌─────────────────────────┐
                    │      Render Backend     │
                    │      (Express API)      │
                    └─────────────────────────┘
                       │                   │
            ┌──────────┴──────────┐        └──────────┐
            ▼                     ▼                   ▼
┌───────────────────────┐   ┌───────────────────────────┐   ┌────────────────────────┐
│     MongoDB Atlas     │   │      ChromaDB Instance    │   │     Google Gemini      │
│  (Users/Convs/Meta)   │   │  (Document Vector Index)  │   │     (Embeds & LLM)     │
└───────────────────────┘   └───────────────────────────┘   └────────────────────────┘
```

---

## 2. Prerequisites

Before deploying, ensure you have set up accounts for the following services:
- **GitHub**: To host your repository and trigger auto-deployments.
- **MongoDB Atlas**: A cloud-managed MongoDB instance (free shared tier is sufficient).
- **Render**: To host the Express API backend service.
- **Vercel**: To host the Next.js frontend application.
- **Google Gemini API Key**: An active API key from [Google AI Studio](https://aistudio.google.com/).
- **ChromaDB Hosting**: You must decide on a hosting solution for the ChromaDB vector database. Options include:
  - **Chroma Cloud**: A managed cloud vector database service by Chroma.
  - **Self-hosted Render Docker service**: Running the official `chromadb/chroma:latest` Docker image as a separate private/public service on Render.

---

## 3. Backend Deployment (Render)

1. Create a new **Web Service** on Render and connect it to your GitHub repository.
2. Configure the following fields in the service settings:
   - **Root Directory**: `backend` (or leave empty if deploying a monorepo via build path settings)
   - **Environment**: `Node`
   - **Build Command**: `npm install --legacy-peer-deps`
   - **Start Command**: `node src/server.js` (starts the server entry point)
3. Add the following **Environment Variables** in Render's dashboard:

| Variable | Description | Example / Recommended Value |
|---|---|---|
| `PORT` | The port Render binds the service to | *Render sets this automatically (defaults to 10000)* |
| `NODE_ENV` | Environment identifier | `production` |
| `MONGODB_URI` | MongoDB Atlas database connection string | `mongodb+srv://<user>:<password>@cluster.mongodb.net/documind?retryWrites=true&w=majority` |
| `JWT_SECRET` | Secret key used for signing JWT auth tokens | *A strong random string (e.g. 32+ characters)* |
| `JWT_EXPIRES_IN` | Token duration | `7d` |
| `LLM_PROVIDER` | LLM service provider | `gemini` |
| `GEMINI_API_KEY` | Google Gemini API key | *Your Google AI Studio API key* |
| `CHROMA_URL` | URL of your deployed ChromaDB instance | `https://your-chromadb-instance-url.com` |
| `FRONTEND_URL` | Allowed origin for CORS (Vercel URL) | `https://documind-ai.vercel.app` *(update after step 4)* |

---

## 4. Frontend Deployment (Vercel)

1. Create a new project in **Vercel** and import your GitHub repository.
2. Configure the project settings:
   - **Framework Preset**: `Next.js`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
3. Add the following **Environment Variable** in the Vercel dashboard:

| Variable | Description | Value |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | The public base URL of your deployed Render backend | `https://your-backend-service.onrender.com/api` |

4. Click **Deploy**. Vercel will build the frontend and generate a public deployment URL (e.g. `https://documind-ai.vercel.app`).

---

## 5. Post-Deploy Connection Step

Once the Vercel frontend deployment completes and your frontend URL is generated:
1. Go back to your **Render Web Service** dashboard.
2. Select **Environment** and update the `FRONTEND_URL` variable with your actual Vercel URL (e.g., `https://documind-ai.vercel.app`).
3. Save changes and trigger a manual redeploy on Render to apply the updated CORS configuration.

---

## 6. Testing Checklist

After both services are deployed, perform the following validation checklist:
- [ ] **Registration**: Navigate to `/register` and verify you can successfully create a new account.
- [ ] **Login**: Log out and log back in at `/login` to confirm JWT authentication works.
- [ ] **Document Upload**: Go to `/documents` and upload a PDF/Markdown/TXT document. Confirm the status changes from `Processing` to `Indexed`.
- [ ] **Chat Query**: Go to `/chat` and ask a question relevant to the uploaded document.
- [ ] **Pipeline Trace**: Confirm that the ambient horizontal pipeline trace strip (`Planner → Retriever → Synthesizer`) displays above the response.
- [ ] **Node Inspection**: Click on the `Planner` or `Retriever` node to expand the log details (sub-queries, retrieved chunks).
- [ ] **Graceful Declining**: Ask a completely out-of-scope question (e.g. "What is quantum computing?") and verify the system gracefully states that it cannot find the answer in the provided documents.
- [ ] **Theme Toggle**: Click the theme toggle button in the navbar. Confirm it transitions between Light Mode (`#FAFAF8` background) and Dark Mode (`#0F1115` background) with no flash-of-unstyled-content on hard refreshes.
- [ ] **Browser Console**: Open the browser console and verify there are no CORS errors (`CORS preflight blocked`) or 404 resource request failures.

---

## 7. Troubleshooting Common Production Failures

### 1. ChromaDB Connection Refused
- **Symptom**: Indexing documents fails or stays stuck in `Processing` state. Error log shows `connect ECONNREFUSED` on your Chroma DB host.
- **Fix**: Verify `CHROMA_URL` in the Render environment variables is correct and accessible. If hosting ChromaDB on a private Render service, verify that the internal service hostname and ports are correct (usually port `8000`).

### 2. MongoDB Atlas Network Access Blocked
- **Symptom**: Backend API starts but crashes or times out when attempting database queries (e.g., login, registering, list documents).
- **Fix**: Log in to MongoDB Atlas, navigate to **Network Access**, and verify that the Render backend service IP address is whitelisted. In Render, you can fetch your service's outbound IP addresses under the Info tab, or temporarily set Network Access to `0.0.0.0/0` (allow all connections) to confirm if it resolves the block.

### 3. CORS Preflight Mismatch
- **Symptom**: Chat messages fail to send or the browser console shows `Access-Control-Allow-Origin header is missing or mismatch`.
- **Fix**: Ensure that the `FRONTEND_URL` in Render environment variables matches *exactly* with the Vercel URL (including `https://` and without any trailing slash `/`).

### 4. Silent Build Failure
- **Symptom**: Frontend build fails on Vercel or throws routing errors.
- **Fix**: Verify that `NEXT_PUBLIC_API_URL` was correctly set *before* the build phase. If it was added after, trigger a redeploy on Vercel with clean cache.
