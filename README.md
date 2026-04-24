Here's the complete README.md — open your README.md file in the root of crm-hcp folder and replace everything with this:
markdown# 💊 PharmaSync CRM — AI-First HCP Module

An AI-powered CRM system for pharma field sales reps to log interactions with Healthcare Professionals (HCPs). Uses a **LangGraph ReAct agent** with **llama-3.3-70b-versatile via Groq** to auto-fill a form from natural language chat.

---

## 🎥 What it does

> Rep types: *"Met Dr. Priya Sharma today at Apollo, discussed Product-X efficacy for cardiac patients. She was very positive. Shared the clinical brochure."*
>
> → AI automatically fills: HCP Name, Topics, Sentiment, Materials Shared — with a purple highlight flash on each field.

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Redux Toolkit |
| Backend | Python 3.11 + FastAPI |
| AI Agent | LangGraph (ReAct pattern) |
| LLM | llama-3.3-70b-versatile via Groq API |
| Database | PostgreSQL 18 |
| Font | Google Inter |

---

## 🤖 LangGraph Agent — 5 Tools

### Tool 1: `log_interaction`
Captures interaction data from natural language. The LLM extracts: HCP name, interaction type, topics, sentiment, materials shared, samples, outcomes, and follow-up actions. Saves structured record to PostgreSQL.

### Tool 2: `edit_interaction`
Allows modification of a previously logged interaction. Takes interaction ID + field name + new value. Updates the DB record and returns the updated field to re-populate the form.

### Tool 3: `search_hcp`
Searches the HCP database by name (partial match). Returns profile including specialty, hospital, territory. Auto-fills the HCP Name field if only one result is found.

### Tool 4: `get_interaction_history`
Retrieves all past interactions for a named HCP. Gives the rep context before a new visit — what was discussed last time, what the sentiment was, what follow-up was planned.

### Tool 5: `suggest_next_action`
Takes the HCP name and last sentiment, returns a strategic recommendation for what the rep should do next. Auto-fills the Follow-up Actions field.

---

## 📁 Project Structure
crm-hcp/
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI entry point
│   │   ├── database.py       # SQLAlchemy engine
│   │   ├── models.py         # DB table definitions
│   │   ├── schemas.py        # Pydantic request/response models
│   │   ├── routes/
│   │   │   ├── hcps.py       # HCP CRUD endpoints
│   │   │   ├── interactions.py
│   │   │   └── chat.py       # Chat → LangGraph agent
│   │   └── agent/
│   │       ├── graph.py      # LangGraph ReAct agent setup
│   │       └── tools.py      # All 5 tool definitions
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── index.tsx
│   │   ├── api/client.ts     # Axios API layer
│   │   ├── store/
│   │   │   ├── index.ts
│   │   │   ├── interactionSlice.ts
│   │   │   ├── chatSlice.ts
│   │   │   └── hooks.ts
│   │   └── components/
│   │       ├── LogInteractionScreen.tsx
│   │       └── ChatPanel.tsx
│   └── package.json
└── README.md

---

## ⚙️ Setup Instructions

### 1. Clone the repo

```bash
git clone https://github.com/sahasrag333/crm-hcp.git
cd crm-hcp
code .
```

### 2. Create PostgreSQL database

```bash
psql -U postgres
CREATE DATABASE crm_hcp;
\q
```

### 3. Backend setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Create `.env` file inside `backend/`:
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/crm_hcp
GROQ_API_KEY=your_groq_api_key_here
SECRET_KEY=your_random_secret_key

### 4. Frontend setup

```bash
cd frontend
npm install
```



## 🚀 Running the App

**Terminal 1 — Backend:**
```bash
cd backend
venv\Scripts\activate
python -m uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm start
```

- Frontend: http://localhost:3000
- Backend API docs: http://localhost:8000/docs



## 🌱 Seed Sample Doctors

After backend is running, open browser and go to:
http://localhost:8000/docs
Find **POST /hcps/seed** → Click **Try it out** → Click **Execute**



## 🔑 Environment Variables

### backend/.env
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/crm_hcp
GROQ_API_KEY=your_groq_key_here
SECRET_KEY=your_secret_key_here

Get free Groq API key at: https://console.groq.com/keys



## 🧪 Test All 5 LangGraph Tools

Type these messages in the chat panel one by one:

| Tool | Test Message |
|---|---|
| `log_interaction` | "Met Dr. Priya Sharma today at Apollo Hospitals, discussed Product-X efficacy for cardiac patients. She was very receptive and positive. Shared the clinical brochure." |
| `edit_interaction` | "Edit interaction 1, change sentiment to Negative" |
| `search_hcp` | "Search for Dr. Rajesh Kumar" |
| `get_interaction_history` | "Show me all past interactions for Dr. Priya Sharma" |
| `suggest_next_action` | "Suggest next action for Dr. Priya Sharma, last sentiment was Positive, topics discussed were Product-X efficacy" |


## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Health check |
| GET | `/hcps/` | List all HCPs |
| POST | `/hcps/` | Create HCP |
| POST | `/hcps/seed` | Seed sample HCPs |
| GET | `/interactions/` | List interactions |
| POST | `/interactions/` | Save interaction |
| PUT | `/interactions/{id}` | Update interaction |
| POST | `/chat/` | Send message to AI agent |
| GET | `/chat/health` | Agent health check |



## 🧠 How LangGraph Works
User message → LangGraph ReAct Agent → Decides which tool to call
→ Tool executes (reads/writes DB) → LLM formats response
→ Returns reply + formUpdates → Frontend auto-fills form fields

The agent uses the **ReAct (Reasoning + Acting)** pattern:
1. **Reason** — understands what the rep wants
2. **Act** — calls the right tool
3. **Observe** — reads the tool result
4. **Respond** — replies in natural language


