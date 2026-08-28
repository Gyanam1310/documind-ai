# DocuMind AI — Agentic RAG Knowledge Assistant
## Spec Driven Development Document

---

## 1. Project Overview

Build a full-stack AI application called **DocuMind AI** — an agentic RAG (Retrieval-Augmented Generation) assistant for technical documentation. Unlike a standard "retrieve-then-answer" RAG chatbot, DocuMind AI runs every question through a small chain of cooperating agents:

- **Planner Agent** — decomposes the user's question into one or more retrieval sub-queries.
- **Retriever Agent** — runs each sub-query against a real vector database and returns ranked, source-attributed chunks.
- **Synthesizer Agent** — composes the final answer strictly from retrieved context, cites sources, and explicitly says "I don't know" when context is insufficient.

The knowledge base is built from a real technical documentation set (e.g., a popular framework's or API's docs — pick one you'll actually use, such as Next.js, FastAPI, or the Anthropic API docs). Admins can upload/re-index documents; users chat against the indexed corpus and see exactly which chunks and sources backed each answer.

This is a deliberate step up from a single-hop RAG chatbot: the goal is to demonstrate you understand *agentic* AI system design — decomposition, tool-calling between agents, and traceability — not just "call an LLM with some context stuffed in."

---

## 2. Tech Stack

**Frontend:** Next.js (App Router), React 19, Tailwind CSS, Zustand (auth/session state), Axios, react-markdown (for rendering cited answers).

**Backend:** Node.js, Express, MongoDB + Mongoose (documents, chunks, conversations, agent traces), JWT auth, bcryptjs, express-validator, helmet, cors.

**AI / RAG Layer:** OpenAI or Google Gemini for embeddings + generation (pick one, keep it swappable via env var), a vector store — **Chroma** (local/self-hosted, fastest to stand up in 24h) or **Supabase pgvector** if you want a managed option. LangChain for chunking/retrieval utilities is optional; you do NOT need LangGraph for the lean 3-agent version — a simple sequential orchestrator function is enough and easier to explain in an interview.

**Deployment:** GitHub → Vercel (frontend) → Render (backend) → MongoDB Atlas + vector store, per the standard deployment guide.

---

## 3. Core Features (Must-Have)

- User authentication (register/login/JWT/protected routes)
- Document upload (PDF/Markdown/text) and processing pipeline: extract → chunk → embed → store in vector DB
- Chat interface for asking questions against the indexed corpus
- **Agent Pipeline (the differentiator):**
  - Planner: breaks the question into 1–3 sub-queries (skip decomposition for simple questions — don't over-engineer)
  - Retriever: semantic search per sub-query, dedupe/merge results
  - Synthesizer: generates the answer using only retrieved context, with inline source citations
- Source/reference display under every answer (document name + chunk)
- Explicit "I don't have enough information" handling when retrieval confidence is low
- Chat history per user
- Admin document management (upload, re-index, delete)
- Agent trace view — a simple expandable panel showing what the Planner decided and what the Retriever found, per message (this is what makes it *agentic* and demoable, not just a black box)
- Working deployed application

## Bonus (if time allows after must-haves)
- Streaming responses (token-by-token)
- Answer feedback (👍/👎) stored for future eval
- Re-ranking of retrieved chunks
- Multiple document collections / corpora
- Confidence score shown per answer

---

## 4. Frontend Pages

- `/login`, `/register` — auth forms, JWT handling, Zustand persistence
- `/chat` — main interface: message list, input box, per-message expandable "How I got this answer" trace (Planner sub-queries → Retriever hits → Synthesizer citations)
- `/documents` — admin view: upload docs, see indexing status, delete/re-index
- `/history` — past conversations

---

## 5. Backend Architecture

- **Routes** → validation + middleware only
- **Controllers** → request/response shaping, no DB or agent logic
- **Services** → `documentService` (chunking/embedding pipeline), `chatService` (conversation persistence), `vectorService` (wraps the vector DB client)
- **Agents layer** → `plannerAgent.js`, `retrieverAgent.js`, `synthesizerAgent.js`, `orchestrator.js` (runs the three in sequence, logs each step)
- Agents are pure functions: input in, structured output out, no direct HTTP or DB calls — call services instead.

### Database Collections (MongoDB)
- **Users** — name, email, password (hashed), role
- **Documents** — filename, uploader, status (processing/indexed/failed), chunkCount
- **Chunks** — documentId, text, vectorId (pointer into vector store), metadata
- **Conversations** — userId, messages[] (role, content, sources[], agentTrace)

---

## 6. API Endpoints

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `POST /api/documents` — upload + trigger indexing pipeline
- `GET /api/documents` — list with status
- `DELETE /api/documents/:id`
- `POST /api/chat` — takes a question, runs the agent pipeline, returns answer + sources + trace
- `GET /api/chat/history`

---

## 7. Folder Structure

```
project/
├── frontend/
│   └── src/{app,components,store,services}
├── backend/
│   └── src/{routes,controllers,services,agents,models,config}
└── README.md
```

---

## 8. Development Phases (compressed for a 24-hour build)

- **Phase 1 :** Auth (register/login/JWT), MongoDB connection, basic layout/Zustand store.
- **Phase 2 :** Document upload → chunking → embeddings → vector store write. Verify retrieval works standalone (test script) before touching the UI.
- **Phase 3 :** Build the 3-agent orchestrator (Planner → Retriever → Synthesizer). Get it working via API/Postman before wiring the frontend.
- **Phase 4 :** Chat UI + agent trace panel + source citations.
- **Phase 5 :** Document management page, chat history, polish/error states/loading states.
- **Phase 6 :** Deploy (Vercel + Render + Atlas), smoke-test the live URL, write the README.

Test each phase before moving to the next — a broken retrieval pipeline is much harder to debug once it's buried under a chat UI.

---

## 9. Security Requirements

- Passwords hashed with bcrypt
- JWT-signed sessions, protected routes
- API keys and DB URIs only in environment variables, never committed
- Input validation on upload (file type/size limits)
- Rate-limit the chat endpoint to control LLM API cost

---

## 10. Final Expected Outcome

A user can upload real technical documentation, ask a question in plain English, and see the system visibly plan, retrieve, and synthesize an answer — with sources it can prove and an explicit "I don't know" when the docs don't cover something. The agent trace panel is the single feature that turns this from "a RAG chatbot" into a demonstrable **agentic system** in an interview — lead with that when you talk about the project.

---

## 11. Codex / Antigravity Implementation Instructions

Build phase by phase per section 8. Keep controllers thin, keep agents pure (no HTTP/DB calls inside agent files — call services). Never hardcode API keys. Use env vars for the embedding/generation provider so it's swappable. Report files created/changed at the end of each phase. Do not skip the standalone retrieval test in Phase 2 — verify chunks come back relevant before building anything on top of it.