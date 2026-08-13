# Think9 Autonomous Customer Feedback & Product Quality Hub

This repository contains the MVP for the **Think9 AI & Intelligence Challenge** under the track: *"Autonomous Customer Feedback & Product Quality Hub"*. 

Think9 operates 30+ consumer brands, and customer feedback is often fragmented. This application serves as a centralized hub to automatically ingest, analyze, cluster, and extract actionable insights from customer feedback using advanced AI capabilities.

## 🚀 Key Features

- **Automated Data Ingestion**: Upload batch customer feedback (CSV) to trigger the AI processing pipeline.
- **AI Extraction & Enrichment**: Utilizes Google's Gemini AI to extract topic categories, specific issues, severities, urgency scores, and to identify potential "Growth Opportunities" (e.g., feature requests, flavor preferences).
- **Unsupervised Semantic Clustering**: Uses a density-based clustering algorithm (`DBSCAN`) over AI-generated text embeddings to group similar complaints naturally, without needing to pre-define the number of clusters.
- **Emerging & Cross-Brand Detection**: Automatically flags issues that are growing rapidly in frequency or affecting multiple distinct brands simultaneously.
- **Priority Scoring**: Ranks issues based on a dynamic calculation of frequency, urgency, and severity.
- **RAG-Based Insights**: For high-priority clusters, retrieves explicit customer feedback evidence from the Vector DB (Chroma) and prompts the AI to generate a **Root-Cause Hypothesis** and **Recommended Action** with an AI confidence score.
- **Human-in-the-Loop**: A dedicated approval queue for human operators to review, modify, approve, or reject AI-recommended actions.

## 🏗️ Architecture & Tech Stack

The project follows a clean, modular, decoupled architecture optimized for rapid deployment and easy extension:

- **Frontend**: React (Vite + TypeScript), TailwindCSS, Recharts, React Router
- **Backend**: Python (FastAPI), SQLAlchemy, Pandas, Scikit-Learn
- **Relational Database**: SQLite (for structured metadata, action statuses, and clusters)
- **Vector Database**: ChromaDB (for local embedding storage and semantic search)
- **AI & LLM**: Google Gemini API (`google-generativeai`) configured to handle batched requests and structured JSON parsing.

## 📂 Project Structure

```text
/think9
├── /backend
│   ├── /app
│   │   ├── main.py          # FastAPI application & API endpoints
│   │   ├── models.py        # SQLAlchemy relational schemas
│   │   ├── schemas.py       # Pydantic validation schemas
│   │   ├── database.py      # SQLite & ChromaDB connection setup
│   │   ├── ai_service.py    # Gemini API logic, Batch Extraction, and RAG Prompts
│   │   └── analytics.py     # DBSCAN clustering and heuristic detection logic
│   ├── .env.example         # Environment variables template
│   └── requirements.txt     # (Available via pip install commands)
└── /frontend
    ├── /src
    │   ├── /pages           # Dashboard, Issues Hub, Issue Details, Upload, Approvals
    │   ├── /services        # Axios API client
    │   ├── App.tsx          # Main routing & layout
    │   └── main.tsx         # React entry point
    ├── tailwind.config.js   # Tailwind design system configuration
    └── package.json         # Node dependencies
```

## 🛠️ Setup & Installation Instructions

Follow these steps to run the application locally.

### 1. Backend Setup

Open a terminal and navigate to the `backend` directory:

```bash
cd backend

# Create a virtual environment
python -m venv venv

# Activate the virtual environment
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install fastapi uvicorn sqlalchemy chromadb google-generativeai pandas scikit-learn python-multipart pydantic pydantic-settings python-dotenv tenacity
```

**Environment Variables:**
Duplicate the `.env.example` file and rename it to `.env`. Insert your active Google Gemini API Key.
```env
GEMINI_API_KEY="your_actual_api_key_here"
GEMINI_TEXT_MODEL="gemini-2.0-flash"
GEMINI_EMBEDDING_MODEL="models/text-embedding-005"
```

**Start the Server:**
```bash
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
The backend API will be available at `http://127.0.0.1:8000`.

### 2. Frontend Setup

Open a new terminal and navigate to the `frontend` directory:

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```
The frontend will be available at `http://localhost:5173` (or `5174` depending on your environment).

## 💡 Usage & Demo Flow

1. **Upload Data**: Navigate to the **Upload Data** tab. Drag and drop a `.csv` file containing your customer feedback. *(Expected columns: `text`, `brand`, `source`, `date`)*.
2. **AI Processing**: The backend will process the batch asynchronously. It calls Gemini for attribute extraction, generates embeddings, clusters them using DBSCAN, scores priority, and detects emerging/cross-brand trends.
3. **Dashboard**: View high-level metrics including total feedback, current urgent alerts, and detected "Growth Opportunities" derived from positive signals or feature requests.
4. **Issues Hub**: Navigate to the **Issues** tab to see a prioritized list of grouped complaints. Click "View Details" on an issue.
5. **Insights & Evidence**: Review the AI-generated Root-Cause Hypothesis. Every hypothesis is transparently grounded in the actual RAG-retrieved customer quotes displayed right next to it.
6. **Approvals**: Navigate to the **Approvals** tab to act as the "Human-in-the-Loop". Approve or Reject the specific remediation actions suggested by the AI.

## 🧠 Configuration Details

The Gemini models used for text analysis and embeddings can be configured entirely via the `.env` file to ensure you're always using the latest supported versions without altering code. 

- Clustering parameters (`eps` and `min_samples` for DBSCAN) can be adjusted in `backend/app/analytics.py` depending on the dimensional density of the specific embedding model chosen.