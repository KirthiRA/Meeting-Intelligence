# Meeting AI — Transcription & Summarization Platform

## Tech Stack
- **Frontend**: React.js + Tailwind CSS + React Router
- **Backend**: FastAPI (Python)
- **AI**: OpenAI Whisper (transcription) + HuggingFace Transformers (summarization)
- **Database**: SQLite + SQLAlchemy ORM
- **Auth**: Supabase (JWT sessions)

## Folder Structure
```
meeting-ai/
├── frontend/          # React app
│   └── src/
│       ├── pages/
│       │   ├── admin/     # Admin-only pages
│       │   └── user/      # User-facing pages
│       ├── components/
│       └── context/
├── backend/           # FastAPI app
│   ├── routers/
│   ├── models/
│   ├── services/
│   └── main.py
└── README.md
```

## Applications to Install First
1. **Node.js** (v18+): https://nodejs.org
2. **Python** (v3.10+): https://python.org
3. **VS Code**: https://code.visualstudio.com
4. **Git**: https://git-scm.com
5. **ffmpeg** (for audio processing): https://ffmpeg.org/download.html

## Step-by-Step Setup

### 1. Open the project in VS Code
```bash
# Open VS Code in the project folder
code meeting-ai
```

### 2. Setup Backend
```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start backend server
uvicorn main:app --reload --port 8000
```

### 3. Setup Frontend
```bash
# Open a new terminal in VS Code (Ctrl + `)
cd frontend

# Install packages
npm install

# Start frontend
npm run dev
```

### 4. Open in Browser
- Frontend: http://localhost:5173
- API Docs: http://localhost:8000/docs

## Supabase Setup (Auth)
1. Go to https://supabase.com → New Project
2. Copy your `SUPABASE_URL` and `SUPABASE_ANON_KEY`
3. Add them to `frontend/.env`
4. Add `SUPABASE_JWT_SECRET` to `backend/.env`
