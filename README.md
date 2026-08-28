# 🧠 DocuMind AI — Agentic RAG Knowledge Assistant

**DocuMind AI** is a full-stack AI application that goes beyond standard RAG chatbots. It uses a **3-agent pipeline** (Planner → Retriever → Synthesizer) to answer questions against uploaded technical documentation — with full source attribution and transparent agent tracing.

Upload your docs, ask questions in plain English, and watch the system visibly plan, retrieve, and synthesize an answer with provable sources.

---

## 📐 Architecture

```
User Question
     │
     ▼
┌─────────────────────────────────────────┐
│           ORCHESTRATOR                  │
│                                         │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐ │
│  │ PLANNER  │ → │ RETRIEVER│ → │SYNTHESIZER│ │
│  │ Agent    │   │ Agent    │   │ Agent     │ │
│  └──────────┘   └──────────┘   └──────────┘ │
│       │              │              │        │
│  Decomposes     Semantic       Generates     │
│  into sub-      search via     cited answer  │
│  queries        ChromaDB       from context  │
└─────────────────────────────────────────┘
     │
     ▼
Answer + Sources + Agent Trace
```

---

## 🛠 Tech Stack

| Layer        | Technology                                                    |
| ------------ | ------------------------------------------------------------- |
| **Frontend** | Next.js (App Router), React, Tailwind CSS, Zustand            |
| **Backend**  | Node.js, Express, MongoDB + Mongoose                          |
| **AI/RAG**   | Google Gemini (embeddings + generation), ChromaDB (vector DB) |
| **Auth**     | JWT + bcryptjs                                                |
| **Security** | Helmet, CORS, express-rate-limit, express-validator           |

> **Swappable LLM**: Set `LLM_PROVIDER=openai` in `.env` to switch to OpenAI (GPT-4o-mini + text-embedding-3-small) with zero code changes.

---

## 📋 Prerequisites

Before running locally, make sure you have:

- **Node.js** v18+ ([download](https://nodejs.org/))
- **Docker** & Docker Compose ([download](https://www.docker.com/products/docker-desktop/))
- **MongoDB** — either local install or [MongoDB Atlas](https://www.mongodb.com/atlas) (free tier works)
- **Google Gemini API Key** — get one free at [Google AI Studio](https://aistudio.google.com/apikey)

---

## 🚀 Local Setup — Step by Step

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd AI_Automation_Platform
```

### 2. Install all dependencies

```bash
# Install root dependencies (concurrently)
npm install

# Install backend dependencies
cd backend
npm install --legacy-peer-deps
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

Or use the convenience script:
```bash
npm run install:all
```

### 3. Configure environment variables

```bash
# Copy the template
cp .env.example .env
```

Edit `.env` and configure the following environment variables:

#### Backend Environment Variables
- `PORT`: Port the server runs on (defaults to `5000`)
- `NODE_ENV`: Application environment (`development` or `production`)
- `MONGODB_URI`: Connection string for MongoDB (local or Atlas)
- `JWT_SECRET`: Secret key for signing JSON Web Tokens
- `JWT_EXPIRES_IN`: JWT expiration duration (defaults to `7d`)
- `LLM_PROVIDER`: LLM engine (`gemini` or `openai`)
- `GEMINI_API_KEY`: API key for Google Gemini services
- `OPENAI_API_KEY`: API key for OpenAI services (optional alternative)
- `CHROMA_URL`: Endpoint of your ChromaDB vector database (defaults to `http://localhost:8000`)
- `FRONTEND_URL`: URL of the client application for CORS validation (defaults to `http://localhost:3000`)

#### Frontend Environment Variables
Set the following variable in `frontend/.env.local`:
- `NEXT_PUBLIC_API_URL`: Public API base URL of the backend (e.g. `http://localhost:5000/api`)


### 4. Start ChromaDB (vector database)

```bash
docker compose up -d
```

Verify it's running:
```bash
curl http://localhost:8000/api/v1/heartbeat
# Should return: {"nanosecond heartbeat": ...}
```

### 5. Start MongoDB

If using a local MongoDB:
```bash
mongod
```

If using **MongoDB Atlas**, just make sure your `MONGODB_URI` in `.env` points to your Atlas cluster.

### 6. Run the application

```bash
# Start both frontend and backend concurrently
npm run dev
```

Or run them separately:
```bash
# Terminal 1 — Backend (port 5000)
cd backend && npm run dev

# Terminal 2 — Frontend (port 3000)
cd frontend && npm run dev
```

### 7. Open in browser

- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 📖 Usage Guide

### First Time Setup
1. **Register** an account at `/register`
2. Navigate to **Documents** (`/documents`)
3. **Upload** a PDF, Markdown, or text file (your technical docs)
4. Wait for the status to change from `Processing` → `Indexed`
5. Go to **Chat** (`/chat`) and ask questions!

### Asking Questions
- Type your question and press **Enter** or click **Send**
- The AI will visibly:
  - **Plan**: Decompose your question into search sub-queries
  - **Retrieve**: Find relevant chunks from your documents
  - **Synthesize**: Generate a cited answer from the retrieved context
- Click **"How I got this answer"** under any response to see the full agent trace
- Click **source references** to see which document chunks were used

### Agent Trace Panel
The trace panel shows:
- **Planner**: What sub-queries were created and why
- **Retriever**: How many chunks were found per query
- **Synthesizer**: Confidence level and number of sources used
- **Timing**: Duration of each step in milliseconds

---

## 🔌 API Endpoints

| Method   | Endpoint                    | Auth | Description                          |
| -------- | --------------------------- | ---- | ------------------------------------ |
| `POST`   | `/api/auth/register`        | No   | Register a new user                  |
| `POST`   | `/api/auth/login`           | No   | Log in and receive JWT               |
| `GET`    | `/api/auth/me`              | Yes  | Get current user profile             |
| `POST`   | `/api/documents`            | Yes  | Upload a document (multipart/form)   |
| `GET`    | `/api/documents`            | Yes  | List all documents with status       |
| `DELETE` | `/api/documents/:id`        | Yes  | Delete a document and its chunks     |
| `POST`   | `/api/documents/:id/reindex`| Yes  | Re-index a document                  |
| `POST`   | `/api/chat`                 | Yes  | Send a question → agent pipeline     |
| `GET`    | `/api/chat/history`         | Yes  | Get conversation list                |
| `GET`    | `/api/chat/:id`             | Yes  | Get a single conversation            |
| `GET`    | `/api/health`               | No   | Health check                         |

---

## 📂 Folder Structure

```
AI_Automation_Platform/
├── frontend/                         # Next.js App Router
│   └── src/
│       ├── app/
│       │   ├── layout.js             # Root layout + fonts
│       │   ├── page.js               # Landing → redirect
│       │   ├── login/page.js         # Login form
│       │   ├── register/page.js      # Registration form
│       │   ├── chat/page.js          # Main chat interface
│       │   ├── documents/page.js     # Document management
│       │   └── history/page.js       # Conversation history
│       ├── components/
│       │   ├── Navbar.js             # Navigation bar
│       │   ├── ProtectedRoute.js     # Auth guard
│       │   ├── ChatMessage.js        # Message bubble + markdown
│       │   ├── AgentTracePanel.js    # Pipeline trace view
│       │   ├── SourceCard.js         # Source reference card
│       │   └── DocumentUploader.js   # Drag & drop upload
│       └── store/
│           ├── authStore.js          # Zustand auth state
│           └── chatStore.js          # Zustand chat state
│
├── backend/                          # Express API
│   └── src/
│       ├── agents/
│       │   ├── plannerAgent.js       # Decomposes questions
│       │   ├── retrieverAgent.js     # Semantic search
│       │   ├── synthesizerAgent.js   # Generates cited answers
│       │   └── orchestrator.js       # Runs the 3-agent pipeline
│       ├── config/
│       │   ├── db.js                 # MongoDB connection
│       │   └── env.js                # Environment validation
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── chatController.js
│       │   └── documentController.js
│       ├── middleware/
│       │   ├── auth.js               # JWT verification
│       │   ├── errorHandler.js       # Global error handler
│       │   ├── rateLimiter.js        # Rate limiting
│       │   └── validate.js           # Input validation
│       ├── models/
│       │   ├── User.js
│       │   ├── Document.js
│       │   ├── Chunk.js
│       │   └── Conversation.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── chatRoutes.js
│       │   └── documentRoutes.js
│       ├── services/
│       │   ├── authService.js
│       │   ├── chatService.js
│       │   ├── documentService.js    # Extract → chunk → embed → store
│       │   ├── embeddingService.js   # Gemini/OpenAI embeddings
│       │   ├── llmService.js         # Gemini/OpenAI generation
│       │   └── vectorService.js      # ChromaDB wrapper
│       ├── utils/
│       │   ├── chunker.js            # Recursive text splitter
│       │   └── textExtractor.js      # PDF/MD/TXT extraction
│       ├── app.js                    # Express app setup
│       └── server.js                 # Entry point
│
├── docker-compose.yml                # ChromaDB container
├── .env.example                      # Environment template
├── .gitignore
├── package.json                      # Root workspace
├── specs.md                          # Project specification
└── README.md                         # ← You are here
```

---

## 🧪 Testing the Retrieval Pipeline

Before relying on the full chat flow, verify that the embedding + vector search pipeline works:

```bash
cd backend
npm run test:retrieval
```

This script will:
1. Check ChromaDB connectivity
2. Chunk a sample document
3. Generate embeddings via Gemini
4. Store in ChromaDB
5. Run test queries and print relevance scores
6. Clean up test data

Expected output shows relevant chunks scoring high and irrelevant queries scoring low.

---

## 🌐 Deployment

### Frontend → Vercel
```bash
cd frontend
npx vercel
```
Set `NEXT_PUBLIC_API_URL` to your deployed backend URL in Vercel environment variables.

### Backend → Render
1. Create a new Web Service on [Render](https://render.com)
2. Set build command: `cd backend && npm install --legacy-peer-deps`
3. Set start command: `cd backend && npm start`
4. Add all environment variables from `.env`

### Database → MongoDB Atlas
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Get the connection string and set `MONGODB_URI`

### Vector Store → ChromaDB Cloud or Self-Hosted
- Option A: Run ChromaDB on the same Render instance via Docker
- Option B: Use a managed ChromaDB service

---

## 🔒 Security

- Passwords hashed with **bcrypt** (12 salt rounds)
- JWT-signed sessions with configurable expiry
- API keys and DB URIs stored only in environment variables
- File upload validation (type + 10MB size limit)
- Rate limiting on chat endpoint (20 req/min)
- Helmet security headers
- CORS restricted to frontend origin

---

## 📄 License

MIT
